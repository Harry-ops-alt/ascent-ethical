import "server-only";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { settingDefaults } from "@/lib/settings-schema";

export type PaymentRow = { id: string; amountPence: number; provider: string; status: string; reference: string | null; note: string | null; receivedOn: string | null; recordedBy: string | null; recordedByName: string | null; approvedByName: string | null; clearedAt: string | null; createdAt: string };
export type InvoiceRow = { id: string; ref: string; label: string; amountPence: number; dueAt: string | null; dueEvent: string | null; status: string; paidAt: string | null; paidPence: number; pendingPence: number; payments: PaymentRow[] };

/** Invoices for an application (staff) or a charity (client Owner). Row-level security applies. */
export async function loadInvoices(by: { appId?: string; orgId?: string }): Promise<InvoiceRow[]> {
  const db = await supabaseServer();
  let q = db.from("invoices").select("id, ref, label, amount_pence, due_at, due_event, status, paid_at, position, created_at, payments(id, amount_pence, provider, status, reference, note, received_on, recorded_by, approved_by, cleared_at, created_at)").neq("status", "void");
  q = by.appId ? q.eq("application_id", by.appId) : q.eq("org_id", by.orgId!);
  const { data } = await q.order("created_at").order("position");
  const ids = Array.from(new Set((data ?? []).flatMap((i) => i.payments.flatMap((p) => [p.recorded_by, p.approved_by])).filter(Boolean))) as string[];
  // Names of who recorded and approved, read with the service key: only names leave the server.
  const { data: people } = ids.length ? await supabaseAdmin().from("profiles").select("id, full_name, email").in("id", ids) : { data: [] };
  const name = new Map((people ?? []).map((p) => [p.id, p.full_name || p.email.split("@")[0]!]));
  return (data ?? []).map((i) => {
    const payments: PaymentRow[] = i.payments.map((p) => ({ id: p.id, amountPence: p.amount_pence, provider: p.provider, status: p.status, reference: p.reference, note: p.note, receivedOn: p.received_on, recordedBy: p.recorded_by, recordedByName: p.recorded_by ? name.get(p.recorded_by) ?? null : null, approvedByName: p.approved_by ? name.get(p.approved_by) ?? null : null, clearedAt: p.cleared_at, createdAt: p.created_at }));
    return {
      id: i.id, ref: i.ref ?? "", label: i.label, amountPence: i.amount_pence, dueAt: i.due_at, dueEvent: i.due_event, status: i.status, paidAt: i.paid_at, payments,
      paidPence: payments.filter((p) => p.status === "cleared").reduce((n, p) => n + p.amountPence, 0),
      pendingPence: payments.filter((p) => p.status === "awaiting_approval" || p.status === "pending").reduce((n, p) => n + p.amountPence, 0),
    };
  });
}

export async function bankDetails() {
  const { data } = await supabaseAdmin().from("settings").select("value").eq("key", "company").maybeSingle();
  const v = { ...settingDefaults.company, ...((data?.value as Record<string, string>) ?? {}) } as Record<string, string>;
  return { name: v.bank_account_name || null, sortCode: v.bank_sort_code || null, number: v.bank_account_number || null };
}

export const cardsOn = () => !!process.env.STRIPE_SECRET_KEY;
