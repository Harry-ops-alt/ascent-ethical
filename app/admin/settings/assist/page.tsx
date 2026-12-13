"use client";
import { useState } from "react";
import { Crumbs, PageHead, Panel, StatStrip, TickList, Chip, cx } from "@/components/ui";

const LV = ["Off", "Suggest", "Automatic"] as const;
const jobs: [string, string, (typeof LV)[number], boolean, string][] = [["Enquiries", "Summarise and draft first reply", "Suggest", false, "412"], ["Consultations", "Call notes to summary and draft quote", "Suggest", false, "96"], ["Intake", "Spot gaps, draft follow-up questions", "Suggest", false, "238"], ["Documents", "Check type, expiry, name match, readability", "Automatic", false, "1,104"], ["Chasers", "Remind clients and trustees after 3 days", "Automatic", false, "530"], ["Drafting", "Objects, public benefit, constitution edits", "Suggest", false, "74"], ["Compliance pre-check", "Link evidence to each checklist item", "Suggest", false, "61"], ["Regulator replies", "Draft from the record, client approves", "Suggest", true, "18"], ["Finance", "Match bank transfers to invoices", "Suggest", false, "143"], ["Forecasting", "Finish dates and risk scores (internal)", "Automatic", false, "—"]];

export default function AssistSettings() {
  const [lv, setLv] = useState(jobs.map((j) => j[2]));
  return (
    <>
      <Crumbs items={[{ label: "Settings", href: "/admin/settings" }, { label: "Assist (AI)" }]} />
      <PageHead title="Assist (AI)" sub="Choose what Assist prepares for your team and what it can do on its own." />
      <StatStrip items={[{ label: "Hours saved this month", value: "46 h", tone: "#1E7A4F" }, { label: "Drafts approved unedited", value: "71%" }, { label: "Avg. enquiry to quote", value: "1.4 days" }, { label: "Cost this month", value: "£38", sub: "of £150 cap" }]} />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
        <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
          <div className="px-5 py-4"><h2 className="text-[17px] font-semibold">What Assist can do</h2><p className="text-[13px] text-muted">Suggest = prepares, a person approves. Automatic = does it, anyone can undo. Anything to a regulator always needs a person.</p></div>
          <div className="overflow-x-auto"><table className="matrix w-full text-sm"><thead className="bg-[#FAFAFC]"><tr><th scope="col" className="text-left px-5 py-2.5 text-xs text-muted">Job</th><th scope="col" className="text-left px-5 py-2.5 text-xs text-muted">Level</th><th scope="col" className="text-right px-5 py-2.5 text-xs text-muted">Uses this month</th></tr></thead><tbody>
            {jobs.map(([a, b, , lock, n], i) => (
              <tr key={a}><td className="px-5 py-3 border-t border-line"><span className="block font-semibold">{a}</span><span className="text-xs text-faint">{b}</span></td>
                <td className="px-5 py-3 border-t border-line"><span role="radiogroup" aria-label={`${a} level`} className="inline-flex p-[3px] bg-[#EEF0F4] rounded-lg">{LV.map((l) => { const dis = lock && l === "Automatic"; return <button key={l} role="radio" aria-checked={lv[i] === l} disabled={dis} onClick={() => setLv(lv.map((x, j) => (j === i ? l : x)))} className={cx("px-2.5 py-1 rounded-md text-xs font-semibold", lv[i] === l ? "bg-white shadow-card" : dis ? "text-line-strong" : "text-muted")}>{l}</button>; })}</span>{lock && <span className="block text-[11px] text-faint mt-1">Always needs a person</span>}</td>
                <td className="px-5 py-3 border-t border-line text-right text-muted tabular">{n}</td></tr>
            ))}
          </tbody></table></div>
        </section>
        <div className="flex flex-col gap-5">
          <Panel title="Guardrails"><TickList className="text-sm" items={["Sources and confidence shown on every draft", "Never promises approval or gives clients legal advice", "ID documents checked by the ID provider, never sent to the AI model", "UK and EU processing; client data never used for training", "Every AI action logged with who approved it"]} /></Panel>
          <Panel title="Recent Assist activity" action="Full log">{[["09:14", "Reply to Commission drafted · Northside", "Approved by Sarah", "ok"], ["08:02", "3 chasers sent", "Automatic", "info"], ["07:40", "Passport checked · Grace Ali", "Passed", "ok"], ["Fri", "Objects drafted · Kirkstall", "Edited by Sarah", "mute"]].map(([w, t, s, k]) => <div key={w + t} className="flex items-center gap-2.5 text-[13px]"><span className="w-11 text-faint tabular">{w}</span><span className="flex-1">{t}</span><Chip tone={k as "ok"}>{s}</Chip></div>)}</Panel>
        </div>
      </div>
    </>
  );
}
