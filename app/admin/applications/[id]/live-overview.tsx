"use client";
import { useState, useTransition } from "react";
import { ArrowRight, Check, FolderPlus, Mail, MessageSquareText, Phone } from "lucide-react";
import { Avatar, Chip, Field, Input, KeyValue, Panel, Select, Textarea, Tick, cx } from "@/components/ui";
import { toast } from "@/components/toaster";
import { nextStage, stageInfo, stageOrder, type AppStage } from "@/lib/stages";
import type { AppRow } from "@/lib/server/applications";
import { addNote, addTask, setTaskDone, updateApplication } from "./actions";
import { TeamManager } from "@/components/live/team-manager";
import type { PendingInvite, TeamMember } from "@/lib/server/team";

export type TaskRow = { id: string; title: string; owner: string | null; ownerId: string | null; due: string | null; done: string | null; source: string };
export type Activity = { kind: "note" | "stage" | "created"; at: string; who: string; text: string };
type Opt = { value: string; label: string };
type Org = { contact_name: string | null; contact_email: string | null; contact_phone: string | null; contact_role: string | null; income_band: string | null; purpose: string | null } | null;

const fmt = (d: string, time = true) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", ...(time ? { hour: "2-digit", minute: "2-digit" } : {}), timeZone: "Europe/London" }).format(new Date(d));
const roleWords: Record<string, string> = { chair: "Chair", trustee: "Trustee", not_trustee: "Not a trustee" };

function dueChip(t: TaskRow, now: number) {
  if (t.done) return <Chip tone="ok">Done</Chip>;
  if (!t.due) return null;
  const days = Math.ceil((new Date(t.due).getTime() - now) / 86400_000);
  if (days < 0) return <Chip tone="bad">{-days === 1 ? "1 day late" : `${-days} days late`}</Chip>;
  if (days === 0) return <Chip tone="warn">Due today</Chip>;
  return <Chip tone={days <= 2 ? "warn" : "mute"}>Due {fmt(t.due, false)}</Chip>;
}

function Tasks({ appId, tasks, team, canWork, me }: { appId: string; tasks: TaskRow[]; team: Opt[]; canWork: boolean; me: string }) {
  const [adding, setAdding] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const [pending, run] = useTransition();
  const [now] = useState(() => Date.now());
  const open = tasks.filter((t) => !t.done), closed = tasks.filter((t) => t.done);
  const list = showDone ? [...open, ...closed] : open;
  return (
    <Panel title={`Open tasks · ${open.length}`} action={canWork && !adding ? <button onClick={() => setAdding(true)} className="text-[13px] font-semibold text-navy">+ Add task</button> : undefined} bodyClass="!py-1 !gap-0">
      {adding && (
        <form className="py-3 grid sm:grid-cols-[1fr_170px_150px_auto] gap-2.5 items-end border-b border-line" onSubmit={(e) => {
          e.preventDefault(); const fd = new FormData(e.currentTarget); const el = e.currentTarget;
          run(async () => { const r = await addTask(appId, { title: String(fd.get("title") ?? ""), ownerId: String(fd.get("owner") ?? ""), due: String(fd.get("due") ?? "") }); toast(r.message, r.ok ? "ok" : "info"); if (r.ok) { el.reset(); setAdding(false); } });
        }}>
          <Field label="What needs doing?"><Input name="title" autoFocus placeholder="For example chase trustee ID" /></Field>
          <Field label="Who"><Select name="owner" defaultValue={me} options={[{ value: "", label: "Nobody yet" }, ...team]} /></Field>
          <Field label="Due"><Input name="due" type="date" /></Field>
          <div className="flex gap-2"><button disabled={pending} className="h-11 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold disabled:opacity-50">Add</button><button type="button" onClick={() => setAdding(false)} className="h-11 px-2 text-sm text-muted">Cancel</button></div>
        </form>
      )}
      {list.length === 0 && !adding && <p className="py-4 text-sm text-muted">Nothing to do right now.</p>}
      {list.map((t, i) => (
        <div key={t.id} className={cx("flex items-start gap-3 py-3", i && "border-t border-line")}>
          <button disabled={!canWork || pending} aria-label={t.done ? `Reopen ${t.title}` : `Mark ${t.title} as done`} onClick={() => run(async () => { const r = await setTaskDone(appId, t.id, !t.done); toast(r.message, r.ok ? "ok" : "info"); })}
            className={cx("size-[18px] rounded-[5px] mt-0.5 flex-none flex items-center justify-center", t.done ? "bg-ok" : "border-[1.5px] border-line-strong")}>{t.done && <Check className="size-3 text-white" strokeWidth={3} />}</button>
          <div className="flex-1 min-w-0"><p className={cx("text-sm font-medium", t.done && "line-through text-faint")}>{t.title}</p><p className="text-[13px] text-muted">{t.owner ?? "Nobody yet"}{t.source !== "manual" ? " · added automatically" : ""}</p></div>
          {dueChip(t, now)}{t.owner && <Avatar name={t.owner} size={24} />}
        </div>
      ))}
      {closed.length > 0 && <button onClick={() => setShowDone(!showDone)} className="py-3 text-[13px] font-semibold text-navy text-left border-t border-line">{showDone ? "Hide done tasks" : `Show ${closed.length} done`}</button>}
    </Panel>
  );
}

function Stage({ app, canWork }: { app: AppRow; canWork: boolean }) {
  const [pending, run] = useTransition();
  const [next, setNext] = useState(app.next ?? "");
  const n = nextStage(app.stage);
  const move = (stage: string) => run(async () => { const r = await updateApplication(app.id, { stage }); toast(r.message, r.ok ? "ok" : "info"); });
  return (
    <Panel title="Where it is">
      <div className="flex items-center justify-between gap-3"><span className="inline-flex gap-2 items-center font-semibold"><span className="size-2.5 rounded-full" style={{ background: stageInfo(app.stage).colour }} />{app.stageLabel}</span><Chip tone={app.due.tone}>{app.due.label}</Chip></div>
      <p className="text-xs text-faint">In this stage since {fmt(app.stageChangedAt, false)}. Service levels are defaults until Compliance sets them.</p>
      {canWork ? <>
        <Field label="Next step" help="Shown in the list and on the board"><div className="flex gap-2"><Input value={next} onChange={(e) => setNext(e.target.value)} /><button disabled={pending || next === (app.next ?? "")} onClick={() => run(async () => { const r = await updateApplication(app.id, { nextStep: next }); toast(r.message, r.ok ? "ok" : "info"); })} className="h-11 px-3 rounded-[10px] border border-line text-sm font-semibold disabled:opacity-40">Save</button></div></Field>
        {n && <button disabled={pending} onClick={() => move(n)} className="h-10 rounded-[10px] bg-navy text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50">Move to {stageInfo(n).label}<ArrowRight className="size-4" /></button>}
        <Select aria-label="Change stage" value="" onChange={(e) => e.target.value && move(e.target.value)} disabled={pending} options={[{ value: "", label: "Move to another stage…" }, ...[...stageOrder, "refused", "withdrawn"].filter((s) => s !== app.stage).map((s) => ({ value: s, label: stageInfo(s as AppStage).label }))]} />
      </> : app.next && <p className="text-sm">Next: {app.next}</p>}
    </Panel>
  );
}

export function LiveOverview({ app, org, tasks, activity, team, managers, canWork, canReassign, me, clientTeam }: { app: AppRow; org: Org; tasks: TaskRow[]; activity: Activity[]; team: Opt[]; managers: Opt[]; canWork: boolean; canReassign: boolean; me: string; clientTeam: { members: TeamMember[]; invites: PendingInvite[] } }) {
  const [pending, run] = useTransition();
  const [note, setNote] = useState("");
  return (
    <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
      <div className="flex flex-col gap-5">
        <Tasks appId={app.id} tasks={tasks} team={team} canWork={canWork} me={me} />
        <Panel title="Activity">
          {activity.length === 0 && <p className="text-sm text-muted">Nothing yet.</p>}
          <ol>
            {activity.map((e, i) => {
              const Icon = e.kind === "note" ? MessageSquareText : e.kind === "created" ? FolderPlus : ArrowRight;
              return (
                <li key={i} className="relative flex gap-3.5 pb-4">
                  {i < activity.length - 1 && <span className="absolute left-[13px] top-[30px] bottom-0 w-0.5 bg-line" />}
                  <span className="size-7 rounded-full flex items-center justify-center flex-none bg-tint"><Icon className="size-3.5 text-navy" strokeWidth={2.2} /></span>
                  <div className="flex-1 pt-0.5 min-w-0"><p className="text-sm"><strong>{e.who}</strong> {e.kind === "note" ? "added a note" : e.kind === "created" ? "created the application" : `moved it to ${stageInfo(e.text as AppStage)?.label.toLowerCase() ?? e.text}`}</p><p className="text-xs text-faint">{fmt(e.at)}</p>{e.kind === "note" && <p className="mt-2 rounded-lg bg-page px-3 py-2.5 text-[13px] text-muted whitespace-pre-line break-words">{e.text}</p>}</div>
                </li>
              );
            })}
          </ol>
          {canWork && (
            <div className="flex flex-col gap-2 pt-3 border-t border-line">
              <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add an internal note. Only staff see it." aria-label="Internal note" />
              <div><button disabled={pending || !note.trim()} onClick={() => run(async () => { const r = await addNote(app.id, note); toast(r.message, r.ok ? "ok" : "info"); if (r.ok) setNote(""); })} className="h-9 px-3.5 rounded-[10px] border border-line shadow-card text-sm font-semibold disabled:opacity-40">Add note</button></div>
            </div>
          )}
        </Panel>
      </div>
      <div className="flex flex-col gap-5">
        <Stage app={app} canWork={canWork} />
        <Panel title="Client">
          <div className="flex items-center gap-2.5"><Avatar name={org?.contact_name ?? app.org} size={34} /><div><p className="font-semibold">{org?.contact_name ?? "No contact yet"}</p><p className="text-xs text-faint">{org?.contact_role ? roleWords[org.contact_role] : ""}{clientTeam.members.some((m) => m.role === "owner") ? " · in the portal" : clientTeam.invites.length ? " · invited" : " · not invited yet"}</p></div></div>
          {org?.contact_email && <a href={`mailto:${org.contact_email}`} className="text-sm text-navy font-semibold inline-flex gap-2 items-center break-all"><Mail className="size-4 flex-none" />{org.contact_email}</a>}
          {org?.contact_phone && <a href={`tel:${org.contact_phone}`} className="text-sm text-navy font-semibold inline-flex gap-2 items-center"><Phone className="size-4" />{org.contact_phone}</a>}
        </Panel>
        <div className="flex flex-col gap-2"><h2 className="text-[15px] font-semibold px-1">Client team in the portal</h2>
          <TeamManager orgId={app.orgId} members={clientTeam.members} invites={clientTeam.invites} me={me} canManage={canWork} staff compact />
          {canWork && !clientTeam.members.length && !clientTeam.invites.length && org?.contact_email && <p className="text-xs text-faint px-1">Tip: invite {org.contact_name ?? "the lead contact"} ({org.contact_email}) as Owner.</p>}
        </div>
        <Panel title="Details">
          <KeyValue rows={[
            ["Reference", app.ref], ["Structure", app.structure], ["Regulator", app.regulator], ["Package", app.package ?? "Not set"],
            ["Case manager", canReassign
              ? <Select key="cm" aria-label="Case manager" value={app.managerId ?? ""} disabled={pending} onChange={(e) => run(async () => { const r = await updateApplication(app.id, { caseManagerId: e.target.value }); toast(r.message, r.ok ? "ok" : "info"); })} options={managers} className="!h-9" />
              : <span key="cm" className="inline-flex items-center gap-1.5">{app.manager && <Avatar name={app.manager} size={20} />}{app.manager ?? "Nobody yet"}</span>],
            ["Referred by", app.partner ?? "Not a referral"], ["Income", org?.income_band ?? "Not known"], ["Priority", app.priority === "deadline" ? `Deadline${app.deadlineNote ? `: ${app.deadlineNote}` : ""}` : "Normal"], ["Opened", fmt(app.createdAt, false)],
          ]} />
          {org?.purpose && <p className="text-[13px] text-muted border-t border-line pt-3"><strong className="text-ink">What they&apos;ll do:</strong> {org.purpose}</p>}
        </Panel>
        <Panel title="Our guarantees on this application">
          {[["Named case manager", app.manager ? "Yes" : "Not yet"], ["Fee fixed", app.feePence ? `£${(app.feePence / 100).toLocaleString("en-GB")}` : "Once quoted"], ["Regulator questions handled", "Included"], ["Free resubmission if refused", "Included"]].map(([a, b]) => <div key={a} className="flex items-center gap-2.5 text-sm"><Tick /><span className="flex-1">{a}</span><span className="text-muted tabular">{b}</span></div>)}
        </Panel>
      </div>
    </div>
  );
}
