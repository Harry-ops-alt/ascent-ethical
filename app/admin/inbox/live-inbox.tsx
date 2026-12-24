"use client";
import Link from "next/link";
import { ArrowLeft, Inbox as InboxIcon } from "lucide-react";
import { Chip, EmptyState, PageHead, cx } from "@/components/ui";
import { Thread } from "@/components/live/thread";
import type { ThreadMessage } from "@/lib/server/messages";

export type Conversation = { appId: string; org: string; ref: string; colour: string; initials: string; manager: string | null; mine: boolean; unread: number; lastAt: string; lastBody: string; lastWho: string; waiting: boolean };

function when(d: string) {
  const t = new Date(d), now = new Date();
  const sameDay = t.toDateString() === now.toDateString();
  return new Intl.DateTimeFormat("en-GB", sameDay ? { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" } : { day: "numeric", month: "short", timeZone: "Europe/London" }).format(t);
}

export function LiveInbox({ convos, show, selected, thread, me, canPost }: { convos: Conversation[]; show: "mine" | "waiting" | "all"; selected: string | null; thread: ThreadMessage[]; me: string; canPost: boolean }) {
  const filters = [
    { k: "mine", label: "Mine", n: convos.filter((c) => c.mine).length },
    { k: "waiting", label: "Waiting for a reply", n: convos.filter((c) => c.waiting).length },
    { k: "all", label: "All", n: convos.length },
  ] as const;
  const list = convos.filter((c) => show === "all" || (show === "mine" ? c.mine : c.waiting));
  const open = convos.find((c) => c.appId === selected);
  const q = (k: string, app?: string) => `/admin/inbox?show=${k}${app ? `&app=${app}` : ""}`;
  return (
    <>
      <PageHead title="Inbox" sub="Every client conversation in one place. Unread first. Reply right here." />
      <div className="flex flex-wrap gap-2">{filters.map((f) => <Link key={f.k} href={q(f.k, selected ?? undefined)} aria-current={show === f.k ? "page" : undefined} className={cx("h-9 px-3.5 inline-flex items-center rounded-lg text-sm font-semibold", show === f.k ? "bg-navy text-white" : "bg-white border border-line")}>{f.label} ({f.n})</Link>)}</div>
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[360px_minmax(0,1fr)] gap-5 items-start">
        <section className={cx("bg-white border border-line rounded-card shadow-card overflow-hidden", open && "max-lg:hidden")}>
          {list.length === 0 && <div className="p-5"><EmptyState icon={<InboxIcon className="size-6" />} title={show === "waiting" ? "Nobody's waiting for a reply" : "No conversations yet"} text="When a client sends a message, it appears here." /></div>}
          {list.map((c) => (
            <Link key={c.appId} href={q(show, c.appId)} className={cx("flex gap-3 px-4 py-3.5 border-t first:border-t-0 border-line hover:bg-[#FAFAFC]", c.appId === selected && "bg-tint-2 shadow-[inset_3px_0_0_#1E1850]")}>
              <span className={cx("size-2 rounded-full mt-3 flex-none", c.unread ? "bg-coral" : "bg-transparent")} aria-hidden />
              <span className="size-9 rounded-[9px] text-white text-xs font-semibold flex items-center justify-center flex-none" style={{ background: c.colour }}>{c.initials}</span>
              <span className="flex-1 min-w-0">
                <span className="flex justify-between gap-2"><span className={cx("truncate", c.unread ? "font-bold" : "font-semibold")}>{c.org}</span><span className={cx("text-xs whitespace-nowrap", c.unread ? "text-ink font-semibold" : "text-faint")}>{when(c.lastAt)}</span></span>
                <span className={cx("block text-sm truncate", c.unread ? "text-ink" : "text-muted")}>{c.lastWho}: {c.lastBody}</span>
                <span className="flex flex-wrap gap-1.5 mt-1">{c.unread > 0 && <Chip tone="bad">{c.unread} unread</Chip>}{c.waiting && <Chip tone="warn">Waiting for reply</Chip>}<Chip>{c.manager ?? "No case manager"}</Chip></span>
              </span>
            </Link>
          ))}
        </section>
        {open ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0"><Link href={q(show)} aria-label="Back to the list" className="lg:hidden size-9 rounded-[10px] border border-line flex items-center justify-center"><ArrowLeft className="size-4" /></Link><div className="min-w-0"><p className="font-semibold truncate">{open.org}</p><p className="text-xs text-faint">{open.ref}</p></div></div>
              <Link href={`/admin/applications/${open.appId}`} className="text-sm font-semibold text-navy whitespace-nowrap">Open application →</Link>
            </div>
            <Thread key={open.appId} appId={open.appId} messages={thread} me={me} side="staff" canPost={canPost} canNote={canPost} emptyText="No messages yet." />
          </div>
        ) : <section className="max-lg:hidden bg-white border border-line rounded-card shadow-card p-10 text-center text-muted">Choose a conversation to read and reply.</section>}
      </div>
    </>
  );
}
