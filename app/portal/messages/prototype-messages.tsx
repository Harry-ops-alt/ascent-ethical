"use client";
import { useState } from "react";
import { Check, Paperclip, Send } from "lucide-react";
import { Avatar, Button, EmptyState, PageHead, cx } from "@/components/ui";
import { MessageCircle } from "lucide-react";
import { useRole, clientCan } from "@/lib/role";

type Msg = { me?: boolean; text: string; meta: string };

export function PrototypeMessages() {
  const { role, stage } = useRole();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [reply, setReply] = useState<"" | "sent" | "change">("");
  const send = () => { if (!draft.trim()) return; setMsgs((m) => [...m, { me: true, text: draft, meta: "You · now" }]); setDraft(""); };
  const Bubble = ({ me, text, meta }: Msg) => me ? (
    <div className="flex justify-end"><div className="max-w-[78%] flex flex-col items-end gap-1"><div className="bg-navy text-white px-4 py-2.5 rounded-[16px_16px_4px_16px] text-[15px] leading-[23px]">{text}</div><span className="text-xs text-faint">{meta}</span></div></div>
  ) : (
    <div className="flex gap-2.5"><Avatar name="Sarah Ahmed" color="#6D5BD0" size={30} /><div className="max-w-[78%] flex flex-col gap-1"><div className="bg-soft px-4 py-2.5 rounded-[16px_16px_16px_4px] text-[15px] leading-[23px]">{text}</div><span className="text-xs text-faint">{meta}</span></div></div>
  );
  const Day = ({ d }: { d: string }) => <div className="flex items-center gap-3 text-xs text-faint"><span className="flex-1 h-px bg-line" />{d}<span className="flex-1 h-px bg-line" /></div>;
  return (
    <>
      <PageHead title="Messages" sub="Talk to the people working on your charity." />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[300px_minmax(0,1fr)] gap-5 items-start">
        <section className="hidden lg:block bg-white border border-line rounded-card shadow-card overflow-hidden">
          <h2 className="px-4 py-3.5 text-[15px] font-semibold">Conversations</h2>
          {[["Your application", "Sarah: The Commission asked one quick…", "10:42", "Sarah Ahmed", "#6D5BD0", true], ["Bank account set-up", "You: Thanks, that's all signed.", "Mon", "Tom Reid", "#2F6FDB", false], ["Gift Aid", "Priya: We'll start once you're…", "12 Nov", "Priya Shah", "#0F766E", false]].map(([t, m, w, p, c, u], i) => (
            <div key={t as string} className={cx("flex gap-3 px-4 py-3.5 border-t border-line", i === 0 && "bg-tint-2 shadow-[inset_3px_0_0_#1E1850]")}>
              <Avatar name={p as string} color={c as string} size={36} />
              <div className="flex-1 min-w-0"><div className="flex justify-between gap-2"><span className="text-sm font-semibold">{t}</span><span className="text-xs text-faint">{w}</span></div><p className="text-[13px] text-muted truncate">{m}</p></div>
              {u && <span className="size-2 rounded-full bg-coral mt-1.5" />}
            </div>
          ))}
        </section>
        <section className="bg-white border border-line rounded-card shadow-card overflow-hidden flex flex-col">
          <div className="flex items-center gap-3 px-4 py-3.5 border-b border-line">
            <span className="relative"><Avatar name="Sarah Ahmed" color="#6D5BD0" size={36} /><span className="absolute right-0 bottom-0 size-2.5 rounded-full bg-ok border-2 border-white" /></span>
            <div className="flex-1"><p className="font-semibold">Sarah Ahmed</p><p className="text-[13px] text-muted">Your case manager · usually replies within a working day</p></div>
            <span className="hidden sm:inline"><Button size="sm">Book a call</Button></span>
          </div>
          {stage === "new" ? (
            <div className="px-4 py-5 flex flex-col gap-4">
              {msgs.length === 0 ? <EmptyState icon={<MessageCircle className="size-5 text-muted" />} title="No messages yet" text="Sarah will introduce herself here. You can message her any time." />
                : msgs.map((m, i) => <Bubble key={i} {...m} />)}
              {msgs.length > 0 && <Bubble text="Thanks! I've got that and I'll reply properly within a working day. Sarah" meta="Sarah · now (sample reply)" />}
            </div>
          ) : (
          <div className="px-4 py-5 flex flex-col gap-4">
            <Day d="Tuesday 18 November" />
            <Bubble text="Hi Amina, your application passed our compliance review and I've just submitted it to the Charity Commission. I'll keep an eye out for their reply." meta="Sarah · 14:05" />
            <div className="self-center inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-ok-bg text-ok text-[13px] font-semibold"><Check className="size-3.5" strokeWidth={2.6} />Application submitted to the Charity Commission</div>
            <Bubble me text="Brilliant, thank you Sarah! Is there anything we should be doing while we wait?" meta="You · 14:20 · Read" />
            <Day d="Today" />
            <Bubble text="Good news: the Commission asked one quick question about your opening hours. I've drafted a reply from what you told me. Could you check it?" meta="Sarah · 10:42" />
            <div className="sm:ml-10 rounded-[14px] border border-lilac overflow-hidden">
              <p className="px-4 py-2.5 bg-tint-2 text-xs font-bold uppercase tracking-[.08em] text-purple">Sarah&apos;s draft reply to the Commission</p>
              <div className="p-4 flex flex-col gap-3">
                <p className="text-[15px] leading-[23px]">&ldquo;The food bank is open to the public Tuesday to Saturday, 10am to 4pm, with a community lunch on the last Sunday of each month.&rdquo;</p>
                {reply ? <p className={cx("text-sm font-semibold", reply === "sent" ? "text-ok" : "text-navy")}>{reply === "sent" ? "✓ Approved. Sarah will send it to the Commission today." : "Tell Sarah what to change below."}</p>
                  : clientCan.approve(role) ? <div className="flex flex-wrap gap-2"><Button variant="primary" onClick={() => setReply("sent")}>Looks right, send it</Button><Button onClick={() => setReply("change")}>Suggest a change</Button></div>
                  : <p className="text-sm text-muted">Amina (Owner) will approve this.</p>}
              </div>
            </div>
            {msgs.map((m, i) => <Bubble key={i} {...m} />)}
          </div>
          )}
          {clientCan.message(role) ? (
            <div className="border-t border-line p-3 flex gap-2.5 items-end">
              <button aria-label="Attach a file" className="size-10 rounded-[10px] border border-line flex items-center justify-center flex-none"><Paperclip className="size-[18px] text-muted" /></button>
              <textarea aria-label="Write a message" rows={1} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} placeholder="Write a message…" className="flex-1 min-h-10 rounded-[10px] border border-line px-3 py-2 text-[15px] resize-none" />
              <Button variant="primary" onClick={send}><Send className="size-4" /><span className="hidden sm:inline">Send</span></Button>
            </div>
          ) : <p className="border-t border-line p-4 text-sm text-muted">Viewers can read but not send messages.</p>}
        </section>
      </div>
    </>
  );
}
