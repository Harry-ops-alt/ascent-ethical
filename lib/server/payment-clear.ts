import "server-only";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { audit } from "@/lib/audit";
import { pounds } from "@/lib/quote-math";
import { sendMail } from "./mail";

// Not a server action: this file can't be called from a browser. Callers check permission first.
const refresh = (appId: string | null) => { if (appId) revalidatePath(`/admin/applications/${appId}`, "layout"); revalidatePath("/admin/finance"); revalidatePath("/portal", "layout"); };

/**
 * Shared by bank transfers and (later) Stripe: marks the invoice paid when it's covered, emails a receipt,
 * and moves the application on to intake when the deposit is in.
 */
export async function afterCleared(inv: { id: string; ref: string; label: string; amount_pence: number; application_id: string | null; org_id: string; due_event: string | null }, amountPence: number, actorId: string | null) {
  const admin = supabaseAdmin();
  const { data: pays } = await admin.from("payments").select("amount_pence").eq("invoice_id", inv.id).eq("status", "cleared");
  const paid = (pays ?? []).reduce((n, x) => n + x.amount_pence, 0);
  const full = paid >= inv.amount_pence;
  if (full) await admin.from("invoices").update({ status: "paid", paid_at: new Date().toISOString() }).eq("id", inv.id);
  if (full && inv.due_event === "on_accept" && inv.application_id) {
    const { data: app } = await admin.from("applications").select("stage").eq("id", inv.application_id).maybeSingle();
    if (app?.stage === "quote") await admin.from("applications").update({ stage: "intake", next_step: "Client fills in the application form" }).eq("id", inv.application_id);
  }
  if (actorId) await audit(actorId, "payment_cleared", "invoices", { invoice: inv.ref, amount_pence: amountPence, paid_in_full: full });
  const { data: owner } = await admin.from("org_members").select("profiles(email, full_name)").eq("org_id", inv.org_id).eq("role", "owner").maybeSingle();
  const o = owner?.profiles as unknown as { email: string; full_name: string | null } | null;
  if (o?.email) {
    const host = (await headers().catch(() => null))?.get("host");
    await sendMail([{ to: o.email, subject: `Receipt: ${pounds(amountPence)} received`, parts: {
      preview: `${inv.label}, invoice ${inv.ref}`,
      heading: `Thank you, we've received ${pounds(amountPence)}`,
      paragraphs: [`Hi ${(o.full_name ?? "").split(" ")[0] || "there"},`, `This is your receipt for ${inv.label.toLowerCase()} (invoice ${inv.ref}).${full ? " It's now paid in full." : ` ${pounds(inv.amount_pence - paid)} is still to pay on this invoice.`}`, inv.due_event === "on_accept" && full ? "Next, your case manager will help you fill in your application form." : ""].filter(Boolean),
      rows: [["Amount", pounds(amountPence)], ["Invoice", inv.ref], ["Date", new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date())]],
      button: host ? { label: "See your payments", href: `https://${host}/portal/payments` } : undefined,
      footer: "Ascent Ethical Ltd. Keep this email for your records.",
    } }]).catch((e) => console.error("receipt email failed", e));
  }
  refresh(inv.application_id);
}
