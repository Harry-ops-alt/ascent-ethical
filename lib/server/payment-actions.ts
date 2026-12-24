"use server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { audit } from "@/lib/audit";
import { pounds, toPence } from "@/lib/quote-math";
import { afterCleared } from "./payment-clear";

type Result = { ok: boolean; message: string };
const money = ["super_admin", "finance"];

async function finance() {
  const s = await getSession();
  return s?.twoStep && s.staffRole && money.includes(s.staffRole) ? s : null;
}
const refresh = (appId: string | null) => { if (appId) revalidatePath(`/admin/applications/${appId}`, "layout"); revalidatePath("/admin/finance"); revalidatePath("/portal", "layout"); };

/** Finance records money that arrived outside Stripe. It only counts once a second Finance person approves it. */
export async function recordPayment(invoiceId: string, input: { amount: string; receivedOn: string; method: string; reference: string; note: string }): Promise<Result> {
  const s = await finance();
  if (!s) return { ok: false, message: "Only Finance or a Super Admin can record payments." };
  const amount = toPence(input.amount);
  if (!amount) return { ok: false, message: "Enter the amount received, for example 600 or 600.00." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.receivedOn) || new Date(input.receivedOn).getTime() > Date.now() + 86400_000) return { ok: false, message: "Enter the date the money arrived." };
  if (!input.reference.trim()) return { ok: false, message: "Add the reference shown on the bank statement." };
  const db = await supabaseServer();
  const { data: inv } = await db.from("invoices").select("id, application_id, amount_pence, status, payments(amount_pence, status)").eq("id", invoiceId).maybeSingle();
  if (!inv || ["paid", "void", "refunded"].includes(inv.status)) return { ok: false, message: "That invoice is already settled." };
  const counted = inv.payments.filter((p) => ["cleared", "awaiting_approval", "pending"].includes(p.status)).reduce((n, p) => n + p.amount_pence, 0);
  if (counted + amount > inv.amount_pence) return { ok: false, message: `That's more than is left to pay on this invoice (${pounds(inv.amount_pence - counted)}).` };
  const { error } = await db.from("payments").insert({
    invoice_id: invoiceId, amount_pence: amount, provider: "bank_transfer", status: "awaiting_approval", recorded_by: s.userId,
    reference: input.reference.trim().slice(0, 80), note: [input.method !== "bank_transfer" ? input.method : "", input.note.trim()].filter(Boolean).join(". ").slice(0, 300) || null, received_on: input.receivedOn,
  });
  if (error) return { ok: false, message: error.message };
  refresh(inv.application_id);
  return { ok: true, message: `${pounds(amount)} recorded. A second person in Finance now needs to approve it.` };
}

/** The second person confirms the money is in the bank. Then the invoice is paid and the client gets a receipt. */
export async function approvePayment(paymentId: string): Promise<Result> {
  const s = await finance();
  if (!s) return { ok: false, message: "Only Finance or a Super Admin can approve payments." };
  const db = await supabaseServer();
  const { data: p } = await db.from("payments").select("id, amount_pence, status, recorded_by, invoice_id, invoices(id, ref, label, amount_pence, application_id, org_id, due_event)").eq("id", paymentId).maybeSingle();
  if (!p || p.status !== "awaiting_approval") return { ok: false, message: "That payment isn't waiting for approval." };
  if (p.recorded_by === s.userId) return { ok: false, message: "You recorded this payment, so someone else must approve it." };
  const { error } = await db.from("payments").update({ status: "cleared", approved_by: s.userId, cleared_at: new Date().toISOString() }).eq("id", paymentId);
  if (error) return { ok: false, message: error.message };
  const inv = p.invoices as unknown as { id: string; ref: string; label: string; amount_pence: number; application_id: string | null; org_id: string; due_event: string | null };
  await afterCleared(inv, p.amount_pence, s.userId);
  return { ok: true, message: `Approved. ${pounds(p.amount_pence)} counts as paid and the client has a receipt.` };
}

export async function rejectPayment(paymentId: string, reason: string): Promise<Result> {
  const s = await finance();
  if (!s) return { ok: false, message: "Only Finance or a Super Admin can do that." };
  const db = await supabaseServer();
  const { data: p } = await db.from("payments").select("status, note, invoices(application_id)").eq("id", paymentId).maybeSingle();
  if (!p || p.status !== "awaiting_approval") return { ok: false, message: "That payment isn't waiting for approval." };
  await db.from("payments").update({ status: "failed", approved_by: s.userId, note: [p.note, `Not approved: ${reason.trim() || "no reason given"}`].filter(Boolean).join(". ").slice(0, 300) }).eq("id", paymentId);
  refresh((p.invoices as unknown as { application_id: string | null } | null)?.application_id ?? null);
  return { ok: true, message: "Marked as not received." };
}
