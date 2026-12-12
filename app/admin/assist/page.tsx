"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, FileText, Mail, PenLine, Send, ShieldCheck, Sparkles, Undo2, Calendar } from "lucide-react";
import { Avatar, Button, Chip, LogoMark, cx } from "@/components/ui";

type Step = { t: string; s?: string };
type Thread = "setup" | "chase";

const SETUP_STEPS: Step[] = [
  { t: "Read your consultation notes", s: "1 Dec, 14:32 · 5 trustees, CIO Foundation, deadline April" },
  { t: "Check for an existing client", s: "No match for Hannah or the charity name" },
  { t: "Prepare the application record", s: "APP-0163 · CIO Foundation · Charity Commission · Sarah" },
  { t: "Build the quote", s: "£2,000 registration + £150 safeguarding policy, 3 instalments" },
  { t: "Draft the quote and invite email", s: "See canvas" },
];
const CHASE = [
  { n: "Amina Khan", c: "#C2410C", w: "Northside · opening hours answer", d: "6 days", m: "Hi Amina, just a gentle nudge on the opening hours question. It's the last thing before we can reply to the Commission." },
  { n: "Imran Ali", c: "#4B3BB0", w: "Al-Noor Education Trust · 3 follow-up questions", d: "5 days", m: "Hello Imran, when you have 5 minutes, could you answer the 3 short questions in your portal?" },
  { n: "Peter Shaw", c: "#6D5BD0", w: "Northside · new proof of address photo", d: "5 days", m: "Hi Peter, could you take a fresh photo of your proof of address in good light? A bank letter is perfect." },
];

function Tag() {
  return <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-purple"><span className="size-[22px] rounded-[7px] flex items-center justify-center" style={{ background: "linear-gradient(135deg, #4B3BB0, #EE6A4C)" }}><Sparkles className="size-3 text-white" /></span>Assist</span>;
}
function Me({ children }: { children: React.ReactNode }) {
  return <div className="self-end max-w-[85%] bg-navy text-white px-4 py-2.5 rounded-[16px_16px_4px_16px] text-[15px] leading-[23px]">{children}</div>;
}
function StepRow({ state, step }: { state: "done" | "run" | "wait" | "todo"; step: Step }) {
  return (
    <li className="flex gap-2.5 items-start text-sm">
      {state === "done" ? <span className="size-[18px] rounded-full bg-ok flex items-center justify-center flex-none"><Check className="size-2.5 text-white" strokeWidth={3.2} /></span>
        : state === "run" ? <span className="size-[18px] rounded-full border-2 border-purple border-t-transparent animate-spin flex-none" />
        : state === "wait" ? <span className="size-[18px] rounded-full bg-warn-bg border-[1.5px] border-gold flex-none" />
        : <span className="size-[18px] rounded-full border-[1.5px] border-line-strong flex-none" />}
      <span><span className={cx(state === "todo" ? "text-faint" : "text-ink", (state === "run" || state === "wait") ? "font-semibold" : "font-medium")}>{step.t}</span>{step.s && state !== "todo" && <span className="block text-xs text-faint">{step.s}</span>}</span>
    </li>
  );
}
function Plan({ title, steps, progress, waiting }: { title: string; steps: Step[]; progress: number; waiting?: string }) {
  return (
    <div className="border border-line rounded-xl px-4 py-3.5 flex flex-col gap-2.5 bg-white">
      <p className="text-xs font-semibold uppercase tracking-[.08em] text-faint">{title}</p>
      <ol className="flex flex-col gap-2.5">
        {steps.map((s, i) => <StepRow key={s.t} step={s} state={i < progress ? "done" : i === progress ? "run" : "todo"} />)}
        {waiting && progress >= steps.length && <StepRow step={{ t: waiting, s: "Nothing has been created or sent yet" }} state="wait" />}
      </ol>
    </div>
  );
}
function ConfirmCard({ title, items, note, primary, onConfirm, onCancel }: { title: string; items: [typeof Mail, React.ReactNode][]; note: string; primary: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="border-[1.5px] border-navy rounded-xl overflow-hidden shadow-[0_6px_18px_rgba(30,24,80,.1)]">
      <p className="px-3.5 py-2.5 bg-tint text-[13px] font-semibold text-navy flex items-center gap-2"><ShieldCheck className="size-4" />{title}</p>
      <div className="p-3.5 flex flex-col gap-2 text-sm">
        {items.map(([Icon, t], i) => <p key={i} className="flex gap-2.5 items-center"><span className="size-[26px] rounded-[7px] bg-soft flex items-center justify-center flex-none"><Icon className="size-3.5 text-muted" /></span>{t}</p>)}
        <p className="text-xs text-faint">{note}</p>
        <div className="flex flex-wrap gap-2 mt-1"><Button size="sm" variant="primary" onClick={onConfirm}>{primary}</Button><Button size="sm">Edit first</Button><Button size="sm" onClick={onCancel}>Cancel</Button></div>
      </div>
    </div>
  );
}

export default function AssistWorkspace() {
  const [thread, setThread] = useState<Thread>("setup");
  const [pane, setPane] = useState<"chat" | "canvas">("chat");
  useEffect(() => { if (window.location.search.includes("t=chase")) setThread("chase"); }, []);
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em]">Assist</h1><p className="text-[15px] text-muted">Ask for what you need. Assist plans it, drafts it on the canvas, and asks before it acts.</p></div>
        <div role="tablist" className="lg:hidden inline-flex p-[3px] bg-[#EEF0F4] rounded-lg">{(["chat", "canvas"] as const).map((p) => <button key={p} role="tab" aria-selected={pane === p} onClick={() => setPane(p)} className={cx("px-4 py-1.5 rounded-md text-[13px] font-semibold capitalize", pane === p ? "bg-white shadow-card" : "text-muted")}>{p}</button>)}</div>
      </div>
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[230px_minmax(0,1fr)_minmax(0,1.05fr)] gap-4 items-stretch lg:min-h-[760px]">
        <aside className="hidden lg:flex flex-col bg-white border border-line rounded-card shadow-card overflow-hidden">
          <div className="p-3.5"><Button variant="primary" full onClick={() => setThread("setup")}>+ New chat</Button></div>
          <p className="mx-4 mt-1 mb-1 text-[11px] font-semibold uppercase tracking-[.08em] text-faint">Today</p>
          {([["setup", "Set up Kirkstall from call notes", "10:12"], ["chase", "Chase everyone waiting 5+ days", "09:30"]] as const).map(([k, t, w]) => <button key={k} onClick={() => setThread(k)} className={cx("mx-2 flex justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-sm", thread === k ? "bg-tint text-navy font-semibold" : "hover:bg-soft")}><span className="truncate">{t}</span><span className="text-xs text-faint flex-none">{w}</span></button>)}
          <p className="mx-4 mt-3 mb-1 text-[11px] font-semibold uppercase tracking-[.08em] text-faint">This week</p>
          {[["Northside: Commission reply", "Thu"], ["November finance summary", "Wed"], ["Draft objects for Al-Noor", "Tue"]].map(([t, w]) => <span key={t} className="mx-2 flex justify-between gap-2 px-2.5 py-2 rounded-lg text-sm text-muted"><span className="truncate">{t}</span><span className="text-xs text-faint">{w}</span></span>)}
          <p className="mt-auto m-3.5 p-3 rounded-[10px] bg-page text-xs text-muted">Assist can use: applications, enquiries, documents, messages, email and quotes. Payments are read only.</p>
        </aside>
        {thread === "setup" ? <SetupThread pane={pane} /> : <ChaseThread pane={pane} />}
      </div>
    </>
  );
}

function ChatFrame({ title, children, composer, hidden }: { title: string; children: React.ReactNode; composer: React.ReactNode; hidden?: boolean }) {
  return (
    <section aria-label="Chat" className={cx("bg-white border border-line rounded-card shadow-card overflow-hidden flex-col", hidden ? "hidden lg:flex" : "flex")}>
      <div className="px-4 py-3 border-b border-line flex justify-between items-center gap-3"><p className="font-semibold text-[15px] truncate">{title}</p><span className="hidden sm:inline text-xs text-faint">Knows your 11 applications</span></div>
      <div className="flex-1 px-4 py-5 flex flex-col gap-4">{children}</div>
      {composer}
    </section>
  );
}
function Composer({ chips, onSend }: { chips: string[]; onSend: (t: string) => void }) {
  const [v, setV] = useState("");
  return (
    <div className="border-t border-line p-3 flex flex-col gap-2.5">
      <div className="flex gap-1.5 overflow-x-auto">{chips.map((c) => <button key={c} onClick={() => onSend(c)} className="whitespace-nowrap px-2.5 py-1.5 rounded-full border border-lilac bg-[#FAFAFF] text-xs font-semibold text-purple">{c}</button>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); if (v.trim()) { onSend(v); setV(""); } }} className="flex gap-2 items-center rounded-[14px] border border-line pl-3.5 pr-1.5 py-1.5 shadow-card">
        <input value={v} onChange={(e) => setV(e.target.value)} aria-label="Ask Assist to do something" placeholder="Ask Assist to do something…" className="flex-1 outline-none text-[15px] py-1" />
        <button aria-label="Send" className="size-9 rounded-[10px] bg-navy flex items-center justify-center"><Send className="size-4 text-white" /></button>
      </form>
      <p className="text-[11px] text-faint">Assist asks before it sends, creates or changes anything outside this chat.</p>
    </div>
  );
}
function Canvas({ tabs, active, onTab, status, children, footer, hidden }: { tabs: string[]; active: number; onTab: (i: number) => void; status: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode; hidden?: boolean }) {
  return (
    <section aria-label="Canvas" className={cx("bg-white border border-line rounded-card shadow-card overflow-hidden flex-col", hidden ? "hidden lg:flex" : "flex")}>
      <div className="px-3 py-2.5 border-b border-line bg-[#FAFAFC] flex flex-wrap justify-between items-center gap-2.5">
        <div className="inline-flex p-[3px] bg-[#EEF0F4] rounded-[10px] flex-wrap">{tabs.map((t, i) => <button key={t} onClick={() => onTab(i)} className={cx("px-3 py-1.5 rounded-lg text-[13px] font-semibold", i === active ? "bg-white shadow-card" : "text-muted")}>{t}</button>)}</div>
        {status}
      </div>
      <div className="flex-1 p-5 flex flex-col gap-3.5">{children}</div>
      {footer}
    </section>
  );
}

function SetupThread({ pane }: { pane: "chat" | "canvas" }) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"plan" | "confirm" | "running" | "done" | "cancelled">("plan");
  const [run, setRun] = useState(0);
  const [tab, setTab] = useState(0);
  const [extra, setExtra] = useState<{ q: string; a: React.ReactNode }[]>([]);
  const [warm, setWarm] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (phase === "plan" && progress < SETUP_STEPS.length) { const t = setTimeout(() => setProgress((p) => p + 1), 650); return () => clearTimeout(t); }
    if (phase === "plan" && progress >= SETUP_STEPS.length) setPhase("confirm");
  }, [phase, progress]);
  useEffect(() => {
    if (phase === "running" && run < 3) { const t = setTimeout(() => setRun((r) => r + 1), 700); return () => clearTimeout(t); }
    if (phase === "running" && run >= 3) setPhase("done");
  }, [phase, run]);
  const send = (q: string) => {
    const l = q.toLowerCase();
    if (l.includes("warm")) { setWarm(true); setTab(0); setExtra((x) => [...x, { q, a: "Done. I've made the email warmer in the canvas. Have a look before you confirm." }]); }
    else if (l.includes("instalment")) setExtra((x) => [...x, { q, a: "Updated: 2 instalments of £1,075. The quote and email in the canvas now match." }]);
    else if (l.includes("record")) { setTab(2); setExtra((x) => [...x, { q, a: "Here's the application record in the canvas." }]); }
    else setExtra((x) => [...x, { q, a: "I can do that. I'll show you what I'd change before anything is saved." }]);
  };
  const msg = warm
    ? "It was lovely to meet you today, and I can tell how much the young people of Kirkstall mean to you. As promised, here's your fixed price to register Kirkstall Youth Trust as a CIO."
    : "Thanks for talking to me today. As promised, here's your fixed price to register Kirkstall Youth Trust as a CIO.";
  return (
    <>
      <ChatFrame hidden={pane !== "chat"} title="Set up Kirkstall from call notes" composer={<Composer chips={["Make the email warmer", "Make the quote 2 instalments", "Show me the record"]} onSend={send} />}>
        <div ref={bodyRef} className="flex flex-col gap-4">
          <Me>Set up Kirkstall Youth Trust from my call notes and send Hannah the quote</Me>
          <div className="flex flex-col gap-2.5 max-w-[95%]">
            <Tag />
            <p className="text-[15px] leading-[23px]">On it. Here&apos;s what I&apos;ll do. I&apos;m drafting everything in the canvas for you to check.</p>
            <Plan title="Plan" steps={SETUP_STEPS} progress={phase === "plan" ? progress : SETUP_STEPS.length} waiting={phase === "confirm" ? "Waiting for you to confirm" : undefined} />
          </div>
          {phase === "confirm" && (
            <div className="flex flex-col gap-2.5 max-w-[95%]"><Tag />
              <ConfirmCard title="Assist wants to do 3 things" primary="Confirm all 3" note="You can undo the record and quote for 24 hours. Emails can't be unsent."
                items={[[PenLine, <>Create application <strong>APP-0163</strong> for Kirkstall Youth Trust</>], [FileText, <>Create quote <strong>Q-0163</strong> for &pound;2,150, valid 14 days</>], [Mail, <>Email and text <strong>Hannah Price</strong>, copy CVS West Yorkshire</>]]}
                onConfirm={() => { setPhase("running"); setRun(0); }} onCancel={() => setPhase("cancelled")} />
            </div>
          )}
          {phase === "cancelled" && <p className="text-sm text-muted">Cancelled. Nothing was created or sent. The drafts stay in the canvas.</p>}
          {(phase === "running" || phase === "done") && (<>
            <p className="self-end text-xs text-faint">✓ Confirmed all 3 · Sarah · just now</p>
            <div className="flex flex-col gap-2.5 max-w-[95%]"><Tag />
              <Plan title="Doing it now" steps={[{ t: "Created APP-0163" }, { t: "Created quote Q-0163" }, { t: "Sent email and text to Hannah", s: "Delivered just now" }]} progress={run} />
              {phase === "done" && <p className="text-[15px] leading-[23px]">All done. I&apos;ll let you know when Hannah opens it and when she pays, and I&apos;ve put her April deadline on your desk.</p>}
            </div>
          </>)}
          {extra.map((e, i) => <div key={i} className="flex flex-col gap-4"><Me>{e.q}</Me><div className="flex flex-col gap-2 max-w-[95%]"><Tag /><p className="text-[15px] leading-[23px]">{e.a}</p></div></div>)}
        </div>
      </ChatFrame>
      <Canvas hidden={pane !== "canvas"} tabs={phase === "done" ? ["Summary", "Email sent", "Application record"] : ["Email draft", "Quote £2,150", "Application record"]} active={tab} onTab={setTab}
        status={phase === "done" ? <Chip tone="ok" dot>Completed</Chip> : <Chip tone="info" dot>Draft · v{warm ? 3 : 2}</Chip>}
        footer={phase !== "done" ? <div className="px-4 py-3 border-t border-line bg-[#FAFAFC] flex flex-wrap justify-between items-center gap-2.5"><span className="text-xs text-faint">Sources: call notes 1 Dec, enquiry form, price list v3</span><Button size="sm">Copy</Button></div> : undefined}>
        {phase === "done" && tab === 0 ? (
          <div className="flex flex-col gap-3.5">
            <div className="flex gap-3 items-center"><span className="size-11 rounded-full bg-ok-bg flex items-center justify-center"><Check className="size-5 text-ok" strokeWidth={2.6} /></span><div><p className="text-lg font-semibold">Done: 3 actions</p><p className="text-[13px] text-muted">Confirmed by Sarah Ahmed · logged in the audit trail</p></div></div>
            {[[PenLine, "Application APP-0163 created", "Kirkstall Youth Trust · Sarah Ahmed", "Created", "ok", "/admin/applications/app-0163"], [FileText, "Quote Q-0163 created", "£2,150 · valid 14 days", "Created", "ok", "/admin/quotes"], [Mail, "Email and text sent to Hannah", "Delivered just now", "Sent", "info", "/admin/applications/app-0163/send-quote"]].map(([I, t, s, st, k, h]) => { const Icon = I as typeof Mail; return (
              <div key={t as string} className="flex gap-3 items-center p-3 border border-line rounded-xl"><span className="size-8 rounded-lg bg-soft flex items-center justify-center flex-none"><Icon className="size-4 text-muted" /></span><div className="flex-1"><p className="text-sm font-semibold">{t as string}</p><p className="text-xs text-faint">{s as string}</p></div><Chip tone={k as "ok"} dot>{st as string}</Chip><Link href={h as string} className="text-[13px] font-semibold text-navy">Open</Link></div>
            ); })}
            <div className="flex gap-2.5 items-center p-3 rounded-[10px] bg-warn-bg text-[13px] text-[#6B4A00]"><Undo2 className="size-4" /><span className="flex-1">Undo the record and quote for the next 24 hours.</span><button className="font-semibold">Undo</button></div>
            <p className="text-[13px] font-semibold text-muted">Assist will also</p>
            {["Remind Hannah in 3 days if she hasn't paid", "Tell you when the deposit lands", "Add the April deadline to your desk"].map((t) => <p key={t} className="flex gap-2.5 items-center text-sm"><Calendar className="size-4 text-muted" />{t}</p>)}
          </div>
        ) : tab === 1 && phase !== "done" ? (
          <div className="flex flex-col gap-3 text-sm">{[["CIO registration, Charity Commission", "£2,000"], ["Safeguarding policy (youth work)", "£150"]].map(([a, b]) => <div key={a} className="flex justify-between"><span className="text-muted">{a}</span><span className="tabular">{b}</span></div>)}<div className="flex justify-between pt-2 border-t border-line font-semibold"><span>Total, fixed</span><span>&pound;2,150</span></div><p className="text-muted">Plan: &pound;600 deposit, then 2 &times; &pound;775. Valid 14 days.</p></div>
        ) : tab === 2 ? (
          <div className="flex flex-col gap-2 text-sm">{[["Client", "Hannah Price, Chair"], ["Charity", "Kirkstall Youth Trust"], ["Regulator", "Charity Commission"], ["Structure", "CIO (Foundation)"], ["Case manager", "Sarah Ahmed"], ["Referred by", "CVS West Yorkshire (15%)"], ["Priority", "Deadline: April"]].map(([a, b]) => <div key={a} className="flex justify-between gap-3 py-1.5 border-b border-line"><span className="text-muted">{a}</span><span className="font-medium text-right">{b}</span></div>)}</div>
        ) : (
          <div className="flex flex-col gap-2.5 text-sm">
            <div className="grid grid-cols-[70px_1fr] gap-x-2.5 gap-y-1.5 pb-3 border-b border-line"><span className="text-faint">To</span><span>Hannah Price &lt;hannah@kirkstallyouth.org&gt;</span><span className="text-faint">Cc</span><span>CVS West Yorkshire (referring partner)</span><span className="text-faint">Subject</span><span className="font-semibold">Your quote to register Kirkstall Youth Trust</span></div>
            <div contentEditable suppressContentEditableWarning className="text-[15px] leading-[25px] outline-none rounded-lg focus:ring-2 focus:ring-navy/15 p-1 -m-1" key={String(warm)}>
              <p className="mb-3">Hi Hannah,</p><p className="mb-3">{msg} The price is <strong>&pound;2,150</strong>, including the <mark className="bg-tint px-1 rounded">safeguarding policy you&apos;ll need for youth work</mark>.</p><p className="mb-3">You can pay in three parts, starting with &pound;600. And with your funder&apos;s April deadline in mind, we&apos;ve marked your application as a priority.</p><p className="mb-3">The button below takes you straight to your portal. No password needed.</p><p>Sarah</p>
            </div>
            <div className="flex items-center gap-2 pt-2.5 border-t border-dashed border-line"><LogoMark size={18} /><span className="text-xs text-faint">Click the text to edit it directly, or ask Assist in the chat.</span></div>
          </div>
        )}
      </Canvas>
    </>
  );
}

function ChaseThread({ pane }: { pane: "chat" | "canvas" }) {
  const [sel, setSel] = useState([true, true, false]);
  const [msgs, setMsgs] = useState(CHASE.map((c) => c.m));
  const [state, setState] = useState<"" | "sent" | "scheduled" | "cancelled">("");
  const [extra, setExtra] = useState<{ q: string; a: string }[]>([]);
  const n = sel.filter(Boolean).length;
  const send = (q: string) => {
    if (q.toLowerCase().includes("deadline")) { setMsgs(msgs.map((m, i) => (i === 0 ? m.replace("reply to the Commission.", "reply before the Commission's deadline on 10 December.") : m))); setExtra((x) => [...x, { q, a: "Done. I've updated Amina's message in the canvas." }]); }
    else if (q.toLowerCase().includes("schedule")) { setState("scheduled"); setExtra((x) => [...x, { q, a: `Scheduled ${n} reminders for 9am Monday.` }]); }
    else setExtra((x) => [...x, { q, a: "Got it. Have a look at the canvas and confirm when you're happy." }]);
  };
  return (
    <>
      <ChatFrame hidden={pane !== "chat"} title="Chase everyone waiting 5+ days" composer={<Composer chips={["Mention Amina's 10 Dec deadline", "Schedule for Monday instead", "Only Northside"]} onSend={send} />}>
        <Me>chase everyone waiting more than 5 days</Me>
        <div className="flex flex-col gap-2.5 max-w-[95%]"><Tag />
          <p className="text-[15px] leading-[23px]">3 people have been waiting on something for 5 days or more. I&apos;ve drafted a short, friendly reminder for each in the canvas.</p>
          <p className="text-[15px] leading-[23px]">I&apos;ve left <strong>Peter Shaw</strong> unticked: he had an automatic reminder yesterday, so another today might feel pushy.</p>
          {!state && <ConfirmCard title={`Assist wants to send ${n} email${n === 1 ? "" : "s"}`} primary={`Send ${n} now`} note="Sent from sarah@ascentethical.co.uk. Replies land in Messages."
            items={CHASE.filter((_, i) => sel[i]).map((c) => [Mail, <>{c.n} · {c.w.split(" · ")[0]}</>])} onConfirm={() => setState("sent")} onCancel={() => setState("cancelled")} />}
          {state === "sent" && <p className="text-sm font-semibold text-ok">✓ Sent {n} reminders. I&apos;ll tell you when they reply.</p>}
          {state === "cancelled" && <p className="text-sm text-muted">Cancelled. Nothing was sent.</p>}
        </div>
        {extra.map((e, i) => <div key={i} className="flex flex-col gap-4"><Me>{e.q}</Me><div className="flex flex-col gap-2 max-w-[95%]"><Tag /><p className="text-[15px]">{e.a}</p></div></div>)}
      </ChatFrame>
      <Canvas hidden={pane !== "canvas"} tabs={["Reminders (3)", "Who's waiting"]} active={0} onTab={() => {}} status={state === "sent" ? <Chip tone="ok" dot>Sent</Chip> : state === "scheduled" ? <Chip tone="info" dot>Scheduled Mon 9am</Chip> : <Chip tone="warn" dot>Needs your OK</Chip>}
        footer={!state ? <div className="px-4 py-3 border-t border-line bg-[#FAFAFC] flex flex-wrap justify-between items-center gap-2.5"><span className="text-[13px] text-muted">{n} of 3 selected</span><span className="flex gap-2"><Button size="sm" onClick={() => setState("scheduled")}>Schedule for 9am Monday</Button><Button size="sm" variant="primary" onClick={() => setState("sent")}>Send {n} now</Button></span></div> : undefined}>
        <div><p className="text-[17px] font-semibold">3 reminders drafted</p><p className="text-[13px] text-muted">By email, from you, signed &ldquo;Sarah&rdquo;. Edit any message before sending.</p></div>
        {CHASE.map((c, i) => (
          <div key={c.n} className="flex gap-3 items-start pt-3.5 border-t border-line">
            <button role="checkbox" aria-checked={sel[i]} aria-label={`Include ${c.n}`} onClick={() => setSel(sel.map((x, j) => (j === i ? !x : x)))} className={cx("size-5 rounded-md flex-none mt-1 flex items-center justify-center", sel[i] ? "bg-navy" : "border-[1.5px] border-line-strong")}>{sel[i] && <Check className="size-3 text-white" strokeWidth={3} />}</button>
            <Avatar name={c.n} color={c.c} size={32} />
            <div className="flex-1 min-w-0 flex flex-col gap-1.5">
              <div className="flex flex-wrap justify-between gap-2"><span className="text-sm font-semibold">{c.n}</span><Chip tone="warn">waiting {c.d}</Chip></div>
              <span className="text-xs text-faint">{c.w}</span>
              <textarea aria-label={`Message to ${c.n}`} value={msgs[i]} onChange={(e) => setMsgs(msgs.map((m, j) => (j === i ? e.target.value : m)))} rows={3} className="rounded-[10px] bg-[#FAFAFF] border border-[#ECE9F8] p-2.5 text-sm leading-[21px]" />
              {!sel[i] && <span className="text-xs text-warn">Unticked: Peter already got an automatic reminder yesterday.</span>}
            </div>
          </div>
        ))}
      </Canvas>
    </>
  );
}
