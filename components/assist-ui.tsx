"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Send, Sparkles, X } from "lucide-react";
import { Avatar, Button, cx } from "./ui";

export function CommandBar() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); } if (e.key === "Escape") setOpen(false); };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey); window.addEventListener("open-command", onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("open-command", onOpen); };
  }, []);
  if (!open) return null;
  const go = (href: string) => { setOpen(false); setQ(""); router.push(href); };
  const actions = [["Chase everyone waiting more than 5 days", "Assist will draft reminders for you to approve", "/admin/assist?t=chase"], ["Set up a new client from my call notes", "Plan, draft and confirm in the workspace", "/admin/assist"]];
  const jumps = [["Applications waiting on client", "/admin/applications"], ["Northside Community Food Bank", "/admin/applications/app-0142"], ["Inbox", "/admin/inbox"], ["Enquiries", "/admin/enquiries"]];
  const filtered = jumps.filter(([t]) => !q || t.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="fixed inset-0 z-[80] bg-ink/45 flex justify-center items-start p-4 pt-20" onClick={() => setOpen(false)}>
      <div role="dialog" aria-modal="true" aria-label="Command bar" className="w-full max-w-[640px] bg-white rounded-2xl shadow-pop overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={(e) => { e.preventDefault(); go(q.toLowerCase().includes("chase") ? "/admin/assist?t=chase" : "/admin/assist"); }} className="flex gap-3 items-center px-4 py-3.5 border-b border-line">
          <Sparkles className="size-5 text-purple" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} aria-label="Ask Assist or search" placeholder="Ask Assist or search… e.g. chase everyone waiting more than 5 days" className="flex-1 outline-none text-[17px]" />
          <kbd className="text-[11px] text-muted border border-line rounded px-1.5">esc</kbd>
        </form>
        <div className="p-2.5">
          <p className="mx-3 my-1.5 text-[11px] font-semibold uppercase tracking-[.08em] text-faint">Assist can do this</p>
          {actions.map(([t, s, h], i) => <button key={t} onClick={() => go(h)} className={cx("w-full flex gap-3 items-center px-3 py-2.5 rounded-[10px] text-left hover:bg-tint-2", i === 0 && "bg-tint-2")}><span className={cx("size-[30px] rounded-lg flex items-center justify-center flex-none", i === 0 ? "bg-navy" : "bg-soft")}><Sparkles className={cx("size-4", i === 0 ? "text-white" : "text-muted")} /></span><span><span className="block text-sm font-semibold">{t}</span><span className="text-xs text-faint">{s}</span></span></button>)}
          <p className="mx-3 mt-3 mb-1 text-[11px] font-semibold uppercase tracking-[.08em] text-faint">Jump to</p>
          {filtered.map(([t, h]) => <button key={t} onClick={() => go(h)} className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-soft">{t}</button>)}
        </div>
        <div className="px-4 py-2.5 border-t border-line bg-[#FAFAFC] text-xs text-faint flex gap-4"><span>↵ to run</span><span>Nothing is sent without your approval</span></div>
      </div>
    </div>
  );
}

export function AssistPanelButton() {
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState<string[]>([]);
  return (
    <>
      <Button onClick={() => setOpen(true)}><Sparkles className="size-4 text-purple" />Ask Assist</Button>
      {open && (
        <div className="fixed inset-0 z-[75] bg-ink/25" onClick={() => setOpen(false)}>
          <aside aria-label="Assist" className="absolute right-0 top-0 bottom-0 w-full max-w-[400px] bg-white border-l border-line shadow-[-12px_0_32px_rgba(16,24,40,.12)] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="px-4 py-3.5 border-b border-line flex gap-2.5 items-center"><span className="size-[30px] rounded-[9px] flex items-center justify-center" style={{ background: "linear-gradient(135deg, #4B3BB0, #EE6A4C)" }}><Sparkles className="size-4 text-white" /></span><div className="flex-1"><p className="font-semibold">Assist</p><p className="text-xs text-faint">Knows this application: answers, documents, messages</p></div><button aria-label="Close" onClick={() => setOpen(false)}><X className="size-5 text-muted" /></button></div>
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3.5">
              <div className="self-end max-w-[85%] bg-navy text-white px-3.5 py-2.5 rounded-[14px_14px_4px_14px] text-sm">Is anything stopping us submitting this week?</div>
              <div className="flex flex-col gap-2.5 text-sm leading-[22px]">
                <span className="text-xs font-semibold text-purple inline-flex items-center gap-1.5"><Sparkles className="size-3.5" />Assist</span>
                <p>Two things, both small:</p>
                <ol className="list-decimal pl-5 flex flex-col gap-1.5"><li><strong>Income doesn&apos;t match.</strong> Intake says &pound;18,000, projections show &pound;11,000. <Link href="intake" className="text-navy underline">Intake answers</Link></li><li><strong>Peter Shaw&apos;s proof of address</strong> was rejected as blurry on 24 Nov. <Link href="documents" className="text-navy underline">Documents</Link></li></ol>
                <p>Everything else on the compliance checklist passes. If both are fixed by Tuesday, you can submit on Wednesday.</p>
                <div className="flex flex-wrap gap-1.5"><Button size="sm" href="/admin/assist">Draft message to Amina</Button><Button size="sm" href="/admin/assist?t=chase">Chase Peter</Button></div>
                <p className="text-xs text-faint">Sources: intake answers, Financial projections.xlsx, documents, compliance checklist v2.1</p>
              </div>
              {asked.map((q, i) => <div key={i} className="flex flex-col gap-2"><div className="self-end max-w-[85%] bg-navy text-white px-3.5 py-2.5 rounded-[14px_14px_4px_14px] text-sm">{q}</div><p className="text-sm"><span className="block text-xs font-semibold text-purple mb-1">Assist</span>Northside is a CIO (Foundation) with 4 trustees, in compliance review, £600 of £2,000 paid. Waiting on the opening hours answer and the grant letter.</p></div>)}
            </div>
            <div className="p-3.5 border-t border-line flex flex-col gap-2.5">
              <div className="flex flex-wrap gap-1.5">{["Summarise this application", "What's the client waiting on?"].map((t) => <button key={t} onClick={() => setAsked([...asked, t])} className="px-2.5 py-1.5 rounded-full border border-lilac bg-[#FAFAFF] text-xs font-semibold text-purple">{t}</button>)}</div>
              <div className="flex gap-2 items-center rounded-xl border border-line pl-3 pr-1.5 py-1.5"><span className="flex-1 text-sm text-faint">Ask about this application…</span><span className="size-8 rounded-lg bg-navy flex items-center justify-center"><Send className="size-3.5 text-white" /></span></div>
              <p className="text-[11px] text-faint">Assist can make mistakes. Check before you send anything.</p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
export { Avatar };
