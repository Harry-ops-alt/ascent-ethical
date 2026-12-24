"use client";
import { useState } from "react";
import { Button, Field, Input, Textarea, LogoMark, cx } from "@/components/ui";

export function PrototypeSendQuote() {
  const [sent, setSent] = useState(false), [view, setView] = useState("Email");
  const [msg, setMsg] = useState("Thanks for talking to me today. As promised, here's your fixed price to register Kirkstall Youth Trust as a CIO.");
  return (
    <>
      <div><h2 className="text-lg font-semibold">Send quote and portal invite</h2><p className="text-sm text-muted">One email does both. Hannah clicks once, sees the quote, and can pay the deposit.</p></div>
      {sent && <p role="status" className="rounded-card bg-ok-bg text-ok px-4 py-3 text-sm font-semibold">✓ Sent to Hannah by email and text. We&apos;ll remind her in 3 days if she hasn&apos;t opened it.</p>}
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-2 gap-5 items-start">
        <section className="bg-white border border-line rounded-card shadow-card p-5 sm:p-6 flex flex-col gap-4">
          <Field label="To"><Input defaultValue="Hannah Price <hannah@kirkstallyouth.org>" /></Field>
          <Field label="Subject"><Input defaultValue="Your quote to register Kirkstall Youth Trust" /></Field>
          <Field label="Personal message"><Textarea rows={3} value={msg} onChange={(e) => setMsg(e.target.value)} /></Field>
          <div className="flex flex-col gap-2.5"><p className="text-sm font-semibold">Also</p>{["Text Hannah a link as well", "Copy CVS West Yorkshire (referring partner)", "Remind Hannah in 3 days if she hasn't opened it", "Quote valid for 14 days"].map((t) => <label key={t} className="flex gap-2.5 items-center text-sm"><input type="checkbox" defaultChecked className="size-[18px] accent-[#1E1850]" />{t}</label>)}</div>
          <div className="flex flex-wrap justify-between gap-2 pt-4 border-t border-line"><Button href="/admin/applications/new">Back to edit</Button><div className="flex gap-2"><Button>Send test to me</Button><Button variant="primary" onClick={() => setSent(true)}>{sent ? "Sent ✓" : "Send quote and invite"}</Button></div></div>
        </section>
        <section className="bg-white border border-line rounded-card shadow-card p-4 flex flex-col gap-3">
          <div className="flex justify-between items-center"><h3 className="text-[15px] font-semibold">Preview</h3><div className="inline-flex p-[3px] bg-[#EEF0F4] rounded-lg text-xs font-semibold">{["Email", "Text"].map((t) => <button key={t} onClick={() => setView(t)} className={cx("px-2.5 py-1 rounded-md", view === t && "bg-white shadow-card")}>{t}</button>)}</div></div>
          {view === "Email" ? (
            <div className="bg-[#F4F5F8] rounded-xl p-4"><div className="max-w-[480px] mx-auto bg-white rounded-[10px] overflow-hidden border border-line">
              <div className="bg-navy px-5 py-3.5 flex gap-2.5 items-center text-white font-semibold"><LogoMark size={26} reverse />Ascent Ethical</div>
              <div className="p-5 flex flex-col gap-3 text-[15px]"><p className="text-xl font-semibold text-navy">Your quote is ready, Hannah</p><p>{msg}</p>
                <div className="rounded-[10px] border border-line p-3.5 flex justify-between items-center"><span><span className="block text-[13px] text-muted">Fixed price</span><strong className="text-2xl tabular">&pound;2,150</strong></span><span className="text-[13px] text-muted text-right">&pound;600 to start<br />then 2 × &pound;775</span></div>
                <span className="self-start h-11 px-5 rounded-[10px] bg-navy text-white font-semibold inline-flex items-center">View quote and get started</span>
                <p className="text-sm text-muted">This link signs you straight into your own portal. No password needed.</p><p>Sarah Ahmed<br /><span className="text-muted">Your case manager</span></p></div>
            </div></div>
          ) : (
            <div className="bg-[#F4F5F8] rounded-xl p-6 flex justify-center"><p className="max-w-[300px] bg-[#E9E9EB] rounded-2xl px-4 py-3 text-[15px]">Hi Hannah, it&apos;s Sarah from Ascent Ethical. Your fixed quote (&pound;2,150) is ready: ascent.link/q/Q-0163. No password needed.</p></div>
          )}
        </section>
      </div>
    </>
  );
}
