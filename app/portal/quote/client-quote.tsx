"use client";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Lock } from "lucide-react";
import { Chip, PageHead, TickList, cx } from "@/components/ui";
import { Toggle } from "@/components/choice";
import { toast } from "@/components/toaster";
import { dueWords, pounds, scheduleAmounts, totals } from "@/lib/quote-math";
import type { Addon, Quote } from "@/lib/server/quotes";
import { acceptQuote, markQuoteOpened } from "@/lib/server/quote-actions";

const day = (d: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(d));

export function ClientQuote({ quote, addons, manager }: { quote: Quote; addons: Addon[]; manager: string | null }) {
  const router = useRouter();
  const [pending, run] = useTransition();
  const [picked, setPicked] = useState<string[]>([]);
  const [agree, setAgree] = useState(false);
  useEffect(() => { if (quote.status === "sent") markQuoteOpened(quote.id).catch(() => undefined); }, [quote.id, quote.status]);
  const lines = [...quote.lines, ...addons.filter((a) => picked.includes(a.id)).map((a) => ({ description: a.name, quantity: 1, unitPence: a.pence }))];
  const t = totals(lines, quote.discountPence);
  const plan = scheduleAmounts(t.total, quote.plan);
  const reg = quote.lines.filter((l) => l.registration);
  const other = quote.lines.filter((l) => !l.registration);
  const open = quote.status === "sent" || quote.status === "opened";
  const first = plan[0];
  return (
    <>
      <PageHead title="Your fixed-price quote" sub={`Quote ${quote.ref}${quote.expiresAt && open ? ` · valid until ${day(quote.expiresAt)}` : ""}`} actions={manager ? <Chip>Prepared by {manager}</Chip> : undefined} />
      {quote.status === "accepted" && <p role="status" className="rounded-card bg-ok-bg text-ok px-4 py-3 text-sm font-semibold flex gap-2 items-center"><Check className="size-4" />You accepted this quote on {day(quote.acceptedAt!)}. Your registration fee is fixed. <Link href="/portal/payments" className="underline ml-1">See your payments</Link></p>}
      {quote.status === "expired" && <p className="rounded-card bg-warn-bg text-[#6B4A00] px-4 py-3 text-sm">This quote has expired. Message your case manager and they&apos;ll send a fresh one.</p>}
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
        <div className="flex flex-col gap-5">
          <section className="bg-white border border-line rounded-card shadow-card p-6 flex flex-col gap-4">
            {quote.note && <p className="text-[15px] whitespace-pre-line">{quote.note}</p>}
            {reg.map((l) => <div key={l.id} className="flex flex-wrap justify-between gap-3"><div><p className="text-[13px] text-muted">Charity registration</p><p className="text-lg font-semibold">{l.description}</p></div><p className="text-[28px] font-semibold tracking-[-0.02em] tabular">{pounds(l.unitPence * l.quantity)}</p></div>)}
            <TickList className="sm:grid sm:grid-cols-2" items={["Your own case manager", "Governing document written for you", "Every regulator question handled", "Free resubmission if refused", "Trustee checks done for you", "Fixed price, no surprises"]} />
            {other.length > 0 && <div className="border-t border-line pt-3 flex flex-col gap-2">{other.map((l) => <div key={l.id} className="flex justify-between text-[15px]"><span>{l.description}{l.quantity > 1 ? ` × ${l.quantity}` : ""}</span><span className="tabular">{pounds(l.unitPence * l.quantity)}</span></div>)}</div>}
          </section>
          {open && addons.length > 0 && (
            <section className="bg-white border border-line rounded-card shadow-card px-6 pt-4 pb-2">
              <h2 className="text-base font-semibold mb-1">Add set-up services <span className="font-normal text-faint">(optional)</span></h2>
              {addons.map((a) => (
                <div key={a.id} className="flex items-center gap-3.5 py-3.5 border-t border-line">
                  <Toggle initial={false} label={a.name} onChange={(on: boolean) => setPicked((p) => (on ? [...p, a.id] : p.filter((x) => x !== a.id)))} />
                  <span className="flex-1"><span className="block font-semibold text-[15px]">{a.name}</span>{a.note && <span className="text-[13px] text-muted">{a.note}</span>}</span>
                  <span className="font-semibold tabular">{pounds(a.pence)}</span>
                </div>
              ))}
            </section>
          )}
        </div>
        <section className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-3.5 lg:sticky lg:top-6">
          <h2 className="text-base font-semibold">Your payment plan</h2>
          {plan.map((p, i) => <div key={i} className="flex justify-between gap-3 text-sm"><span className="text-muted">{p.due === "on_accept" ? "Deposit" : p.due === "monthly" ? p.label : dueWords[p.due]}</span><span className={cx("tabular whitespace-nowrap", i === 0 && "font-semibold")}>{pounds(p.amountPence)}</span></div>)}
          {t.discount > 0 && <div className="flex justify-between text-sm"><span className="text-muted">Includes a discount of</span><span className="tabular">{pounds(t.discount)}</span></div>}
          <div className="flex justify-between pt-3 border-t border-line font-semibold"><span>Total, fixed</span><span className="tabular">{pounds(t.total)}</span></div>
          {open && <>
            <label className="flex gap-2.5 items-start text-sm"><input type="checkbox" checked={agree} onChange={() => setAgree(!agree)} className="size-[18px] mt-0.5 accent-[#1E1850]" /> I agree to the terms of service</label>
            <button disabled={!agree || pending} onClick={() => run(async () => { const r = await acceptQuote(quote.id, picked, agree); toast(r.message, r.ok ? "ok" : "info"); if (r.ok) router.push("/portal/payments"); })} className="h-12 rounded-[10px] bg-navy text-white font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"><Lock className="size-4" />{pending ? "Accepting…" : first?.due === "on_accept" ? `Accept and pay ${pounds(first.amountPence)} deposit` : "Accept the quote"}</button>
            <p className="text-xs text-faint text-center">Your registration fee won&apos;t go up, however long it takes.</p>
          </>}
        </section>
      </div>
    </>
  );
}
