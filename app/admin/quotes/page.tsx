"use client";
import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button, Field, Input, PageHead, Panel, Select } from "@/components/ui";

const catalogue = [["CIO registration (Charity Commission)", 2000], ["Safeguarding policy", 150], ["Bank account set-up", 150], ["Gift Aid set-up and first claim", 295], ["Full policy set", 350]] as const;

export default function Quotes() {
  const [lines, setLines] = useState<[string, number][]>([["CIO registration (Charity Commission)", 2000], ["Safeguarding policy", 150]]);
  const total = lines.reduce((s, [, p]) => s + p, 0);
  return (
    <>
      <PageHead title="Quote builder" sub="Q-0163 · Kirkstall Youth Trust · draft" actions={<><Button>Preview as client</Button><Button variant="primary" href="/admin/applications/app-0163/send-quote">Send quote</Button></>} />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
        <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
          <h2 className="px-5 py-4 text-[15px] font-semibold border-b border-line">Line items</h2>
          {lines.map(([n, p], i) => (
            <div key={i} className="flex items-center gap-3 px-5 py-3 border-b border-line"><span className="flex-1 text-sm">{n}</span><Input className="!w-28 !h-9 text-right" value={p} onChange={(e) => setLines(lines.map((l, j) => (j === i ? [l[0], Number(e.target.value) || 0] : l)))} aria-label={`Price for ${n}`} /><button aria-label={`Remove ${n}`} onClick={() => setLines(lines.filter((_, j) => j !== i))}><Trash2 className="size-4 text-faint" /></button></div>
          ))}
          <div className="p-5 flex flex-wrap gap-2">{catalogue.filter(([n]) => !lines.some(([l]) => l === n)).map(([n, p]) => <button key={n} onClick={() => setLines([...lines, [n, p]])} className="px-3 py-1.5 rounded-full border border-dashed border-line-strong text-[13px]">+ {n}</button>)}</div>
        </section>
        <Panel title="Terms">
          <div className="flex justify-between text-lg font-semibold"><span>Total, fixed</span><span className="tabular">&pound;{total.toLocaleString("en-GB")}</span></div>
          <Field label="Payment plan"><Select options={["Deposit then 2 milestones", "Pay in full", "Monthly over 6 months"]} /></Field>
          <Field label="Deposit"><Input defaultValue={`£${Math.round(total * 0.3)}`} /></Field>
          <Field label="Valid for"><Select options={["14 days", "30 days", "7 days"]} /></Field>
          <Field label="Discount"><Input placeholder="£0" /></Field>
        </Panel>
      </div>
    </>
  );
}
