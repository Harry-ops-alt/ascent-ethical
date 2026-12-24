"use client";
import { useState } from "react";
import { Lock } from "lucide-react";
import { Button, Chip, PageHead, TickList, cx } from "@/components/ui";
import { Toggle } from "@/components/choice";
import { Guarantees } from "@/components/client-bits";
import { useRole, clientCan } from "@/lib/role";

const addons = [
  { t: "Bank account set-up", s: "We prepare everything for your charity account", p: 150, on: true },
  { t: "Gift Aid set-up and first claim", s: "Claim 25p on every £1 donated", p: 295, on: false },
  { t: "Full policy set", s: "Safeguarding, data, finance and more", p: 350, on: false },
];

export function PrototypeQuote() {
  const { role } = useRole();
  const [method, setMethod] = useState("Card");
  const [agree, setAgree] = useState(true);
  return (
    <>
      <PageHead title="Your fixed-price quote" sub="Quote Q-0142 · valid until 10 December" actions={<Chip>Prepared by Sarah Ahmed</Chip>} />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
        <div className="flex flex-col gap-5">
          <section className="bg-white border border-line rounded-card shadow-card p-6 flex flex-col gap-4">
            <div className="flex flex-wrap justify-between gap-3"><div><p className="text-[13px] text-muted">Charity registration</p><p className="text-lg font-semibold">CIO (Foundation) with the Charity Commission</p></div><p className="text-[28px] font-semibold tracking-[-0.02em] tabular">&pound;2,000</p></div>
            <TickList className="sm:grid sm:grid-cols-2" items={["Your own case manager", "Governing document written for you", "Every Commission question handled", "Free resubmission if refused", "Trustee checks done for you", "Fixed price, no surprises"]} />
          </section>
          <section className="bg-white border border-line rounded-card shadow-card px-6 pt-4 pb-2">
            <h2 className="text-base font-semibold mb-1">Add set-up services <span className="font-normal text-faint">(optional)</span></h2>
            {addons.map((a) => (
              <div key={a.t} className="flex items-center gap-3.5 py-3.5 border-t border-line">
                <Toggle initial={a.on} label={a.t} />
                <span className="flex-1"><span className="block font-semibold text-[15px]">{a.t}</span><span className="text-[13px] text-muted">{a.s}</span></span>
                <span className="font-semibold tabular">&pound;{a.p}</span>
              </div>
            ))}
          </section>
          <Guarantees />
        </div>
        <section className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-3.5 lg:sticky lg:top-6">
          <h2 className="text-base font-semibold">Your payment plan</h2>
          {[["Deposit today", "£750"], ["At compliance sign-off", "£700"], ["At submission", "£700"]].map(([a, b], i) => <div key={a} className="flex justify-between text-sm"><span className="text-muted">{a}</span><span className={cx("tabular", i === 0 && "font-semibold")}>{b}</span></div>)}
          <div className="flex justify-between pt-3 border-t border-line font-semibold"><span>Total, fixed</span><span className="tabular">&pound;2,150</span></div>
          {clientCan.pay(role) ? (
            <>
              <p className="mt-1 text-sm font-semibold">How would you like to pay?</p>
              {[["Card", "Visa, Mastercard, Amex"], ["Direct Debit", "Each instalment taken automatically"], ["Bank transfer", "Pay by invoice within 7 days"]].map(([l, n]) => (
                <button key={l} type="button" role="radio" aria-checked={method === l} onClick={() => setMethod(l)} className={cx("flex gap-3 items-center text-left px-3.5 py-3 rounded-[10px]", method === l ? "border-[1.5px] border-navy bg-tint-2" : "border border-line")}>
                  <span className={cx("size-[18px] rounded-full flex-none", method === l ? "border-[5px] border-navy" : "border-[1.5px] border-line-strong")} />
                  <span><span className="block font-semibold text-sm">{l}</span><span className="text-xs text-muted">{n}</span></span>
                </button>
              ))}
              <label className="flex gap-2.5 items-start text-sm"><input type="checkbox" checked={agree} onChange={() => setAgree(!agree)} className="size-[18px] mt-0.5 accent-[#1E1850]" /> I agree to the terms of service</label>
              <Button variant="primary" size="lg" disabled={!agree} href="/portal/payment-received"><Lock className="size-4" />Pay &pound;750 deposit</Button>
              <p className="text-xs text-faint text-center">Secure payment by Stripe · Your fee won&apos;t go up</p>
            </>
          ) : <p className="text-sm text-muted">Only the Owner can accept and pay the quote.</p>}
        </section>
      </div>
    </>
  );
}
