"use client";
import Link from "next/link";
import { useState } from "react";
import { Mail, Send, ShieldCheck, Sparkles } from "lucide-react";
import { Button, PageHead, Panel, TickList } from "@/components/ui";

type Turn = { me?: boolean; node: React.ReactNode };

export default function AskAssist() {
  const [sent, setSent] = useState<"" | "yes" | "no">("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [q, setQ] = useState("");
  const answer = (text: string): React.ReactNode => {
    const t = text.toLowerCase();
    if (t.includes("payment") || t.includes("pay")) return <p>Your registration is paid in full. Your next payment is <strong>&pound;60 on 1 January</strong> for finance management. <Link href="/portal/payments" className="text-navy font-semibold">See payments</Link></p>;
    if (t.includes("left") || t.includes("do")) return <p>Two things: check Sarah&apos;s reply to the Commission (1 minute) and upload the grant letter. <Link href="/portal" className="text-navy font-semibold">Go to My desk</Link></p>;
    return <p>Good question. I&apos;ve passed it to Sarah, who knows your application best. She usually replies within a working day.</p>;
  };
  const ask = (text: string) => { if (!text.trim()) return; setTurns((x) => [...x, { me: true, node: text }, { node: answer(text) }]); setQ(""); };
  const Tag = () => <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-purple"><span className="size-[22px] rounded-[7px] flex items-center justify-center" style={{ background: "linear-gradient(135deg, #4B3BB0, #EE6A4C)" }}><Sparkles className="size-3 text-white" /></span>Assist</span>;
  const Me = ({ children }: { children: React.ReactNode }) => <div className="self-end max-w-[80%] bg-navy text-white px-4 py-2.5 rounded-[16px_16px_4px_16px] text-[15px] leading-[23px]">{children}</div>;
  return (
    <>
      <PageHead title="Ask Assist" sub="Quick answers and small jobs, any time. Sarah still looks after your application." />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_300px] gap-5 items-start">
        <section className="bg-white border border-line rounded-card shadow-card overflow-hidden flex flex-col">
          <div className="flex justify-between items-center px-4 py-3 border-b border-line"><Tag /><Link href="/portal/messages" className="text-[13px] font-semibold text-navy">Talk to Sarah instead</Link></div>
          <div className="px-4 py-5 flex flex-col gap-5 text-[15px] leading-[23px]">
            <Me>Can you remind Peter about his photo? And what happens after the Commission replies?</Me>
            <div className="flex flex-col gap-3 max-w-[92%]">
              <Tag />
              <p>Of course. Here&apos;s a friendly reminder to Peter. Shall I send it?</p>
              <p className="rounded-xl bg-[#FAFAFF] border border-[#ECE9F8] p-3.5 text-sm leading-[22px]">Hi Peter, Amina here. Could you take a fresh photo of your proof of address in good light and upload it? It&apos;s the last thing we need. Thank you!</p>
              <div className="rounded-xl border-[1.5px] border-navy overflow-hidden shadow-[0_6px_18px_rgba(30,24,80,.1)]">
                <p className="px-3.5 py-2.5 bg-tint text-[13px] font-semibold text-navy flex items-center gap-2"><ShieldCheck className="size-4" />Send this to Peter Shaw?</p>
                <div className="p-3.5 flex flex-col gap-2.5 text-sm">
                  <p className="flex items-center gap-2.5"><span className="size-[26px] rounded-[7px] bg-soft flex items-center justify-center"><Mail className="size-3.5 text-muted" /></span>Email to p.shaw@btinternet.com, from the portal on your behalf</p>
                  {sent ? <p className="font-semibold text-ok">{sent === "yes" ? "✓ Sent to Peter at 12:04. I'll tell you when he uploads it." : "Cancelled. Nothing was sent."}</p> : (
                    <div className="flex flex-wrap gap-2"><Button size="sm" variant="primary" onClick={() => setSent("yes")}>Send to Peter</Button><Button size="sm">Edit first</Button><Button size="sm" onClick={() => setSent("no")}>Cancel</Button></div>
                  )}
                </div>
              </div>
              <p><strong>After the Commission replies:</strong> if they approve, you get your charity number and certificate here, usually within a few days. If they have more questions, Sarah drafts the answers and you check them, like this week.</p>
              <p className="text-xs text-faint">From: your application timeline and the Commission&apos;s published guidance. For anything about your case, Sarah is the best person to ask.</p>
            </div>
            {turns.map((t, i) => t.me ? <Me key={i}>{t.node}</Me> : <div key={i} className="flex flex-col gap-2 max-w-[92%]"><Tag />{t.node}</div>)}
          </div>
          <div className="border-t border-line p-3 flex flex-col gap-2.5">
            <div className="flex gap-1.5 overflow-x-auto">{["What's left to do?", "Explain my constitution", "When is my next payment?"].map((c) => <button key={c} onClick={() => ask(c)} className="whitespace-nowrap px-2.5 py-1.5 rounded-full border border-lilac bg-[#FAFAFF] text-xs font-semibold text-purple">{c}</button>)}</div>
            <form onSubmit={(e) => { e.preventDefault(); ask(q); }} className="flex gap-2 items-center rounded-[14px] border border-line pl-3.5 pr-1.5 py-1.5">
              <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Ask anything about your application" placeholder="Ask anything about your application…" className="flex-1 outline-none text-[15px]" />
              <button aria-label="Send" className="size-9 rounded-[10px] bg-navy flex items-center justify-center"><Send className="size-4 text-white" /></button>
            </form>
          </div>
        </section>
        <div className="flex flex-col gap-5">
          <Panel title="What Assist can do for you"><TickList className="text-sm" items={["Explain anything in plain English", "Remind your team (you confirm first)", "Help you word your answers", "Find any document or message"]} /></Panel>
          <Panel title="What it won't do"><p className="text-sm text-muted">Change your application, pay, or speak to the Commission. Those always go through you and Sarah.</p></Panel>
        </div>
      </div>
    </>
  );
}
