"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { Chip, Field, Input, Panel, Select, StatStrip, Tick, OpenDot, Textarea } from "@/components/ui";
import { Modal } from "@/components/choice";
import { toast } from "@/components/toaster";
import { dueWords, pounds, type DueEvent } from "@/lib/quote-math";
import type { InvoiceRow } from "@/lib/server/payments";
import { approvePayment, recordPayment, rejectPayment } from "@/lib/server/payment-actions";

const day = (d: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(d));
const statusChip = (i: InvoiceRow): [string, "ok" | "warn" | "info" | "mute" | "bad"] =>
  i.status === "paid" ? ["Paid", "ok"] : i.pendingPence ? ["Waiting for approval", "warn"] : i.status === "open" ? (i.dueAt && new Date(i.dueAt).getTime() < Date.now() ? ["Overdue", "bad"] : ["Due", "info"]) : ["Not due yet", "mute"];

export function StaffPayments({ appId, feePence, packageName, partner, quote, invoices, me, canRecord }: { appId: string; feePence: number | null; packageName: string | null; partner: string | null; quote: { ref: string; status: string } | null; invoices: InvoiceRow[]; me: string; canRecord: boolean }) {
  const router = useRouter();
  const [pending, run] = useTransition();
  const [recording, setRecording] = useState<InvoiceRow | null>(null);
  const total = invoices.reduce((n, i) => n + i.amountPence, 0);
  const paid = invoices.reduce((n, i) => n + i.paidPence, 0);
  const next = invoices.find((i) => i.status === "open");
  const waiting = invoices.flatMap((i) => i.payments.filter((p) => p.status === "awaiting_approval").map((p) => ({ ...p, invoice: i })));
  const act = (p: Promise<{ ok: boolean; message: string }>) => run(async () => { const r = await p; toast(r.message, r.ok ? "ok" : "info"); if (r.ok) { setRecording(null); router.refresh(); } });
  if (!invoices.length) return (
    <section className="bg-white border border-line rounded-card shadow-card p-6 flex flex-col gap-2">
      <h2 className="text-lg font-semibold">No invoices yet</h2>
      <p className="text-sm text-muted">{quote ? `Quote ${quote.ref} is ${quote.status === "draft" ? "a draft" : quote.status}. Invoices are created when the client accepts it.` : "Build and send the quote first. Invoices are created when the client accepts it."}</p>
      <Link href={`/admin/applications/${appId}/send-quote`} className="self-start mt-1 h-10 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold inline-flex items-center">{quote ? "Open the quote" : "Build the quote"}</Link>
    </section>
  );
  return (
    <>
      <StatStrip items={[
        { label: "Total, fixed", value: pounds(total), sub: packageName ?? "" },
        { label: "Paid", value: pounds(paid), tone: "#1E7A4F", sub: total ? `${Math.round((paid / total) * 100)}% of the total` : "" },
        { label: "Still to pay", value: pounds(total - paid), sub: `${invoices.filter((i) => i.status !== "paid").length} invoice${invoices.filter((i) => i.status !== "paid").length === 1 ? "" : "s"}` },
        { label: "Registration fee", value: feePence ? pounds(feePence) : "Not fixed yet", sub: "Fixed, can't go up" },
      ]} />
      {waiting.length > 0 && (
        <section className="bg-white border border-[#E9C46A] rounded-card shadow-card overflow-hidden">
          <h2 className="px-5 py-3.5 bg-warn-bg text-[15px] font-semibold text-[#6B4A00]">Waiting for a second approval · {waiting.length}</h2>
          {waiting.map((p) => (
            <div key={p.id} className="px-5 py-3.5 border-t border-line flex flex-wrap items-center gap-3">
              <div className="flex-1 min-w-[200px]"><p className="font-semibold">{pounds(p.amountPence)} for {p.invoice.label.toLowerCase()} ({p.invoice.ref})</p><p className="text-[13px] text-muted">Bank transfer · ref &ldquo;{p.reference}&rdquo; · received {p.receivedOn ? day(p.receivedOn) : ""} · recorded by {p.recordedByName ?? "someone"}{p.note ? ` · ${p.note}` : ""}</p></div>
              {canRecord && (p.recordedBy === me ? <span className="text-[13px] text-muted inline-flex gap-1.5 items-center"><Lock className="size-3.5" />Someone else in Finance must approve this</span> : <div className="flex gap-2">
                <button disabled={pending} onClick={() => act(approvePayment(p.id))} className="h-9 px-3.5 rounded-[10px] bg-navy text-white text-sm font-semibold">It&apos;s in the bank, approve</button>
                <button disabled={pending} onClick={() => { const why = prompt("Why isn't it approved? For example not in the bank yet."); if (why !== null) act(rejectPayment(p.id, why)); }} className="h-9 px-3 rounded-[10px] border border-line text-sm font-semibold">Not received</button>
              </div>)}
            </div>
          ))}
        </section>
      )}
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
        <Panel title="Payment plan">
          {invoices.map((i) => { const [label, tone] = statusChip(i); return (
            <div key={i.id} className="flex flex-wrap items-center gap-3.5 py-1">
              {i.status === "paid" ? <Tick /> : <OpenDot />}
              <span className="flex-1 min-w-[160px]"><span className="block text-sm font-semibold">{i.label}</span><span className="text-[13px] text-muted">{i.ref} · {i.status === "paid" && i.paidAt ? `paid ${day(i.paidAt)}` : i.dueAt ? `due ${day(i.dueAt)}` : i.dueEvent ? dueWords[i.dueEvent as DueEvent] : ""}</span></span>
              <span className="text-right"><span className="block font-semibold tabular">{pounds(i.amountPence)}</span><Chip tone={tone}>{label}</Chip></span>
              {canRecord && i.status !== "paid" && i.paidPence + i.pendingPence < i.amountPence && <button onClick={() => setRecording(i)} className="text-[13px] font-semibold text-navy">Record a payment</button>}
            </div>
          ); })}
        </Panel>
        <div className="flex flex-col gap-5">
          <Panel title="How the client pays">
            <p className="text-sm">Bank transfer, using the application reference. Card payments switch on once Stripe is set up.</p>
            <p className="text-xs text-faint">Every transfer is recorded by one person in Finance and approved by a second before it counts.</p>
          </Panel>
          <Panel title="Partner commission"><p className="text-sm">{partner ? `Referred by ${partner}.` : "Not a referral."} Commission is worked out as each payment clears, from Sprint 10.</p></Panel>
        </div>
      </div>
      <Modal open={!!recording} onClose={() => setRecording(null)} title="Record a payment" sub={recording ? `${recording.label} · ${pounds(recording.amountPence - recording.paidPence - recording.pendingPence)} left to pay` : ""}
        footer={<><button onClick={() => setRecording(null)} className="h-10 px-4 rounded-[10px] border border-line text-sm font-semibold">Cancel</button><button form="record-payment" disabled={pending} className="h-10 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold disabled:opacity-50">Record it</button></>}>
        {recording && (
          <form id="record-payment" className="flex flex-col gap-3.5" onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); act(recordPayment(recording.id, { amount: String(fd.get("amount")), receivedOn: String(fd.get("on")), method: String(fd.get("method")), reference: String(fd.get("ref")), note: String(fd.get("note")) })); }}>
            <p className="text-sm text-muted">For money that arrived outside Stripe, like a bank transfer or cheque.</p>
            <div className="grid sm:grid-cols-2 gap-3"><Field label="Amount received (£)"><Input name="amount" inputMode="decimal" defaultValue={((recording.amountPence - recording.paidPence - recording.pendingPence) / 100).toFixed(2)} /></Field><Field label="Date received"><Input name="on" type="date" defaultValue={new Date().toISOString().slice(0, 10)} /></Field></div>
            <Field label="Method"><Select name="method" options={[{ value: "bank_transfer", label: "Bank transfer" }, { value: "Cheque", label: "Cheque" }]} defaultValue="bank_transfer" /></Field>
            <Field label="Reference on the bank statement"><Input name="ref" /></Field>
            <Field label="Note (optional)"><Textarea name="note" rows={2} /></Field>
            <p className="flex gap-2.5 p-3 rounded-[10px] bg-tint-2 text-[13px] text-muted"><Lock className="size-4 text-purple flex-none" />A second person in Finance confirms it before it counts as paid.</p>
          </form>
        )}
      </Modal>
    </>
  );
}
