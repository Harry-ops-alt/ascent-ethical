"use server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { audit } from "@/lib/audit";
import { registrationTotal, scheduleAmounts, standardPlan, totals, pounds, dueWords, type Instalment, type QuoteLine } from "@/lib/quote-math";
import { issueInvite } from "./invites";
import { sendMail } from "./mail";
import { quoteDefaults, loadAddons } from "./quotes";

type Result = { ok: boolean; message: string; id?: string };
const builders = ["super_admin", "case_officer", "compliance", "finance"];
const DISCOUNT_LIMIT = 10;

async function builder() {
  const s = await getSession();
  return s?.twoStep && s.staffRole && builders.includes(s.staffRole) ? s : null;
}
const refresh = (appId: string) => { revalidatePath(`/admin/applications/${appId}`, "layout"); revalidatePath("/admin/quotes"); revalidatePath("/portal", "layout"); };

export type DraftInput = {
  lines: { description: string; quantity: number; unitPence: number; catalogueId: string | null; registration: boolean }[];
  discountPence: number; depositPercent: number; after: "signoff_submission" | "submission" | "monthly"; months: number; validDays: number; note: string;
};

function checkDraft(d: DraftInput): string | null {
  if (!d.lines.length) return "Add at least one line.";
  if (d.lines.some((l) => !l.description.trim())) return "Every line needs a description.";
  if (d.lines.some((l) => !Number.isInteger(l.unitPence) || l.unitPence < 0 || l.unitPence > 10_000_000)) return "Check the prices.";
  if (d.lines.some((l) => !Number.isInteger(l.quantity) || l.quantity < 1 || l.quantity > 50)) return "Check the quantities.";
  if (!d.lines.some((l) => l.registration && l.unitPence > 0)) return "Add the registration fee. It's what our fixed-fee promise covers.";
  if (d.depositPercent < 0 || d.depositPercent > 100) return "The deposit must be between 0% and 100%.";
  if (d.validDays < 1 || d.validDays > 90) return "A quote can be valid for 1 to 90 days.";
  return null;
}

/** Saves the quote as a draft. A sent quote that hasn't been accepted goes back to draft when it's edited. */
export async function saveQuote(appId: string, d: DraftInput): Promise<Result> {
  const s = await builder();
  if (!s) return { ok: false, message: "Your role can't build quotes." };
  const problem = checkDraft(d);
  if (problem) return { ok: false, message: problem };
  const db = await supabaseServer();
  const { data: app } = await db.from("applications").select("org_id").eq("id", appId).maybeSingle();
  if (!app) return { ok: false, message: "Application not found." };
  const { data: current } = await db.from("quotes").select("id, status").eq("application_id", appId).neq("status", "withdrawn").order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (current?.status === "accepted") return { ok: false, message: "This quote has been accepted, so the fee is fixed. Changes to services come later as add-ons." };
  const plan: Instalment[] = standardPlan(d.depositPercent, d.after, d.months);
  const t = totals(d.lines, d.discountPence);
  const fields = {
    status: "draft", discount_pence: t.discount, schedule: plan, note: d.note.trim().slice(0, 2000) || null,
    expires_at: new Date(Date.now() + d.validDays * 86400_000).toISOString(), total_pence: t.total,
    registration_pence: registrationTotal(d.lines, t.discount), discount_approved_by: null, sent_at: null, opened_at: null,
  };
  let quoteId = current?.id;
  if (quoteId) {
    const { error } = await db.from("quotes").update(fields as never).eq("id", quoteId);
    if (error) return { ok: false, message: error.message };
    await db.from("quote_lines").delete().eq("quote_id", quoteId);
  } else {
    const { data: made, error } = await db.from("quotes").insert({ ...fields, org_id: app.org_id, application_id: appId, created_by: s.userId } as never).select("id").single();
    if (error || !made) return { ok: false, message: error?.message ?? "Couldn't save the quote." };
    quoteId = made.id;
  }
  const { error: le } = await db.from("quote_lines").insert(d.lines.map((l, i) => ({ quote_id: quoteId!, description: l.description.trim().slice(0, 200), quantity: l.quantity, unit_price_pence: l.unitPence, catalogue_item_id: l.catalogueId, registration: l.registration, position: i })));
  if (le) return { ok: false, message: le.message };
  refresh(appId);
  return { ok: true, message: current?.status && current.status !== "draft" ? "Saved as a new draft. Send it again when you're ready." : "Draft saved.", id: quoteId };
}

/** A Super Admin approves a discount over the limit (Settings → Approvals). */
export async function approveDiscount(appId: string, quoteId: string): Promise<Result> {
  const s = await getSession();
  if (!s?.twoStep || s.staffRole !== "super_admin") return { ok: false, message: "Only a Super Admin can approve a large discount." };
  const db = await supabaseServer();
  const { error } = await db.from("quotes").update({ discount_approved_by: s.userId }).eq("id", quoteId).eq("status", "draft");
  if (error) return { ok: false, message: error.message };
  refresh(appId);
  return { ok: true, message: "Discount approved." };
}

/** Sends the quote. If the client hasn't joined the portal yet, the same email carries their invite. */
export async function sendQuote(appId: string, quoteId: string): Promise<Result> {
  const s = await builder();
  if (!s) return { ok: false, message: "Your role can't send quotes." };
  const db = await supabaseServer();
  const { data: q } = await db.from("quotes").select("id, ref, org_id, status, discount_pence, schedule, note, expires_at, total_pence, discount_approved_by, quote_lines(description, quantity, unit_price_pence, registration)").eq("id", quoteId).maybeSingle();
  if (!q || q.status !== "draft") return { ok: false, message: "Save the quote as a draft first." };
  const lines: QuoteLine[] = q.quote_lines.map((l) => ({ description: l.description, quantity: l.quantity, unitPence: l.unit_price_pence, registration: l.registration }));
  const t = totals(lines, q.discount_pence);
  if (t.discountPercent > DISCOUNT_LIMIT && !q.discount_approved_by && s.staffRole !== "super_admin") return { ok: false, message: `Discounts over ${DISCOUNT_LIMIT}% need a Super Admin to approve them first.` };
  const admin = supabaseAdmin();
  const { data: org } = await admin.from("organisations").select("proposed_name, contact_email, contact_name").eq("id", q.org_id).maybeSingle();
  if (!org?.contact_email) return { ok: false, message: "Add the client's email address first." };
  const { data: owner } = await admin.from("org_members").select("user_id, profiles(email, full_name)").eq("org_id", q.org_id).eq("role", "owner").maybeSingle();
  const ownerProfile = owner?.profiles as unknown as { email: string; full_name: string | null } | null;
  const to = ownerProfile?.email ?? org.contact_email;
  const first = ((ownerProfile?.full_name ?? org.contact_name) || "").split(" ")[0] || "there";
  const site = `https://${(await headers()).get("host")}`;
  const link = owner ? `${site}/sign-in?next=/portal/quote` : await issueInvite({ orgId: q.org_id, email: org.contact_email, role: "owner", invitedBy: s.userId, send: false });
  const defaults = await quoteDefaults();
  const expires = new Date(Date.now() + defaults.validDays * 86400_000);
  const { error } = await db.from("quotes").update({ status: "sent", sent_at: new Date().toISOString(), sent_by: s.userId, expires_at: expires.toISOString() }).eq("id", quoteId);
  if (error) return { ok: false, message: error.message };
  const plan = scheduleAmounts(t.total, (q.schedule as Instalment[]) ?? []);
  const { data: me } = await admin.from("profiles").select("full_name, email").eq("id", s.userId).maybeSingle();
  await sendMail([{
    to, replyTo: me?.email,
    subject: `Your quote to register ${org.proposed_name}`,
    parts: {
      preview: `Fixed price ${pounds(t.total)}. No password needed.`,
      heading: `Your quote is ready, ${first}`,
      paragraphs: [
        q.note || `Thanks for talking to us. Here's your fixed price to register ${org.proposed_name}.`,
        `Fixed price: ${pounds(t.total)}${t.discount ? ` (after a ${pounds(t.discount)} discount)` : ""}. Your registration fee will never go up, however long it takes.`,
        `How you'd pay: ${plan.map((p) => `${pounds(p.amountPence)} ${p.due === "on_accept" ? "to start" : dueWords[p.due].toLowerCase()}`).join(", then ")}.`,
        `This quote is valid until ${new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(expires)}.`,
      ],
      button: { label: "View your quote", href: link },
      footer: `${owner ? "Sign in with your email to see it." : "This link signs you straight into your own portal. No password needed."} ${me?.full_name ?? ""}, your case manager. Quote ${q.ref}.`,
    },
  }]);
  await db.from("applications").update({ next_step: "Waiting for the client to accept the quote" }).eq("id", appId);
  await audit(s.userId, "quote_sent", "quotes", { quote: q.ref, to, total_pence: t.total });
  refresh(appId);
  return { ok: true, message: `Quote sent to ${to}${owner ? "" : ", with their portal invite"}.` };
}

/** Withdraws a sent quote, for example if the client asked for changes. */
export async function withdrawQuote(appId: string, quoteId: string): Promise<Result> {
  const s = await builder();
  if (!s) return { ok: false, message: "Your role can't withdraw quotes." };
  const db = await supabaseServer();
  const { error } = await db.from("quotes").update({ status: "draft", sent_at: null, opened_at: null }).eq("id", quoteId).in("status", ["sent", "opened", "expired"]);
  if (error) return { ok: false, message: error.message };
  refresh(appId);
  return { ok: true, message: "Back to draft. The client can't accept it until you send it again." };
}

/* ---------------- client side ---------------- */

async function ownerOf(quoteId: string) {
  const s = await getSession();
  if (!s) return null;
  const { data: q } = await supabaseAdmin().from("quotes").select("id, org_id, application_id, status, expires_at, opened_at").eq("id", quoteId).maybeSingle();
  if (!q || !s.memberships.some((m) => m.orgId === q.org_id && m.role === "owner")) return null;
  return { s, q };
}

export async function markQuoteOpened(quoteId: string): Promise<void> {
  const o = await ownerOf(quoteId);
  if (!o || o.q.status !== "sent") return;
  await supabaseAdmin().from("quotes").update({ status: "opened", opened_at: new Date().toISOString() }).eq("id", quoteId).eq("status", "sent");
  await audit(o.s.userId, "quote_opened", "quotes", { quote_id: quoteId });
  if (o.q.application_id) refresh(o.q.application_id);
}

/**
 * The Owner accepts. Any set-up services they ticked are added, the fee is fixed, and the invoices for
 * the payment plan are created. Done with the service key after the checks, because clients can't write invoices.
 */
export async function acceptQuote(quoteId: string, addonIds: string[], agreed: boolean): Promise<Result> {
  const o = await ownerOf(quoteId);
  if (!o) return { ok: false, message: "Only the Owner can accept the quote." };
  if (!agreed) return { ok: false, message: "Please agree to the terms of service first." };
  const { q, s } = o;
  if (!["sent", "opened"].includes(q.status)) return { ok: false, message: q.status === "accepted" ? "You've already accepted this quote." : "This quote can't be accepted. Ask your case manager to send it again." };
  if (q.expires_at && new Date(q.expires_at).getTime() < Date.now()) return { ok: false, message: "This quote has expired. Ask your case manager for a fresh one." };
  const db = supabaseAdmin();
  const { data: full } = await db.from("quotes").select("discount_pence, schedule, quote_lines(description, quantity, unit_price_pence, registration, catalogue_item_id, position)").eq("id", quoteId).single();
  const existing = full!.quote_lines;
  const addons = (await loadAddons(existing.map((l) => l.catalogue_item_id).filter(Boolean) as string[])).filter((a) => addonIds.includes(a.id));
  if (addons.length) await db.from("quote_lines").insert(addons.map((a, i) => ({ quote_id: quoteId, description: a.name, quantity: 1, unit_price_pence: a.pence, catalogue_item_id: a.id, registration: false, position: existing.length + i })));
  const lines: QuoteLine[] = [...existing.map((l) => ({ description: l.description, quantity: l.quantity, unitPence: l.unit_price_pence, registration: l.registration })), ...addons.map((a) => ({ description: a.name, quantity: 1, unitPence: a.pence }))];
  const t = totals(lines, full!.discount_pence);
  const reg = registrationTotal(lines, t.discount);
  const plan = scheduleAmounts(t.total, (full!.schedule as Instalment[]) ?? []);
  const today = new Date();
  const due = (p: (typeof plan)[number]) => p.due === "on_accept" ? new Date(today.getTime() + 7 * 86400_000) : p.due === "monthly" ? new Date(today.getFullYear(), today.getMonth() + (p.month ?? 1), today.getDate()) : null;
  // Invoices first: if they fail, the quote stays open and nothing is half-done.
  const { error: ie } = await db.from("invoices").insert(plan.map((p, i) => ({
    org_id: q.org_id, quote_id: quoteId, application_id: q.application_id, label: p.label, amount_pence: p.amountPence,
    due_at: due(p)?.toISOString().slice(0, 10) ?? null, due_event: p.due, position: i, status: p.due === "on_accept" || p.due === "monthly" ? "open" : "draft",
    // The registration share of each instalment, for partner commission later.
    registration_pence: t.total ? Math.round((p.amountPence * reg) / t.total) : 0,
  })));
  if (ie) return { ok: false, message: "We couldn't set up your payment plan. Please try again." };
  await db.from("quotes").update({ status: "accepted", accepted_at: new Date().toISOString(), accepted_by: s.userId, total_pence: t.total, registration_pence: reg }).eq("id", quoteId);
  if (q.application_id) await db.from("applications").update({ fixed_fee_pence: reg, next_step: plan[0]?.due === "on_accept" ? "Waiting for the deposit" : "Start the intake" }).eq("id", q.application_id);
  await audit(s.userId, "quote_accepted", "quotes", { quote_id: quoteId, total_pence: t.total, addons: addons.map((a) => a.name) });
  if (q.application_id) {
    const { data: app } = await db.from("applications").select("case_manager_id, ref, organisations(proposed_name)").eq("id", q.application_id).maybeSingle();
    const { data: cm } = app?.case_manager_id ? await db.from("profiles").select("email, full_name").eq("id", app.case_manager_id).maybeSingle() : { data: null };
    if (cm) await sendMail([{ to: cm.email, subject: `Quote accepted: ${(app?.organisations as unknown as { proposed_name: string } | null)?.proposed_name ?? app?.ref}`, parts: {
      preview: `${pounds(t.total)}${addons.length ? `, with ${addons.length} add-on${addons.length === 1 ? "" : "s"}` : ""}`,
      heading: "The client accepted their quote", paragraphs: [`Total ${pounds(t.total)}${addons.length ? `, including ${addons.map((a) => a.name).join(", ")}` : ""}.`, plan[0]?.due === "on_accept" ? `Next: their ${pounds(plan[0].amountPence)} deposit.` : "Next: the intake."],
      button: { label: "Open the application", href: `https://${(await headers()).get("host")}/admin/applications/${q.application_id}/payments` }, footer: `${app?.ref ?? ""} · You get these because you're the case manager.` } }]).catch(() => undefined);
    refresh(q.application_id);
  }
  return { ok: true, message: "Quote accepted. Your fee is now fixed." };
}
