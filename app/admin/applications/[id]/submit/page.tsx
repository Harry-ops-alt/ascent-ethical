"use client";
import { useState } from "react";
import { Download, FileText, Upload } from "lucide-react";
import { Button, Field, Input, Panel, Tick } from "@/components/ui";

export default function Submit() {
  const [done, setDone] = useState(false);
  return (
    <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
      <div className="flex flex-col gap-5">
        <Panel title="Everything is ready" bodyClass="!gap-0 !py-1">
          {[["Compliance sign-off", "James Lee · 27 Nov"], ["Constitution approved by client", "Amina Khan · 25 Nov"], ["All 4 trustee declarations signed", "22 Nov"], ["Second payment received", "£700 · 27 Nov"], ["Charity name still available", "checked just now"]].map(([a, b], i) => <div key={a} className={`flex items-center gap-3 py-3 ${i ? "border-t border-line" : ""}`}><Tick size={20} /><span className="flex-1 text-[15px]">{a}</span><span className="text-[13px] text-faint">{b}</span></div>)}
        </Panel>
        <section className="bg-white border border-line rounded-card shadow-card p-5 sm:p-6 flex flex-col gap-4">
          <h2 className="text-lg font-semibold">Submit on the Commission&apos;s website</h2>
          <ol className="list-decimal pl-5 flex flex-col gap-2 text-[15px] text-muted"><li>Open the Charity Commission online service and sign in with the Ascent agent account.</li><li>Paste each section from the submission pack.</li><li>Upload the constitution and declarations.</li><li>Submit, then copy the reference number below.</li></ol>
          <div className="grid sm:grid-cols-2 gap-3"><Field label="Commission reference"><Input defaultValue="CC-APP-55210" /></Field><Field label="Date submitted"><Input defaultValue="12/12/2026" /></Field></div>
          <Field label="Confirmation screenshot or email"><span className="flex gap-2.5 items-center p-3 rounded-[10px] border-[1.5px] border-dashed border-line-strong text-sm text-muted"><Upload className="size-4" />commission-confirmation.png · 240 KB</span></Field>
          {["Tell Amina and the trustees it's been submitted", "Request final payment (£700)"].map((t) => <label key={t} className="flex gap-2.5 items-center text-sm"><input type="checkbox" defaultChecked className="size-[18px] accent-[#1E1850]" />{t}</label>)}
          <div className="flex justify-end">{done ? <p className="text-sm font-semibold text-ok">✓ Marked as submitted. Amina has been told and the final payment requested.</p> : <Button variant="primary" onClick={() => setDone(true)}>Mark as submitted</Button>}</div>
        </section>
      </div>
      <Panel title="Submission pack">
        {[["Application answers", "Ready to paste, section by section"], ["Constitution v3", "PDF, final"], ["Trustee declarations", "4 PDFs, signed"], ["Cover letter", "PDF"]].map(([a, b]) => <div key={a} className="flex items-center gap-3"><span className="size-8 rounded-lg bg-soft flex items-center justify-center flex-none"><FileText className="size-4 text-muted" /></span><span className="flex-1"><span className="block text-sm font-medium">{a}</span><span className="text-xs text-faint">{b}</span></span><Download className="size-4 text-faint" /></div>)}
        <Button>Download all (ZIP)</Button>
      </Panel>
    </div>
  );
}
