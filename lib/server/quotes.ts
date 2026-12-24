import "server-only";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { settingDefaults } from "@/lib/settings-schema";
import { scheduleAmounts, standardPlan, totals, type Instalment, type QuoteLine } from "@/lib/quote-math";

export type QuoteStatus = "draft" | "sent" | "opened" | "accepted" | "expired" | "withdrawn";
export type Quote = {
  id: string; ref: string; appId: string | null; orgId: string; status: QuoteStatus; lines: (QuoteLine & { id: string })[];
  discountPence: number; plan: Instalment[]; note: string; expiresAt: string | null; sentAt: string | null; openedAt: string | null; acceptedAt: string | null;
  discountApprovedBy: string | null; createdAt: string;
};
export type QuoteDefaults = { validDays: number; depositPercent: number; after: "signoff_submission" | "submission" | "monthly"; reminderDays: number };
export type Addon = { id: string; name: string; pence: number; note: string | null };

export async function quoteDefaults(): Promise<QuoteDefaults> {
  const { data } = await supabaseAdmin().from("settings").select("value").eq("key", "quote_defaults").maybeSingle();
  const v = { ...settingDefaults.quote_defaults, ...((data?.value as Record<string, unknown>) ?? {}) } as Record<string, unknown>;
  const after = ["signoff_submission", "submission", "monthly"].includes(String(v.milestones)) ? (v.milestones as QuoteDefaults["after"]) : "signoff_submission";
  return { validDays: Number(v.valid_days ?? 14), depositPercent: Number(v.deposit_percent ?? 30), after, reminderDays: Number(v.reminder_after_days ?? 3) };
}

type Row = {
  id: string; ref: string; application_id: string | null; org_id: string; status: QuoteStatus; discount_pence: number; schedule: unknown; note: string | null;
  expires_at: string | null; sent_at: string | null; opened_at: string | null; accepted_at: string | null; discount_approved_by: string | null; created_at: string;
  quote_lines: { id: string; description: string; quantity: number; unit_price_pence: number; catalogue_item_id: string | null; registration: boolean; position: number }[];
};
const select = "id, ref, application_id, org_id, status, discount_pence, schedule, note, expires_at, sent_at, opened_at, accepted_at, discount_approved_by, created_at, quote_lines(id, description, quantity, unit_price_pence, catalogue_item_id, registration, position)";

function shape(r: Row): Quote {
  const expired = (r.status === "sent" || r.status === "opened") && r.expires_at && new Date(r.expires_at).getTime() < Date.now();
  return {
    id: r.id, ref: r.ref, appId: r.application_id, orgId: r.org_id, status: expired ? "expired" : r.status,
    lines: [...r.quote_lines].sort((a, b) => a.position - b.position).map((l) => ({ id: l.id, description: l.description, quantity: l.quantity, unitPence: l.unit_price_pence, catalogueId: l.catalogue_item_id, registration: l.registration })),
    discountPence: r.discount_pence, plan: Array.isArray(r.schedule) ? (r.schedule as Instalment[]) : [], note: r.note ?? "",
    expiresAt: r.expires_at, sentAt: r.sent_at, openedAt: r.opened_at, acceptedAt: r.accepted_at, discountApprovedBy: r.discount_approved_by, createdAt: r.created_at,
  };
}

/** The current quote on an application: the newest one that hasn't been withdrawn. Row-level security applies. */
export async function loadQuoteForApp(appId: string): Promise<Quote | null> {
  const db = await supabaseServer();
  const { data } = await db.from("quotes").select(select).eq("application_id", appId).neq("status", "withdrawn").order("created_at", { ascending: false }).limit(1).maybeSingle();
  return data ? shape(data as unknown as Row) : null;
}

/** What a client sees: the newest quote that's been sent to them. Only the Owner can see quotes. */
export async function loadQuoteForClient(orgId: string): Promise<Quote | null> {
  const db = await supabaseServer();
  const { data } = await db.from("quotes").select(select).eq("org_id", orgId).in("status", ["sent", "opened", "accepted", "expired"]).order("created_at", { ascending: false }).limit(1).maybeSingle();
  return data ? shape(data as unknown as Row) : null;
}

/** Set-up services a client may add to their quote before accepting it. */
export async function loadAddons(exclude: string[]): Promise<Addon[]> {
  const { data } = await supabaseAdmin().from("catalogue_items").select("id, name, default_price_pence, price_note").eq("kind", "setup").eq("status", "live").not("default_price_pence", "is", null).order("name");
  return (data ?? []).filter((c) => !exclude.includes(c.id)).map((c) => ({ id: c.id, name: c.name, pence: c.default_price_pence!, note: c.price_note }));
}

export function quoteFigures(q: Pick<Quote, "lines" | "discountPence" | "plan">) {
  const t = totals(q.lines, q.discountPence);
  return { ...t, schedule: scheduleAmounts(t.total, q.plan.length ? q.plan : standardPlan(30, "signoff_submission")) };
}
