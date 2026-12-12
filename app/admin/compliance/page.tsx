"use client";
import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { Avatar, Bar, Button, Chip, PageHead, cx } from "@/components/ui";

type S = "pass" | "fix" | "open";
const init: [string, S, string][] = [
  ["Charitable objects are exclusively charitable and clearly worded", "pass", "Matches Commission example wording for relief of poverty"],
  ["Public benefit statement explains who benefits and how", "pass", ""],
  ["Constitution matches the regulator's model and intake answers", "pass", "Diff against model: 3 permitted edits"],
  ["All trustees eligible, ID verified and declarations signed", "pass", "4 of 4 verified"],
  ["AI-drafted text reviewed and edited by a person", "pass", "Edited by Sarah Ahmed, 23 Nov"],
  ["Financial projections support the income stated", "fix", "Year 1 income £18k, projections show £11k. Ask for grant letter."],
  ["No conflicts of interest outstanding", "open", ""],
];

export default function Compliance() {
  const [checks, setChecks] = useState(init);
  const [decision, setDecision] = useState("");
  const passed = checks.filter((c) => c[1] === "pass").length;
  const allPass = passed === checks.length;
  const set = (i: number, v: S) => setChecks(checks.map((c, j) => (j === i ? [c[0], v, c[2]] : c)));
  return (
    <>
      <PageHead title="Compliance review" sub="Second pair of eyes before anything reaches a regulator." actions={<><Chip>Avg. review time 6h</Chip><Chip tone="bad" dot>1 overdue</Chip></>} />
      <div className="grid grid-cols-1 [&>*]:min-w-0 xl:grid-cols-[300px_minmax(0,1fr)_280px] gap-5 items-start">
        <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
          <div className="px-4 py-3.5 flex justify-between"><h2 className="text-[15px] font-semibold">Queue <span className="text-faint font-medium">3</span></h2><span className="text-xs text-muted">Oldest first</span></div>
          {[["Northside Community Food Bank", "CIO · Charity Commission", "Sarah Ahmed", "#6D5BD0", "Due tomorrow", "warn", passed, true], ["Highland Hospice Friends", "SCIO · OSCR", "Tom Reid", "#2F6FDB", "Overdue 1 day", "bad", 2, false], ["Kinship Carers Network", "Company · Charity Commission", "Sarah Ahmed", "#6D5BD0", "Due in 3 days", "mute", 0, false]].map(([o, m, w, c, d, k, a, s]) => (
            <div key={o as string} className={cx("flex flex-col gap-2 px-4 py-3.5 border-t border-line", s && "bg-tint-2 shadow-[inset_3px_0_0_#1E1850]")}>
              <span className="flex justify-between gap-2"><span className="text-sm font-semibold">{o}</span><Avatar name={w as string} color={c as string} size={22} /></span>
              <span className="text-xs text-muted">{m}</span>
              <span className="flex items-center gap-2.5"><span className="flex-1"><Bar value={((a as number) / 7) * 100} h={4} /></span><span className="text-xs text-muted tabular">{a}/7</span><Chip tone={k as "warn"}>{d}</Chip></span>
            </div>
          ))}
        </section>
        <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
          <div className="px-5 py-4 flex flex-wrap justify-between items-center gap-4">
            <div className="flex gap-3.5 items-center">
              <svg width="56" height="56" viewBox="0 0 36 36" aria-label={`${passed} of 7 checks passed`}><circle cx="18" cy="18" r="15" fill="none" stroke="#EEF0F4" strokeWidth="4" /><circle cx="18" cy="18" r="15" fill="none" stroke="#1E7A4F" strokeWidth="4" strokeDasharray={`${(94.2 * passed) / 7} 94.2`} strokeLinecap="round" transform="rotate(-90 18 18)" /><text x="18" y="21.5" textAnchor="middle" fontSize="9" fontWeight="600" fill="#1B1D2A">{passed}/7</text></svg>
              <div><h2 className="text-lg font-semibold">Northside Community Food Bank</h2><p className="text-[13px] text-muted">Checklist: CIO Foundation, England and Wales · v2.1 · prepared by Sarah Ahmed</p></div>
            </div>
            <Button href="/admin/applications/app-0142">Open application</Button>
          </div>
          {checks.map(([t, s, n], i) => (
            <div key={t} className={cx("flex flex-wrap md:flex-nowrap gap-3.5 items-start px-5 py-3.5 border-t border-line", s === "fix" && "bg-[#FFF8F7]")}>
              {s === "pass" ? <span className="size-[22px] rounded-full bg-ok flex items-center justify-center flex-none"><Check className="size-3 text-white" strokeWidth={3} /></span> : s === "fix" ? <span className="size-[22px] rounded-full bg-bad text-white text-[13px] font-bold flex items-center justify-center flex-none">!</span> : <span className="size-[22px] rounded-full border-2 border-line-strong flex-none" />}
              <div className="flex-1 min-w-[200px]"><p className="text-sm font-medium">{t}</p>{n && <p className={cx("text-[13px] mt-1", s === "fix" ? "text-bad" : "text-muted")}>{n}</p>}</div>
              <Link href="/admin/applications/app-0142/documents" className="text-[13px] font-semibold text-navy pt-0.5">Evidence</Link>
              <span className="inline-flex p-0.5 bg-[#EEF0F4] rounded-lg">{([["Pass", "pass"], ["Needs fix", "fix"]] as const).map(([l, v]) => <button key={v} onClick={() => set(i, v)} aria-pressed={s === v} className={cx("px-2.5 py-1 text-xs font-semibold rounded-md", s === v ? "bg-white shadow-card text-ink" : "text-muted")}>{l}</button>)}</span>
            </div>
          ))}
        </section>
        <section className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-3.5 xl:sticky xl:top-6">
          <h2 className="text-[15px] font-semibold">Your decision</h2>
          <div className="flex flex-col gap-2 text-sm">{[["Passed", passed, "#1E7A4F"], ["Needs fix", checks.filter((c) => c[1] === "fix").length, "#B42318"], ["Not checked", checks.filter((c) => c[1] === "open").length, "#1B1D2A"]].map(([a, b, c]) => <div key={a as string} className="flex justify-between"><span className="text-muted">{a}</span><strong style={{ color: c as string }}>{b}</strong></div>)}</div>
          <label className="flex flex-col gap-1.5 text-sm font-semibold">Note to Sarah<textarea rows={4} defaultValue="Projections don't support £18k. Please get the Leeds Foundation grant letter before we submit." className="rounded-lg border border-line p-2.5 font-normal" /></label>
          {decision ? <p className="text-sm font-semibold text-ok">{decision}</p> : <>
            <Button variant="primary" onClick={() => setDecision("Returned to Sarah with your note.")}>Return with comments</Button>
            <Button disabled={!allPass} onClick={() => setDecision("✓ Approved and locked. Sarah can submit.")}>Approve and lock</Button>
            <p className="text-xs text-faint">Approve unlocks when every check passes. Your decision is recorded in the audit log.</p>
          </>}
        </section>
      </div>
    </>
  );
}
