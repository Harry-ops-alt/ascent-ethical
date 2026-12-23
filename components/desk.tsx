"use client";
import { useSession } from "./session-provider";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Sparkles, Check } from "lucide-react";
import { Avatar, Button, Chip, OpenDot, Panel, cx, type Tone } from "./ui";

export function AssistTag({ children = "Prepared by Assist" }: { children?: ReactNode }) {
  return <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple"><Sparkles className="size-3.5" />{children}</span>;
}

/** Today in UK time, and "Good morning / afternoon / evening" to match. */
function ukNow() {
  const now = new Date();
  const date = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/London" }).format(now).replace(",", "");
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Europe/London" }).format(now));
  return { date, part: hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening" };
}

export function Greeting({ name, sub, search = true }: { name: string; sub: string; search?: boolean }) {
  const session = useSession();
  // Signed in for real: the person's own first name and today's date. The prototype keeps its sample day.
  const live = session ? ukNow() : null;
  const shown = session ? session.name.split(/[\s.@]/)[0].replace(/^./, (c) => c.toUpperCase()) : name;
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div>
        <p className="text-[13px] text-faint" suppressHydrationWarning>{live ? live.date : "Saturday 12 December"}</p>
        <h1 className="text-[26px] leading-[34px] sm:text-[30px] sm:leading-[38px] font-semibold tracking-[-0.02em]" suppressHydrationWarning>Good {live ? live.part : "evening"}, {shown}</h1>
        <p className="mt-0.5 text-[15px] text-muted">{sub}</p>
      </div>
      {search && (
        <button type="button" onClick={() => window.dispatchEvent(new Event("open-command"))} className="hidden md:flex items-center gap-2.5 h-10 w-[340px] text-left px-3 rounded-[10px] border border-line bg-white shadow-card text-sm text-faint">
          <Sparkles className="size-4 text-purple" /><span className="flex-1">Ask Assist or search…</span>
          <kbd className="text-[11px] text-muted border border-line rounded px-1.5">⌘K</kbd>
        </button>
      )}
    </div>
  );
}

export function Brief({ children, links }: { children: ReactNode; links: { label: string; href: string }[] }) {
  return (
    <section className="rounded-[14px] p-5 sm:p-6 border border-[#E4E0F5] flex flex-col gap-3" style={{ background: "linear-gradient(135deg, #F5F4FB 0%, #FFF1EC 100%)" }}>
      <div className="flex items-center justify-between gap-3"><AssistTag>Your brief from Assist</AssistTag><span className="text-xs text-faint">Updated 08:00</span></div>
      <p className="text-[17px] leading-7 sm:text-lg">{children}</p>
      <div className="flex flex-wrap gap-2">
        {links.map((l) => <Link key={l.label} href={l.href} className="px-3 py-1.5 rounded-full bg-white border border-lilac text-[13px] font-semibold text-navy">{l.label} →</Link>)}
      </div>
    </section>
  );
}

export type DoItem = { title: string; context: string; why: string; chip: [string, Tone]; action: string; href: string; primary?: boolean };
export function DoNow({ items, title = "Do now" }: { items: DoItem[]; title?: string }) {
  const [done, setDone] = useState<string[]>([]);
  return (
    <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4">
        <h2 className="text-[17px] font-semibold">{title} <span className="text-faint font-medium">{items.length - done.length}</span></h2>
        <span className="text-[13px] text-muted">Ranked by urgency</span>
      </div>
      {items.map((it) => {
        const isDone = done.includes(it.title);
        return (
          <div key={it.title} className="flex flex-wrap sm:flex-nowrap items-center gap-3.5 px-5 py-3.5 border-t border-line">
            <button aria-label={isDone ? "Mark as not done" : "Mark as done"} onClick={() => setDone((d) => (isDone ? d.filter((x) => x !== it.title) : [...d, it.title]))}
              className={cx("size-[18px] rounded-[5px] flex-none flex items-center justify-center", isDone ? "bg-ok" : "border-[1.5px] border-line-strong")}>
              {isDone && <Check className="size-3 text-white" strokeWidth={3} />}
            </button>
            <div className="flex-1 min-w-0">
              <p className={cx("font-semibold text-[15px]", isDone && "line-through text-faint")}>{it.title}</p>
              <p className="text-[13px] text-muted">{it.context} · <span className="text-faint">{it.why}</span></p>
            </div>
            <Chip tone={it.chip[1]}>{it.chip[0]}</Chip>
            <Button size="sm" variant={it.primary ? "primary" : "secondary"} href={it.href}>{it.action}</Button>
          </div>
        );
      })}
      {items.length === done.length && <p className="px-5 py-6 border-t border-line text-center text-[15px]"><strong>You&apos;re all clear.</strong> <span className="text-muted">Nice work.</span></p>}
      <Link href="/admin/applications" className="block px-5 py-3 border-t border-line text-sm font-semibold text-navy">See all tasks</Link>
    </section>
  );
}

export type ReadyItem = { id: string; title: string; context: string; body: ReactNode; confidence: "High" | "Medium" };
export function ReadyForYou({ items, saved }: { items: ReadyItem[]; saved?: string }) {
  const [state, setState] = useState<Record<string, "approved" | "dismissed">>({});
  return (
    <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div>
          <h2 className="text-[17px] font-semibold">Ready for you <span className="text-faint font-medium">{items.filter((i) => !state[i.id]).length}</span></h2>
          <p className="text-[13px] text-muted">Assist did these overnight. Nothing is sent until you approve.</p>
        </div>
        {saved && <AssistTag>Saved you {saved}</AssistTag>}
      </div>
      {items.map((it) => (
        <div key={it.id} className="px-5 py-4 border-t border-line flex flex-col gap-2.5">
          <div className="flex justify-between gap-3">
            <div><p className="font-semibold text-[15px]">{it.title}</p><p className="text-[13px] text-muted">{it.context}</p></div>
            <Chip tone={it.confidence === "High" ? "ok" : "warn"}>{it.confidence} confidence</Chip>
          </div>
          <div className="rounded-[10px] bg-[#FAFAFF] border border-[#ECE9F8] px-3.5 py-3 text-sm leading-[22px]">{it.body}</div>
          {state[it.id] ? (
            <p className={cx("text-sm font-semibold", state[it.id] === "approved" ? "text-ok" : "text-muted")}>
              {state[it.id] === "approved" ? "✓ Approved and sent. Logged in the audit trail." : "Dismissed."}{" "}
              <button className="text-navy underline" onClick={() => setState((s) => { const n = { ...s }; delete n[it.id]; return n; })}>Undo</button>
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="primary" onClick={() => setState((s) => ({ ...s, [it.id]: "approved" }))}>Approve</Button>
              <Button size="sm" href="/admin/assist">Edit</Button>
              <Button size="sm" onClick={() => setState((s) => ({ ...s, [it.id]: "dismissed" }))}>Dismiss</Button>
            </div>
          )}
        </div>
      ))}
    </section>
  );
}

export function Waiting({ rows }: { rows: { what: string; who: string; color: string; since: string }[] }) {
  const [nudged, setNudged] = useState<string[]>([]);
  return (
    <Panel title="Waiting on others" action="All">
      {rows.map((r) => (
        <div key={r.what} className="flex items-center gap-3">
          <Avatar name={r.who} color={r.color} size={30} />
          <div className="flex-1 min-w-0"><p className="text-sm font-semibold">{r.what}</p><p className="text-xs text-faint">{r.who} · {r.since}</p></div>
          {nudged.includes(r.what) ? <span className="text-[13px] text-ok font-semibold">Nudged ✓</span> : <button onClick={() => setNudged((n) => [...n, r.what])} className="text-[13px] font-semibold text-navy">Nudge</button>}
        </div>
      ))}
    </Panel>
  );
}

export function ComingUp({ rows }: { rows: { when: string; what: string; sub: string; color: string }[] }) {
  return (
    <Panel title="Coming up">
      <ol className="flex flex-col gap-3">
        {rows.map((r) => (
          <li key={r.what} className="flex items-start gap-3">
            <span className="w-11 flex-none text-xs font-semibold text-muted pt-0.5 tabular">{r.when}</span>
            <span className="w-[3px] self-stretch rounded" style={{ background: r.color }} />
            <span className="flex-1"><span className="block text-sm font-semibold">{r.what}</span><span className="text-xs text-faint">{r.sub}</span></span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

export function Checklist({ items }: { items: { label: string; done: boolean; href?: string }[] }) {
  return (
    <div>
      {items.map((it) => (
        <div key={it.label} className="flex items-center gap-3.5 px-5 py-3.5 border-t border-line">
          {it.done ? <span className="size-[22px] rounded-full bg-ok flex items-center justify-center flex-none"><Check className="size-3 text-white" strokeWidth={3} /></span> : <OpenDot size={22} />}
          <span className={cx("flex-1 text-[15px]", it.done ? "line-through text-faint" : "font-semibold")}>{it.label}</span>
          {!it.done && it.href && <Button size="sm" variant="primary" href={it.href}>Do it now</Button>}
        </div>
      ))}
    </div>
  );
}
