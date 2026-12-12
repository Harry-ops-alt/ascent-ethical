"use client";
import Link from "next/link";
import { useState } from "react";
import { Button, PageHead, SegmentBar, Alert } from "@/components/ui";
import { CaseManagerCard } from "@/components/client-bits";

const sections: [string, [string, string][], string?][] = [
  ["Your charity", [["Name", "Northside Community Food Bank"], ["Address", "14 Carr Lane, Leeds LS7 3BJ"], ["Structure we recommend", "CIO (Foundation)"]]],
  ["Purpose", [["What you’ll do", "We collect surplus food from supermarkets and give free food parcels to families and older people in north Leeds."], ["Who benefits", "Families on low incomes, older people"], ["Where", "Our local area"]]],
  ["Money", [["First-year income", "£5,000 to £25,000"], ["Where it comes from", "Leeds Foundation grant, donations"]], "Tip from Sarah: add the grant letter to Documents if you have it. It helps."],
  ["Trustees", [["Trustees", "5 invited · 4 finished, 1 in progress"], ["Chair", "Amina Khan"]]],
];

export default function Review() {
  const [a, setA] = useState(true), [b, setB] = useState(false), [sent, setSent] = useState(false);
  return (
    <>
      <PageHead title="Check your answers" sub="Part 5 of 5 · nearly there!" />
      <SegmentBar steps={["Your charity", "Purpose", "Money", "Trustees", "Review"]} current={4} />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_300px] gap-5 items-start">
        <div className="flex flex-col gap-4">
          {sections.map(([t, rows, tip]) => (
            <section key={t} className="bg-white border border-line rounded-card shadow-card overflow-hidden">
              <div className="flex justify-between items-center px-5 py-3.5"><h2 className="text-[17px] font-semibold">{t}</h2><Link href="/portal/application" className="text-sm font-semibold text-navy">Change</Link></div>
              {rows.map(([k, v]) => <div key={k} className="flex flex-col sm:flex-row gap-1 sm:gap-4 px-5 py-3 border-t border-line"><span className="sm:w-56 flex-none text-sm text-muted">{k}</span><span className="text-[15px]">{v}</span></div>)}
              {tip && <p className="mx-5 mb-4 rounded-[10px] bg-warn-bg px-3 py-2.5 text-sm text-warn">{tip}</p>}
            </section>
          ))}
          {sent ? (
            <Alert tone="ok" title="Sent to Sarah. Thank you!" action={<Button href="/portal">Back to My desk</Button>}>She&apos;ll read everything within 2 working days and turn it into your official application.</Alert>
          ) : (
            <section className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-3.5">
              <h2 className="text-[17px] font-semibold">Before you send</h2>
              <label className="flex gap-3 items-start text-[15px]"><input type="checkbox" checked={a} onChange={() => setA(!a)} className="size-5 mt-0.5 accent-[#1E1850]" /> As far as I know, these answers are true and complete.</label>
              <label className="flex gap-3 items-start text-[15px]"><input type="checkbox" checked={b} onChange={() => setB(!b)} className="size-5 mt-0.5 accent-[#1E1850]" /> The other trustees have seen these answers, or I&apos;ll share them.</label>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"><span className="text-[13px] text-muted">You can still change things after sending.</span><Button variant="primary" disabled={!a || !b} onClick={() => setSent(true)}>Send to Sarah →</Button></div>
            </section>
          )}
        </div>
        <div className="hidden lg:flex flex-col gap-4 sticky top-6"><CaseManagerCard /></div>
      </div>
    </>
  );
}
