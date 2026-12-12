"use client";
import { useState } from "react";
import { Upload } from "lucide-react";
import { Avatar, Button, Chip, Field, Input, KeyValue, Panel } from "@/components/ui";
import { ChoiceTiles, Modal } from "@/components/choice";

export default function Regulator() {
  const [open, setOpen] = useState(false), [saved, setSaved] = useState(false), [nudged, setNudged] = useState(false);
  return (
    <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
      <div className="flex flex-col gap-5">
        {saved && <p role="status" className="rounded-card bg-ok-bg text-ok px-4 py-3 text-sm font-semibold">🎉 Registered as charity 1209876. Amina sees her celebration page, trustees are emailed, the 25% offer has started and ID deletion is scheduled for 30 days.</p>}
        <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
          <div className="px-5 py-4 border-b border-line flex flex-wrap justify-between items-center gap-3"><div><h2 className="text-[17px] font-semibold">Question 1: public access</h2><p className="text-[13px] text-muted">Received 26 Nov by email · reply within 10 working days (by 10 Dec)</p></div><Chip tone="warn" dot>Waiting on client approval</Chip></div>
          <div className="p-5 flex flex-col gap-4">
            <div className="px-4 py-3.5 bg-page border-l-[3px] border-faint rounded-r-[10px] text-[15px]"><p className="text-xs font-semibold text-muted mb-1">FROM THE CHARITY COMMISSION</p>Please explain how and when members of the public can access the food bank&apos;s services.</div>
            <Field label="Our draft reply"><textarea rows={4} defaultValue="The food bank is open to the public Tuesday to Saturday, 10am to 4pm, with a community lunch on the last Sunday of each month. Anyone in need can attend; referral vouchers are welcomed but nobody is turned away on a first visit." className="rounded-[10px] border border-line p-3 text-[15px] leading-6" /></Field>
            <div className="flex flex-wrap items-center gap-3 px-3.5 py-3 rounded-[10px] bg-[#FFF8E6] text-sm"><Avatar name="Amina Khan" color="#C2410C" size={28} /><span className="flex-1">Sent to Amina to check today at 10:42. She opened it at 10:50.</span>{nudged ? <span className="font-semibold text-ok">Nudged ✓</span> : <button onClick={() => setNudged(true)} className="font-semibold text-navy">Nudge</button>}</div>
            <div className="flex flex-wrap justify-end gap-2"><Button>Save draft</Button><Button>Send without approval</Button><Button variant="primary" disabled>Send to Commission</Button></div>
          </div>
        </section>
        <Panel title="Timeline with the Commission">
          {[["Question received", "26 Nov · public access", "#C9A227"], ["Acknowledged", "20 Nov · caseworker assigned", "#2F6FDB"], ["Submitted", "18 Nov · ref CC-APP-55210", "#1E1850"]].map(([a, b, c]) => <div key={a} className="flex gap-3"><span className="size-2.5 rounded-full mt-[7px] flex-none" style={{ background: c }} /><div><p className="text-sm font-semibold">{a}</p><p className="text-[13px] text-muted">{b}</p></div></div>)}
        </Panel>
      </div>
      <Panel title="With the regulator">
        <KeyValue rows={[["Reference", "CC-APP-55210"], ["Submitted", "18 Nov 2026"], ["Working days so far", "17 of ~45"], ["Caseworker", "J. Morris"], ["Questions", "1 open, 0 answered"]]} />
        <Button>+ Log a new question</Button><Button variant="primary" onClick={() => setOpen(true)}>Record outcome</Button>
      </Panel>
      <Modal open={open} onClose={() => setOpen(false)} width={600} title="Record the outcome" sub="Northside Community Food Bank · CC-APP-55210" footer={<><Button onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => { setOpen(false); setSaved(true); }}>Save and celebrate</Button></>}>
        <div><p className="text-sm font-semibold mb-2">What did the Commission decide?</p><ChoiceTiles initial={["Registered"]} options={[{ label: "Registered", sub: "The charity is on the register" }, { label: "Refused", sub: "We'll appeal or resubmit for free" }]} /></div>
        <div className="grid sm:grid-cols-2 gap-3"><Field label="Charity number" help="Checked against the register ✓"><Input defaultValue="1209876" /></Field><Field label="Date registered"><Input defaultValue="14/01/2027" /></Field></div>
        <Field label="Registration letter"><span className="flex gap-2.5 items-center p-3 rounded-[10px] border-[1.5px] border-dashed border-line-strong text-sm text-muted"><Upload className="size-4" />cc-registration-1209876.pdf</span></Field>
        <div className="rounded-xl bg-page p-3.5 flex flex-col gap-2.5"><p className="text-sm font-semibold">When you save, we&apos;ll automatically</p>{["Show Amina the celebration page and certificate", "Email all trustees the good news", "Start the 25% client offer (12 months)", "Schedule ID document deletion in 30 days", "Mark partner commission as fully earned", "Ask for a review in 7 days"].map((t) => <label key={t} className="flex gap-2.5 items-center text-sm"><input type="checkbox" defaultChecked className="size-4 accent-[#1E1850]" />{t}</label>)}</div>
      </Modal>
    </div>
  );
}
