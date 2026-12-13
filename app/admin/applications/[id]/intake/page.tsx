"use client";
import { useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { toast } from "@/components/toaster";
import { Button, Chip, cx } from "@/components/ui";

const secs: [string, boolean][] = [["About the charity", true], ["Purposes", true], ["Public benefit", false], ["Activities", true], ["Money", false], ["Trustees", true], ["Governance", true], ["Declarations", true]];
function Dot({ ok }: { ok: boolean }) {
  return ok ? <span className="size-[18px] rounded-full bg-ok flex items-center justify-center flex-none"><Check className="size-2.5 text-white" strokeWidth={3.2} /></span> : <span className="size-[18px] rounded-full bg-gold text-white text-[11px] font-bold flex items-center justify-center flex-none">!</span>;
}
function QA({ q, a, meta, flag, ai, edited }: { q: string; a: string; meta: string; flag?: string; ai?: string; edited?: boolean }) {
  const [used, setUsed] = useState(false);
  return (
    <div className="px-5 py-4 border-t border-line flex flex-col gap-2.5">
      <div className="flex justify-between gap-3"><p className="text-[13px] font-semibold text-muted">{q}</p><span className="flex items-center gap-2">{(edited || used) && <Chip tone="info">Edited by staff</Chip>}<button className="text-[13px] font-semibold text-navy">Edit</button></span></div>
      <p className="text-[15px] leading-6">{used && ai ? ai : a}</p>
      <p className="text-xs text-faint">{meta}</p>
      {flag && !used && <p className="flex gap-2.5 p-3 rounded-[10px] bg-[#FFF8E6] border border-warn-line text-[13px] text-[#6B4A00]"><Dot ok={false} />{flag}</p>}
      {ai && !used && (
        <div className="rounded-[10px] bg-tint-2 border border-lilac p-3 flex flex-col gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple"><Sparkles className="size-3.5" />Suggested wording for the Commission</span>
          <p className="text-sm">{ai}</p>
          <div className="flex gap-2"><Button size="sm" onClick={() => setUsed(true)}>Use this</Button><Button size="sm">Edit</Button></div>
        </div>
      )}
    </div>
  );
}
export default function Intake() {
  const [cur, setCur] = useState(2);
  const jump = (i: number, t: string) => {
    setCur(i);
    const el = document.getElementById(`sec-${i}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    else toast(`Prototype: the ${t} answers show here in the real app. Public benefit and Money are filled in for the demo.`, "info");
  };
  return (
    <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[240px_minmax(0,1fr)] gap-5 items-start">
      <nav aria-label="Sections" className="hidden lg:flex flex-col gap-0.5 bg-white border border-line rounded-card shadow-card p-2 sticky top-6">
        {secs.map(([t, ok], i) => <button key={t} type="button" onClick={() => jump(i, t)} className={cx("flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-left", i === cur ? "bg-tint text-navy font-semibold" : "font-medium hover:bg-soft")}><Dot ok={ok} />{t}</button>)}
        <p className="mx-2.5 mt-2 pt-2.5 border-t border-line text-xs text-muted">Submitted by Amina Khan<br />4 Nov · 38 answers</p>
      </nav>
      <div className="flex flex-col gap-5">
        <section id="sec-2" className="scroll-mt-6 bg-white border border-line rounded-card shadow-card overflow-hidden">
          <div className="px-5 py-4 flex flex-wrap justify-between items-center gap-3"><div><h2 className="text-lg font-semibold">Public benefit</h2><p className="text-sm text-muted">Section 3 of 8 · 4 questions · 1 needs attention</p></div><div className="flex gap-2"><Button size="sm">Ask client to update</Button><Button size="sm">Compare with model</Button></div></div>
          <QA q="Who will benefit from your charity?" a="Families and individuals in Northside and the wider north Leeds area who are struggling to afford food, including people referred by GPs, schools and housing officers." meta="Answered by Amina Khan · 4 Nov" edited />
          <QA q="How will they benefit?" a="We give out emergency food parcels three days a week and run a weekly community meal. We also signpost people to debt advice and benefits help." meta="Answered by Amina Khan · 4 Nov" />
          <QA q="Is anyone excluded from benefiting, or charged?" a="No. Anyone in need can use the food bank. We ask for a referral voucher but nobody is turned away on their first visit." meta="Answered by Amina Khan · 4 Nov" />
          <QA q="When is the service open to the public?" a="Not answered yet" meta="Asked of client on 20 Nov · reminder sent 24 Nov" flag="The Commission often asks how often the public can access services. Answer due Friday before we can submit." />
        </section>
        <section id="sec-4" className="scroll-mt-6 bg-white border border-line rounded-card shadow-card overflow-hidden">
          <div className="px-5 py-4"><h2 className="text-lg font-semibold">Money</h2><p className="text-sm text-muted">Section 5 of 8 · 1 flagged by compliance</p></div>
          <QA q="Expected income in the first 12 months" a="£18,000 (grants £12,000, donations £4,500, fundraising £1,500)" meta="Answered by Amina Khan · 4 Nov" flag="Compliance: projections show £11,000. Ask for the Leeds Foundation grant letter or reduce the figure." ai="We expect an income of about £11,000 in our first year, mainly from a Leeds Foundation grant (£6,000, confirmed in writing), donations and community fundraising." />
        </section>
      </div>
    </div>
  );
}
