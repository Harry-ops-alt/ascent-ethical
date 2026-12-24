"use client";
import { useState } from "react";
import { Lock } from "lucide-react";
import { Button, Chip, Field, Input, KeyValue, Panel, Select, StatStrip, Tick, OpenDot, cx } from "@/components/ui";
import { Modal } from "@/components/choice";

export function PrototypePayments() {
  const [open, setOpen] = useState(false), [tab, setTab] = useState(0), [done, setDone] = useState("");
  return (
    <>
      <div className="flex flex-wrap justify-between items-end gap-3"><div><h2 className="text-lg font-semibold">Payments</h2><p className="text-sm text-muted">Fixed fee, no surprises. Everything here is synced from Stripe.</p></div><div className="flex gap-2"><Button onClick={() => { setOpen(true); setDone(""); }}>Take a payment</Button><Button variant="primary">New invoice</Button></div></div>
      {done && <p role="status" className="rounded-card bg-ok-bg text-ok px-4 py-3 text-sm font-semibold">✓ {done}</p>}
      <StatStrip items={[{ label: "Fixed fee", value: "£2,000", sub: "Gold package" }, { label: "Paid", value: "£600", tone: "#1E7A4F", sub: "30% of fee" }, { label: "Outstanding", value: "£1,400", sub: "2 instalments" }, { label: "Next payment", value: "1 Jan", sub: "£700 · Direct Debit" }]} />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
        <div className="flex flex-col gap-5">
          <Panel title="Payment plan" action="Change plan">
            {([["Deposit", "£600", "2 Nov", "Paid", "ok"], ["Instalment 2", "£700", "At compliance sign-off", "Scheduled", "info"], ["Final payment", "£700", "On submission", "Upcoming", "mute"]] as const).map(([a, b, d, s, k]) => (
              <div key={a} className="flex items-center gap-3.5">{k === "ok" ? <Tick /> : <OpenDot />}<span className="flex-1"><span className="block text-sm font-semibold">{a}</span><span className="text-[13px] text-muted">{d}</span></span><span className="text-right"><span className="block font-semibold tabular">{b}</span><Chip tone={k}>{s}</Chip></span></div>
            ))}
          </Panel>
          <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
            <div className="px-4 py-3.5 flex justify-between items-center"><h2 className="text-[15px] font-semibold">Transactions</h2><Button size="sm" variant="ghost" note="Prototype: this opens the payment in the Stripe dashboard.">Open in Stripe ↗</Button></div>
            <div className="overflow-x-auto"><table className="stack w-full text-sm"><tbody>
              {([["2 Nov 2026", "Deposit · INV-1042", "Visa ••4242", "£600.00", "Succeeded", "ok"], ["2 Nov 2026", "Direct Debit mandate set up", "Barclays ••4410", "—", "Active", "info"], ["31 Oct 2026", "Quote accepted · Q-0142", "—", "£2,000.00", "Accepted", "mute"]] as const).map(([a, b, c, d, e, k]) => (
                <tr key={b}><td className="px-4 py-3 border-t border-line text-[13px] text-muted whitespace-nowrap">{a}</td><td className="px-4 py-3 border-t border-line">{b}</td><td className="px-4 py-3 border-t border-line text-[13px] text-muted">{c}</td><td className="px-4 py-3 border-t border-line text-right font-semibold tabular">{d}</td><td className="px-4 py-3 border-t border-line text-right"><Chip tone={k} dot>{e}</Chip></td></tr>
              ))}
            </tbody></table></div>
          </section>
        </div>
        <div className="flex flex-col gap-5">
          <Panel title="Partner commission"><KeyValue rows={[["Partner", "Leeds Community Accountants"], ["Rate", "15% of fee"], ["Total commission", "£300.00"], ["Earned so far", "£90.00"], ["Paid out", "£0.00"]]} /><p className="text-xs text-faint">Earned as each payment clears. Reversed if a payment is refunded.</p></Panel>
          <Panel title="Actions">
            <Button onClick={() => { setOpen(true); setTab(0); }}>Send payment link</Button><Button>Download invoices</Button><Button>Pause Direct Debit</Button>
            <p className="flex justify-between items-center gap-2 rounded-lg bg-page px-3 py-2.5 text-[13px] text-muted"><span className="inline-flex gap-1.5 items-center"><Lock className="size-3.5" />Refunds and fee changes</span><span>Super Admin only</span></p>
          </Panel>
        </div>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Take a payment" sub="Fixed fee £2,000" footer={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => { setOpen(false); setDone(tab === 0 ? "Payment link sent by email and text." : "£700 recorded. Waiting for a second approval from Finance."); }}>{tab === 0 ? "Send link" : "Record £700"}</Button></>}>
        <div role="tablist" className="self-start inline-flex p-[3px] bg-[#EEF0F4] rounded-[10px] text-sm font-semibold">{["Send a payment link", "Record a payment"].map((t, i) => <button key={t} role="tab" aria-selected={tab === i} onClick={() => setTab(i)} className={cx("px-3.5 py-1.5 rounded-lg", tab === i && "bg-white shadow-card")}>{t}</button>)}</div>
        {tab === 0 ? (<>
          <Field label="What for"><Select options={["Instalment 2 · £700", "Final payment · £700"]} /></Field>
          <div className="grid sm:grid-cols-2 gap-3"><Field label="Amount"><Input defaultValue="£700.00" /></Field><Field label="Send by"><Select options={["Email and text", "Email only", "Text only"]} /></Field></div>
          <p className="text-[13px] text-muted">Handy if the client wants to pay while you&apos;re on the phone. Secure Stripe page; we never see card details.</p>
        </>) : (<>
          <p className="text-sm text-muted">For money paid outside Stripe, like a bank transfer or cheque.</p>
          <div className="grid sm:grid-cols-2 gap-3"><Field label="Amount received"><Input defaultValue="£700.00" /></Field><Field label="Date received"><Input defaultValue="12/12/2026" /></Field></div>
          <Field label="Method"><Select options={["Bank transfer", "Cheque", "Cash"]} /></Field>
          <Field label="Reference on the bank statement"><Input defaultValue="NORTHSIDE APP0142" /></Field>
          <p className="flex gap-2.5 p-3 rounded-[10px] bg-tint-2 text-[13px] text-muted"><Lock className="size-4 text-purple flex-none" />Recorded payments need a second person in Finance to confirm before the application moves on.</p>
        </>)}
      </Modal>
    </>
  );
}
