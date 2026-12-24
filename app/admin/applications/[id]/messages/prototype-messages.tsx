"use client";
import { useState } from "react";
import { FileText, Lock } from "lucide-react";
import { Avatar, Button, Chip, Panel, cx } from "@/components/ui";

export function PrototypeMessages() {
  const [mode, setMode] = useState<"reply" | "note">("reply");
  const [items, setItems] = useState<{ note: boolean; text: string }[]>([]);
  const [v, setV] = useState("Thanks Amina, that's perfect. I'll add it to your application today.");
  const Bub = ({ me, who, c, text, t }: { me?: boolean; who: string; c: string; text: string; t: string }) => me ? (
    <div className="flex gap-2.5 justify-end"><div className="max-w-[70%] flex flex-col items-end gap-1"><span className="text-xs text-faint">{who} · {t}</span><div className="bg-navy text-white px-3.5 py-2.5 rounded-[14px_14px_4px_14px] text-sm leading-[21px]">{text}</div></div><Avatar name={who} color={c} size={30} /></div>
  ) : (
    <div className="flex gap-2.5"><Avatar name={who} color={c} size={30} /><div className="max-w-[70%] flex flex-col gap-1"><span className="text-xs text-faint">{who} · {t}</span><div className="bg-soft px-3.5 py-2.5 rounded-[14px_14px_14px_4px] text-sm leading-[21px]">{text}</div></div></div>
  );
  const Note = ({ who, t, text }: { who: string; t: string; text: string }) => <div className="sm:mx-10 px-3.5 py-2.5 rounded-[10px] bg-[#FFF8E6] border border-dashed border-[#D9B44A] text-sm"><span className="inline-flex items-center gap-1.5 text-xs font-semibold text-warn"><Lock className="size-3" />Internal note · {who} · {t} · client can&apos;t see this</span><p className="mt-1">{text}</p></div>;
  return (
    <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_300px] gap-5 items-start">
      <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
        <div className="px-4 py-3.5 border-b border-line flex flex-wrap justify-between items-center gap-3"><div className="flex items-center gap-2"><Avatar name="Amina Khan" color="#C2410C" size={28} /><span className="text-sm"><strong>Amina Khan</strong> <span className="text-muted">and Daniel Okafor (cc)</span></span></div><span className="text-xs text-muted">Usually replies within 4 hours</span></div>
        <div className="px-4 py-5 flex flex-col gap-4">
          <Bub me who="Sarah Ahmed" c="#6D5BD0" t="20 Nov, 09:12" text="Hi Amina, one quick question for the Commission: what days and times is the food bank open to the public?" />
          <div className="flex justify-end"><div className="w-full sm:w-80 rounded-xl border border-line overflow-hidden"><div className="px-3.5 py-3 flex gap-2.5 items-center"><FileText className="size-[18px] text-navy" /><div className="flex-1"><p className="text-sm font-semibold">Document requested</p><p className="text-xs text-muted">Leeds Foundation grant letter</p></div><Chip tone="warn">Due Fri</Chip></div><p className="px-3.5 py-2 bg-[#FAFAFC] border-t border-line text-xs text-faint">Sent by Sarah Ahmed · today, 09:15</p></div></div>
          <Bub who="Amina Khan" c="#C2410C" t="Today, 10:41" text="Sorry for the delay! We run Tues to Sat, 10 till 4, and a Sunday lunch once a month. I'll ask Leeds Foundation for the letter today." />
          <Note who="James Lee" t="10:44" text="Use the community meals phrasing from the template for public benefit." />
          {items.map((it, i) => it.note ? <Note key={i} who="You" t="now" text={it.text} /> : <Bub key={i} me who="Sarah Ahmed" c="#6D5BD0" t="now" text={it.text} />)}
        </div>
        <div className="border-t border-line p-4 flex flex-col gap-2.5">
          <div role="tablist" className="self-start inline-flex p-[3px] bg-[#EEF0F4] rounded-lg text-[13px] font-semibold">{(["reply", "note"] as const).map((m) => <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={cx("px-3 py-1 rounded-md", mode === m && "bg-white shadow-card")}>{m === "reply" ? "Reply to client" : "Internal note"}</button>)}</div>
          <textarea aria-label={mode === "reply" ? "Reply" : "Internal note"} rows={3} value={v} onChange={(e) => setV(e.target.value)} className={cx("rounded-[10px] border px-3 py-2.5 text-sm", mode === "note" ? "border-[#D9B44A] bg-[#FFFBEF]" : "border-line")} />
          <div className="flex flex-wrap justify-between gap-2"><div className="flex flex-wrap gap-2"><Button size="sm">Attach</Button><Button size="sm">Saved replies</Button><Button size="sm">Request a document</Button></div><Button size="sm" variant="primary" onClick={() => { if (v.trim()) { setItems([...items, { note: mode === "note", text: v }]); setV(""); } }}>{mode === "note" ? "Add note" : "Send"}</Button></div>
        </div>
      </section>
      <div className="flex flex-col gap-5">
        <Panel title="Waiting on">{[["Opening hours", "answered", true], ["Grant letter", "due Fri", false], ["Peter Shaw address", "due Mon", false]].map(([t, w, d]) => <div key={t as string} className="flex items-center gap-2.5 text-sm"><span className={cx("size-4 rounded-full flex-none", d ? "bg-ok" : "border-2 border-line-strong")} /><span className="flex-1">{t}</span><span className="text-xs text-faint">{w}</span></div>)}</Panel>
        <Panel title="Saved replies" action="Manage">{["Thanks, added to your application", "Gentle reminder about a document", "We've submitted, here's what's next", "Commission has a question"].map((t) => <button key={t} onClick={() => setV(t + ".")} className="text-left px-2.5 py-2 rounded-lg bg-page text-[13px]">{t}</button>)}</Panel>
      </div>
    </div>
  );
}
