"use client";
import { useState } from "react";
import { Check, Phone, Sparkles } from "lucide-react";
import { Button, Field, Input, KeyValue, Panel, Textarea, cx } from "@/components/ui";

export default function Fill() {
  const [sent, setSent] = useState(false);
  return (
    <>
      <section className="rounded-card px-5 py-4 bg-coral-bg border border-[#F8CDBF] flex flex-wrap gap-4 items-center">
        <Phone className="size-5 text-coral-ink" />
        <div className="flex-1 min-w-[260px]"><p className="font-semibold">You&apos;re filling this in for Hannah Price</p><p className="text-sm text-muted">Every answer is marked &ldquo;entered by Sarah&rdquo;. Hannah will be asked to check and confirm them.</p></div>
        <Button>Stop and save</Button>
      </section>
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[220px_minmax(0,1fr)_280px] gap-5 items-start">
        <nav aria-label="Sections" className="hidden lg:flex flex-col gap-0.5 bg-white border border-line rounded-card shadow-card p-2">
          {["About the charity", "Purpose", "Public benefit", "Activities", "Money", "Trustees", "Governance", "Declarations"].map((t, i) => <span key={t} className={cx("flex gap-2.5 items-center px-2.5 py-2 rounded-lg text-sm", i === 1 && "bg-tint font-semibold text-navy")}>{i < 1 ? <span className="size-[18px] rounded-full bg-ok flex items-center justify-center"><Check className="size-2.5 text-white" strokeWidth={3} /></span> : <span className="size-[18px] rounded-full border-2 border-line-strong" />}{t}</span>)}
        </nav>
        <section className="bg-white border border-line rounded-card shadow-card p-5 sm:p-6 flex flex-col gap-5">
          <div className="flex justify-between items-center"><h2 className="text-lg font-semibold">Purpose</h2><span className="text-[13px] text-muted">Section 2 of 8</span></div>
          <Field label={<span className="flex justify-between gap-3"><span>What will the charity do?</span><span className="text-xs font-normal text-faint">From consultation notes</span></span>}><Textarea rows={3} defaultValue="Weekly youth club and holiday activities for young people aged 11 to 18 in Kirkstall." /></Field>
          <Field label={<span className="flex justify-between gap-3"><span>Who will benefit?</span><span className="text-xs font-normal text-faint">Entered by Sarah · just now</span></span>}><Input defaultValue="Young people aged 11 to 18, families on low incomes" /></Field>
          <Field label={<span className="flex justify-between gap-3"><span>Where will it work?</span><span className="text-xs font-normal text-faint">Entered by Sarah · just now</span></span>}><Input defaultValue="Kirkstall and nearby areas of north-west Leeds" /></Field>
          <p className="flex gap-2.5 p-3 rounded-[10px] bg-tint-2 text-sm"><Sparkles className="size-4 text-purple flex-none mt-0.5" /><span><strong>Question to ask Hannah:</strong> will any activities happen outside Leeds, like residential trips? It changes the area of benefit.</span></p>
          <div className="flex flex-wrap justify-between gap-2 pt-4 border-t border-line"><Button>Back</Button><div className="flex gap-2"><Button>Skip, ask client</Button><Button variant="primary">Next section</Button></div></div>
        </section>
        <Panel title="Hannah confirms">
          <p className="text-sm text-muted">When you finish, Hannah gets a text: &ldquo;Sarah has filled in your form. Please check and confirm.&rdquo;</p>
          <KeyValue rows={[["Answers by Sarah", "3"], ["Answers by Hannah", "0"], ["Waiting to confirm", "3"]]} />
          <Button variant="primary" onClick={() => setSent(true)}>{sent ? "Sent to Hannah ✓" : "Send to Hannah to check"}</Button>
        </Panel>
      </div>
    </>
  );
}
