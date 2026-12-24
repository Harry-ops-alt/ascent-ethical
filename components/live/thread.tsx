"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lock, MessageCircle, Send } from "lucide-react";
import { Avatar, EmptyState, cx } from "@/components/ui";
import { toast } from "@/components/toaster";
import { supabaseBrowser } from "@/lib/supabase/client";
import { markRead, postMessage } from "@/lib/server/message-actions";
import type { ThreadMessage } from "@/lib/server/messages";

const time = (d: string) => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" }).format(new Date(d));
const day = (d: string) => new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/London" }).format(new Date(d));

/**
 * One conversation, for staff or client. New messages arrive live: the database tells the browser
 * a row was added (row-level security still applies), and the page reloads its data.
 */
export function Thread({ appId, messages, me, side, canPost, canNote, emptyText }: { appId: string; messages: ThreadMessage[]; me: string; side: "staff" | "client"; canPost: boolean; canNote: boolean; emptyText: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"reply" | "note">("reply");
  const [draft, setDraft] = useState("");
  const [pending, run] = useTransition();
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const db = supabaseBrowser();
    const ch = db.channel(`messages:${appId}`).on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `application_id=eq.${appId}` }, () => router.refresh()).subscribe();
    return () => { db.removeChannel(ch); };
  }, [appId, router]);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages.length]);
  // Opening the conversation, or a new message arriving while it's open, counts as read.
  const lastId = messages.at(-1)?.id;
  useEffect(() => { markRead(appId).then(() => router.refresh()).catch(() => undefined); }, [appId, lastId, router]);
  const send = () => {
    if (!draft.trim()) return;
    const internal = mode === "note";
    run(async () => { const r = await postMessage(appId, draft, internal); if (r.ok) { setDraft(""); router.refresh(); } else toast(r.message, "info"); });
  };
  const days = messages.map((m) => day(m.at));
  return (
    <section className="bg-white border border-line rounded-card shadow-card overflow-hidden flex flex-col">
      <div className="px-4 py-5 flex flex-col gap-4 min-h-[240px] max-h-[62vh] overflow-y-auto" aria-live="polite">
        {messages.length === 0 && <EmptyState icon={<MessageCircle className="size-5 text-muted" />} title="No messages yet" text={emptyText} />}
        {messages.map((m, i) => {
          const d = days[i]!; const showDay = i === 0 || d !== days[i - 1];
          const mine = m.authorId === me;
          const ours = side === "staff" ? m.fromStaff : !m.fromStaff;
          return (
            <div key={m.id} className="flex flex-col gap-4">
              {showDay && <div className="flex items-center gap-3 text-xs text-faint"><span className="flex-1 h-px bg-line" />{d}<span className="flex-1 h-px bg-line" /></div>}
              {m.internal ? (
                <div className="sm:mx-10 px-3.5 py-2.5 rounded-[10px] bg-[#FFF8E6] border border-dashed border-[#D9B44A] text-sm"><span className="inline-flex items-center gap-1.5 text-xs font-semibold text-warn"><Lock className="size-3" />Internal note · {m.author} · {time(m.at)} · the client can&apos;t see this</span><p className="mt-1 whitespace-pre-line break-words">{m.body}</p></div>
              ) : ours ? (
                <div className="flex gap-2.5 justify-end"><div className="max-w-[78%] flex flex-col items-end gap-1"><span className="text-xs text-faint">{mine ? "You" : m.author} · {time(m.at)}</span><div className="bg-navy text-white px-3.5 py-2.5 rounded-[14px_14px_4px_14px] text-[15px] leading-[23px] whitespace-pre-line break-words">{m.body}</div></div><Avatar name={m.author} size={30} /></div>
              ) : (
                <div className="flex gap-2.5"><Avatar name={m.author} size={30} /><div className="max-w-[78%] flex flex-col gap-1"><span className="text-xs text-faint">{m.author}{side === "staff" ? " (client)" : ""} · {time(m.at)}</span><div className="bg-soft px-3.5 py-2.5 rounded-[14px_14px_14px_4px] text-[15px] leading-[23px] whitespace-pre-line break-words">{m.body}</div></div></div>
              )}
            </div>
          );
        })}
        <div ref={end} />
      </div>
      {canPost ? (
        <div className="border-t border-line p-3 sm:p-4 flex flex-col gap-2.5">
          {canNote && <div role="tablist" className="self-start inline-flex p-[3px] bg-[#EEF0F4] rounded-lg text-[13px] font-semibold">{(["reply", "note"] as const).map((k) => <button key={k} role="tab" aria-selected={mode === k} onClick={() => setMode(k)} className={cx("px-3 py-1 rounded-md", mode === k && "bg-white shadow-card")}>{k === "reply" ? "Reply to client" : "Internal note"}</button>)}</div>}
          <div className="flex gap-2.5 items-end">
            <textarea aria-label={mode === "note" ? "Internal note" : "Write a message"} rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send(); } }} placeholder={mode === "note" ? "Only staff will see this" : "Write a message…"} className={cx("flex-1 rounded-[10px] border px-3 py-2.5 text-[15px] resize-y min-h-[52px]", mode === "note" ? "border-[#D9B44A] bg-[#FFFBEF]" : "border-line")} />
            <button onClick={send} disabled={pending || !draft.trim()} className="h-11 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50"><Send className="size-4" /><span className="hidden sm:inline">{pending ? "Sending…" : mode === "note" ? "Add note" : "Send"}</span></button>
          </div>
          <p className="text-xs text-faint">{mode === "note" ? "Internal notes never reach the client." : side === "staff" ? "The client gets an email with your message. Ctrl or ⌘ + Enter sends." : "Your case manager gets an email. Ctrl or ⌘ + Enter sends."}</p>
        </div>
      ) : <p className="border-t border-line p-4 text-sm text-muted">You can read these messages but not send them.</p>}
    </section>
  );
}
