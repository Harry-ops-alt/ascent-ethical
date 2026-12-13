"use client";
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Button, Chip, Panel, cx, toast } from "@/components/ui";

const clauses: [string, string][] = [["1. Name", "#1E7A4F"], ["2. Principal office", "#1E7A4F"], ["3. Objects", "#C9A227"], ["4. Powers", "#D4D7E0"], ["5. Application of income", "#D4D7E0"], ["6. Benefits to trustees", "#D4D7E0"], ["7. Conflicts of interest", "#D4D7E0"], ["8. Liability of members", "#D4D7E0"], ["9. Membership", "#D4D7E0"], ["10. Trustees", "#C9A227"], ["11. Meetings", "#1E7A4F"]];

export default function Drafting() {
  const [accepted, setAccepted] = useState<"" | "both" | "first" | "no">("");
  const [sent, setSent] = useState(false);
  const [clause, setClause] = useState(2);
  const area = accepted === "both" ? "the City of Leeds" : "Leeds and surrounding areas";
  const strike = accepted === "" || accepted === "no";
  return (
    <>
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div role="tablist" className="inline-flex p-[3px] bg-[#EEF0F4] rounded-[10px] text-sm font-semibold">{["Constitution", "Application form", "Cover letter"].map((t, i) => <span key={t} role="tab" aria-selected={i === 0} className={cx("px-3.5 py-1.5 rounded-lg", i === 0 ? "bg-white shadow-card" : "text-muted")}>{t}</span>)}</div>
        <div className="flex flex-wrap items-center gap-2"><span className="text-[13px] text-muted">2 of 11 clauses need review</span><Button>Preview as client</Button><Button variant="primary" onClick={() => setSent(true)}>{sent ? "Sent to Amina ✓" : "Send to Amina to approve"}</Button></div>
      </div>
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[220px_minmax(0,1fr)_300px] gap-5 items-start">
        <nav aria-label="Clauses" className="hidden lg:flex flex-col gap-0.5 bg-white border border-line rounded-card shadow-card p-2 sticky top-6">
          <p className="mx-2.5 my-1.5 text-xs font-semibold uppercase tracking-[.08em] text-faint">Constitution</p>
          {clauses.map(([t, c], i) => <button key={t} type="button" onClick={() => { setClause(i); if (i !== 2) toast(`Prototype: clause “${t}” opens here. Clause 3 is the demo.`, "info"); }} className={cx("flex gap-2 items-center px-2.5 py-1.5 rounded-lg text-sm text-left", i === clause ? "bg-tint text-navy font-semibold" : "hover:bg-soft")}><span className="size-2 rounded-full flex-none" style={{ background: i === 2 && accepted ? "#1E7A4F" : c }} />{t}</button>)}
        </nav>
        <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
          <div className="px-3.5 py-2.5 border-b border-line bg-[#FAFAFC] flex gap-1.5 items-center">{["B", "I", "Clause", "Note"].map((t) => <span key={t} className="px-2 py-1 rounded-md border border-line bg-white text-[13px] font-semibold text-muted">{t}</span>)}<span className="ml-auto text-xs text-faint">Saved 10:41 · v3</span></div>
          <div className="p-6 sm:p-7 flex flex-col gap-3.5">
            <h2 className="text-lg font-semibold">3. Objects</h2>
            <p className="font-serif text-base leading-7">The objects of the CIO are, for the public benefit, the prevention or relief of poverty in <mark className="bg-[#FFF1C7] px-0.5">{area}</mark>, in particular by providing food and essential goods to people in need{strike && <span className="bg-bad-bg line-through text-bad">, and such other charitable purposes as the trustees decide</span>}.</p>
            {accepted ? <p className="text-sm font-semibold text-ok">{accepted === "no" ? "Suggestion dismissed." : "✓ Suggestion applied. Logged as edited by Sarah with Assist."}</p> : (
              <div className="rounded-xl border border-lilac overflow-hidden">
                <div className="px-3.5 py-2.5 bg-tint-2 flex gap-2 items-center"><Sparkles className="size-4 text-purple" /><span className="text-[13px] font-semibold text-purple">AI suggestion</span><span className="ml-auto text-xs text-muted">from intake answers + Commission guidance</span></div>
                <div className="p-3.5 flex flex-col gap-2.5 text-sm"><p>Remove &ldquo;and such other charitable purposes as the trustees decide&rdquo;. The Commission usually rejects open-ended objects for new CIOs.</p><p>Consider naming the area more precisely: &ldquo;the City of Leeds&rdquo;. Amina said parcels go to LS6, LS7 and LS17.</p>
                  <div className="flex flex-wrap gap-2"><Button size="sm" variant="primary" onClick={() => setAccepted("both")}>Accept both</Button><Button size="sm" onClick={() => setAccepted("first")}>Accept first only</Button><Button size="sm" onClick={() => setAccepted("no")}>Dismiss</Button></div></div>
              </div>
            )}
            <p className="text-[13px] text-muted">Source: intake answers &ldquo;What will your charity do?&rdquo; and &ldquo;Where will you work?&rdquo;</p>
          </div>
        </section>
        <div className="flex flex-col gap-5">
          <Panel title="From the client">{[["What will your charity do?", "We collect surplus food from supermarkets and give food parcels to families in north Leeds…"], ["Where will you work?", "Our local area: Leeds"], ["Who benefits?", "Families on low incomes, older people"]].map(([a, b]) => <div key={a}><p className="text-xs text-faint">{a}</p><p className="text-sm">{b}</p></div>)}</Panel>
          <Panel title="Versions">{[["v3", "Sarah · today", "Editing", "info"], ["v2", "Amina · 25 Nov", "Approved", "ok"], ["v1", "AI draft · 23 Nov", "Draft", "mute"]].map(([v, w, s, k]) => <div key={v} className="flex items-center gap-2.5 text-sm"><span className="w-7 font-semibold">{v}</span><span className="flex-1 text-muted">{w}</span><Chip tone={k as "ok"}>{s}</Chip></div>)}<button type="button" onClick={() => toast("Prototype: side-by-side comparison of v2 and v3 opens here.", "info")} className="text-left text-[13px] font-semibold text-navy">Compare v2 and v3</button></Panel>
        </div>
      </div>
    </>
  );
}
