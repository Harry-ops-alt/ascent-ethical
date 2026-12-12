"use client";
import { useState } from "react";
import { Check, Search } from "lucide-react";
import { Button, Crumbs, Field, Input, KeyValue, PageHead, Select, Textarea, cx } from "@/components/ui";
import { ChoiceTiles } from "@/components/choice";

const W = ["Client", "Charity", "Package and quote", "Team"];

export default function NewApplication() {
  const [s, setS] = useState(0);
  return (
    <>
      <Crumbs items={[{ label: "Applications", href: "/admin/applications" }, { label: "New application" }]} />
      <PageHead title="New application" sub="Set up the client, the charity and the quote. Takes about 3 minutes." />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[220px_minmax(0,1fr)_280px] gap-5 items-start">
        <nav aria-label="Steps" className="hidden lg:flex flex-col gap-1 bg-white border border-line rounded-card shadow-card p-2">
          {W.map((t, i) => <button key={t} onClick={() => setS(i)} aria-current={s === i ? "step" : undefined} className={cx("flex gap-3 items-center px-3 py-2.5 rounded-[10px] text-left", s === i && "bg-tint")}><span className={cx("size-[26px] rounded-full flex items-center justify-center text-[13px] font-semibold flex-none", s > i ? "bg-ok text-white" : s === i ? "bg-navy text-white" : "bg-soft text-muted")}>{s > i ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}</span><span className="text-sm font-semibold">{t}</span></button>)}
        </nav>
        <section className="bg-white border border-line rounded-card shadow-card p-5 sm:p-6 flex flex-col gap-5">
          <p className="lg:hidden text-[13px] text-muted">Step {s + 1} of 4 · {W[s]}</p>
          {s === 0 && <>
            <h2 className="text-xl font-semibold">Who is the client?</h2>
            <p className="flex gap-2.5 items-center px-3.5 py-3 rounded-[10px] bg-ok-bg text-sm text-[#1E5E3F]"><Check className="size-4 text-ok" strokeWidth={2.6} />Filled in from enquiry: Kirkstall Youth Trust (24 Nov)</p>
            <div className="grid sm:grid-cols-2 gap-3.5"><Field label="First name"><Input defaultValue="Hannah" /></Field><Field label="Last name"><Input defaultValue="Price" /></Field><Field label="Email" help="We'll send the portal invite here"><Input type="email" defaultValue="hannah@kirkstallyouth.org" /></Field><Field label="Mobile" help="For text reminders"><Input type="tel" defaultValue="07700 900 552" /></Field></div>
            <Field label="Their role"><Select options={["Chair (will be a trustee)", "Trustee", "Not a trustee"]} /></Field>
            <Field label="How did they find us?" help="Commission of 15% will be tracked for this partner"><Select options={["Partner referral: CVS West Yorkshire", "Website", "Phone", "Word of mouth"]} /></Field>
            <p className="flex gap-2.5 items-center px-3.5 py-3 rounded-[10px] bg-warn-bg text-sm text-[#6B4A00]"><Search className="size-4" />No existing client with this email or charity name.</p>
          </>}
          {s === 1 && <>
            <h2 className="text-xl font-semibold">About the charity</h2>
            <Field label="Proposed charity name" help="Name check: no registered charity with this name ✓"><Input defaultValue="Kirkstall Youth Trust" /></Field>
            <div><p className="text-sm font-semibold mb-2">Where will it be registered?</p><ChoiceTiles cols={3} initial={["Charity Commission"]} options={[{ label: "Charity Commission", sub: "England and Wales" }, { label: "OSCR", sub: "Scotland" }, { label: "CCNI", sub: "Northern Ireland" }]} /></div>
            <div><p className="text-sm font-semibold mb-2">Structure</p><ChoiceTiles initial={["CIO (Foundation)"]} options={[{ label: "CIO (Foundation)", sub: "Trustees are the only members. Recommended" }, { label: "CIO (Association)", sub: "Wider voting membership" }, { label: "Charitable company", sub: "Limited by guarantee" }, { label: "Trust", sub: "Unincorporated, run by trustees" }]} /></div>
            <div className="grid sm:grid-cols-2 gap-3.5"><Field label="Expected yearly income"><Select options={["£5,000 to £25,000", "Under £5,000", "£25,000 to £100,000", "Over £100,000"]} /></Field><Field label="Main purpose"><Select options={["Advancement of education (young people)", "Relief of poverty", "Advancement of religion", "Other"]} /></Field></div>
          </>}
          {s === 2 && <>
            <h2 className="text-xl font-semibold">Package and quote</h2>
            <div><p className="text-sm font-semibold mb-2">Package</p><ChoiceTiles initial={["Registration only"]} options={[{ label: "Registration only", sub: "£2,000 · everything to get registered" }, { label: "Registration + Silver", sub: "£2,650 · adds policies and Gift Aid" }]} /></div>
            <div className="grid sm:grid-cols-2 gap-3.5"><Field label="Payment plan"><Select options={["3 instalments: £600, £775, £775", "Pay in full"]} /></Field><Field label="Discount" help="Partner referrals have no discount by default"><Input placeholder="£0" /></Field></div>
            <div className="rounded-xl border border-line p-4 flex flex-col gap-2 text-sm">{[["CIO registration, Charity Commission", "£2,000"], ["Safeguarding policy (youth work)", "£150"]].map(([a, b]) => <div key={a} className="flex justify-between"><span className="text-muted">{a}</span><span className="tabular">{b}</span></div>)}<div className="flex justify-between pt-2 border-t border-line font-semibold"><span>Total, fixed</span><span className="tabular">&pound;2,150</span></div></div>
          </>}
          {s === 3 && <>
            <h2 className="text-xl font-semibold">Who&apos;s looking after them?</h2>
            <div className="grid sm:grid-cols-2 gap-3.5"><Field label="Case manager" help="Tom Reid has 13 active"><Select options={["Sarah Ahmed (11 active)", "Tom Reid (13 active)"]} /></Field><Field label="Compliance reviewer"><Select options={["James Lee"]} /></Field></div>
            <div><p className="text-sm font-semibold mb-2">Priority</p><ChoiceTiles initial={["Deadline"]} options={[{ label: "Normal", sub: "Standard service levels" }, { label: "Deadline", sub: "Funder needs a number by April" }]} /></div>
            <Field label="Internal note"><Textarea rows={3} defaultValue="Youth work: check safeguarding policy and DBS wording early." /></Field>
          </>}
          <div className="flex justify-between items-center gap-3 pt-4 border-t border-line">
            <Button onClick={() => setS(Math.max(0, s - 1))} disabled={s === 0}>Back</Button>
            <span className="hidden sm:inline text-[13px] text-faint">Step {s + 1} of 4 · saved as draft</span>
            {s < 3 ? <Button variant="primary" onClick={() => setS(s + 1)}>Continue</Button> : <Button variant="primary" href="/admin/applications/app-0163/send-quote">Create and review invite →</Button>}
          </div>
        </section>
        <section className="hidden lg:flex bg-white border border-line rounded-card shadow-card p-4 flex-col gap-3 sticky top-6">
          <h3 className="text-[15px] font-semibold">Summary</h3>
          <KeyValue rows={[["Client", "Hannah Price"], ["Charity", "Kirkstall Youth Trust"], ["Regulator", "Charity Commission"], ["Structure", "CIO (Foundation)"], ["Quote", "£2,150 fixed"], ["Case manager", "Sarah Ahmed"], ["Referred by", "CVS West Yorkshire"]]} />
          <p className="text-xs text-faint">Nothing is sent to the client until you press Send on the next screen.</p>
        </section>
      </div>
    </>
  );
}
