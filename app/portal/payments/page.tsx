import Link from "next/link";
import { hasSupabase } from "@/lib/supabase/env";
import { getPortal } from "@/lib/server/portal";
import { bankDetails, cardsOn, loadInvoices } from "@/lib/server/payments";
import { loadQuoteForClient } from "@/lib/server/quotes";
import { Chip, PageHead, Panel, StatStrip, Tick, OpenDot } from "@/components/ui";
import { dueWords, pounds, type DueEvent } from "@/lib/quote-math";
import { PrototypePayments } from "./prototype-payments";

export const dynamic = "force-dynamic";
const day = (d: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(d));

export default async function Payments() {
  if (!hasSupabase) return <PrototypePayments />;
  const portal = await getPortal();
  if (!portal) return null;
  if (portal.role !== "owner") return <PageHead title="Payments" sub="Only the Owner sees payments and receipts." />;
  const [invoices, bank, quote] = await Promise.all([loadInvoices({ orgId: portal.orgId }), bankDetails(), loadQuoteForClient(portal.orgId)]);
  if (!invoices.length) return (
    <>
      <PageHead title="Payments" sub="Fixed prices, no surprises." />
      <section className="bg-white border border-line rounded-card shadow-card p-6"><p className="font-semibold">Nothing to pay yet</p><p className="text-sm text-muted">{quote && ["sent", "opened"].includes(quote.status) ? <>Your quote is ready. <Link href="/portal/quote" className="text-navy font-semibold">Read and accept it</Link>.</> : "Your payment plan appears here once you accept your quote."}</p></section>
    </>
  );
  const total = invoices.reduce((n, i) => n + i.amountPence, 0);
  const paid = invoices.reduce((n, i) => n + i.paidPence, 0);
  const due = invoices.filter((i) => i.status === "open" && i.paidPence + i.pendingPence < i.amountPence);
  const receipts = invoices.flatMap((i) => i.payments.filter((p) => p.status === "cleared").map((p) => ({ ...p, label: i.label, ref: i.ref }))).sort((a, b) => (b.clearedAt ?? "").localeCompare(a.clearedAt ?? ""));
  const ref = portal.app?.ref.replace("-", "") ?? "";
  return (
    <>
      <PageHead title="Payments" sub="Fixed prices, no surprises. Every receipt in one place." />
      <StatStrip items={[{ label: "Total, fixed", value: pounds(total) }, { label: "Paid", value: pounds(paid), tone: "#1E7A4F" }, { label: due.length ? "To pay now" : "Next payment", value: due.length ? pounds(due.reduce((n, i) => n + i.amountPence - i.paidPence - i.pendingPence, 0)) : pounds(invoices.find((i) => i.status !== "paid")?.amountPence ?? 0), sub: due.length ? `due ${due[0]!.dueAt ? day(due[0]!.dueAt) : "now"}` : invoices.find((i) => i.status !== "paid")?.dueEvent ? dueWords[invoices.find((i) => i.status !== "paid")!.dueEvent as DueEvent] : "All paid" }]} />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
        <div className="flex flex-col gap-5">
          <Panel title={`Your payment plan · ${pounds(total)} fixed`}>
            {invoices.map((i) => (
              <div key={i.id} className="flex items-center gap-3 text-sm">
                {i.status === "paid" ? <Tick /> : <OpenDot />}
                <span className="flex-1"><span className="block font-medium">{i.label}</span><span className="text-xs text-muted">{i.status === "paid" && i.paidAt ? `Paid ${day(i.paidAt)}` : i.pendingPence ? "Received, we're confirming it" : i.status === "open" ? `Due ${i.dueAt ? day(i.dueAt) : "now"}` : i.dueEvent ? dueWords[i.dueEvent as DueEvent] : ""}</span></span>
                <strong className="tabular">{pounds(i.amountPence)}</strong>
                {i.status === "open" && !i.pendingPence && <Chip tone="info">To pay</Chip>}
              </div>
            ))}
          </Panel>
          <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
            <h2 className="px-5 py-4 text-[17px] font-semibold">Receipts</h2>
            {receipts.length === 0 && <p className="px-5 pb-4 text-sm text-muted">Your receipts appear here, and we email each one to you.</p>}
            <ul>{receipts.map((r) => <li key={r.id} className="flex items-center gap-3 px-5 py-3 border-t border-line text-sm"><span className="flex-1 min-w-0"><span className="block font-medium">{r.label}</span><span className="text-xs text-muted">{r.clearedAt ? day(r.clearedAt) : ""} · {r.ref}</span></span><span className="font-semibold tabular">{pounds(r.amountPence)}</span></li>)}</ul>
          </section>
        </div>
        <Panel title="How to pay">
          {due.length ? <>
            <p className="text-sm">Pay by bank transfer to:</p>
            <dl className="text-sm grid grid-cols-[120px_1fr] gap-y-1.5">
              <dt className="text-muted">Account name</dt><dd className="font-semibold">{bank.name ?? "To be added"}</dd>
              <dt className="text-muted">Sort code</dt><dd className="font-semibold tabular">{bank.sortCode ?? "To be added"}</dd>
              <dt className="text-muted">Account number</dt><dd className="font-semibold tabular">{bank.number ?? "To be added"}</dd>
              <dt className="text-muted">Reference</dt><dd className="font-semibold">{ref}</dd>
            </dl>
            <p className="text-xs text-faint">Please use the reference so we can match your payment. We&apos;ll email a receipt once it&apos;s confirmed, usually within a working day.</p>
            {!cardsOn() && <p className="text-xs text-faint">Paying by card is coming soon.</p>}
          </> : <p className="text-sm text-muted">Nothing to pay right now. We&apos;ll email you when the next payment is due.</p>}
        </Panel>
      </div>
    </>
  );
}
