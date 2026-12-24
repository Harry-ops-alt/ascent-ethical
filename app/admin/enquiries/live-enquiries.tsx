"use client";
import { useMemo, useState, useTransition } from "react";
import { Calendar, Inbox, Mail, Phone, Search, X } from "lucide-react";
import { Avatar, Chip, EmptyState, Field, Input, PageHead, Select, StatStrip, Textarea, cx, type Tone } from "@/components/ui";
import { toast } from "@/components/toaster";
import { leadStatuses, sourceLabels, statusLabel } from "@/lib/referral";
import { addEnquiry, updateEnquiry } from "./actions";

export type LeadRow = {
  id: string; name: string; email: string | null; phone: string | null; org: string | null; about: string | null; source: string;
  code: string | null; partnerId: string | null; jurisdiction: string | null; talk: string | null; status: string; notes: string | null;
  staffNotes: string | null; organisationId: string | null; assignedTo: string | null; lostReason: string | null; consultationAt: string | null; createdAt: string; updatedAt: string;
};
type Partner = { id: string; name: string; code: string; active: boolean };
type Opt = { value: string; label: string };

const nationNames: Record<string, string> = { england_wales: "England or Wales", scotland: "Scotland", northern_ireland: "Northern Ireland" };
const colours = ["#1E1850", "#2F6FDB", "#6D5BD0", "#0F766E", "#C2410C", "#1E7A4F"];
const colourFor = (s: string) => colours[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % colours.length];
const toneFor = (s: string) => (leadStatuses.find((x) => x.value === s)?.tone ?? "mute") as Tone;
const fmt = (d: string, time = false) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", ...(time ? { hour: "2-digit", minute: "2-digit" } : {}), timeZone: "Europe/London" }).format(new Date(d));
function ago(d: string) {
  const m = Math.round((Date.now() - new Date(d).getTime()) / 60000);
  if (m < 60) return `${Math.max(m, 1)} min ago`;
  if (m < 60 * 24) return `${Math.round(m / 60)} h ago`;
  return fmt(d);
}

function NewEnquiry({ onDone }: { onDone: (id?: string) => void }) {
  const [pending, start] = useTransition();
  return (
    <form className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-4" onSubmit={(e) => {
      e.preventDefault(); const fd = new FormData(e.currentTarget);
      start(async () => { const r = await addEnquiry(fd); toast(r.message, r.ok ? "ok" : "info"); if (r.ok) onDone(r.id); });
    }}>
      <div className="flex justify-between items-center"><h2 className="text-[15px] font-semibold">Add an enquiry</h2><button type="button" onClick={() => onDone()} aria-label="Close" className="text-faint"><X className="size-4" /></button></div>
      <div className="grid sm:grid-cols-2 gap-3">
        <Field label="Their name"><Input name="name" /></Field>
        <Field label="How did they get in touch?"><Select name="source" options={[{ value: "phone", label: "Phone call" }, { value: "email", label: "Email" }, { value: "event", label: "Event" }, { value: "manual", label: "Other" }]} defaultValue="phone" /></Field>
        <Field label="Email"><Input name="email" type="email" /></Field>
        <Field label="Phone"><Input name="phone" type="tel" /></Field>
        <Field label="Group or charity name"><Input name="org" /></Field>
      </div>
      <Field label="What they told us"><Textarea name="about" rows={3} /></Field>
      <div><button disabled={pending} className="h-10 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold disabled:opacity-50">{pending ? "Adding…" : "Add enquiry"}</button></div>
    </form>
  );
}

function Detail({ e, partners, staff, canEdit, canSetPartner }: { e: LeadRow; partners: Partner[]; staff: Opt[]; canEdit: boolean; canSetPartner: boolean }) {
  const [pending, start] = useTransition();
  const [notes, setNotes] = useState(e.staffNotes ?? "");
  const [losing, setLosing] = useState(false);
  const save = (c: Parameters<typeof updateEnquiry>[1]) => start(async () => { const r = await updateEnquiry(e.id, c); toast(r.message, r.ok ? "ok" : "info"); });
  const partner = partners.find((p) => p.id === e.partnerId);
  const told: [string, React.ReactNode][] = [
    ["Email", e.email ? <a href={`mailto:${e.email}`} className="text-navy font-semibold inline-flex items-center gap-1.5"><Mail className="size-3.5" />{e.email}</a> : "Not given"],
    ["Phone", e.phone ? <a href={`tel:${e.phone}`} className="text-navy font-semibold inline-flex items-center gap-1.5"><Phone className="size-3.5" />{e.phone}</a> : "Not given"],
    ["Where they'll be based", e.jurisdiction ? nationNames[e.jurisdiction] : "Not sure yet"],
    ["How they'd like to talk", e.talk === "phone" ? "Phone call" : e.talk === "video" ? "Video call" : "Not said"],
    ["What they do", e.about || "Not given"],
  ];
  return (
    <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
      <div className="p-5 flex flex-wrap justify-between items-start gap-4 border-b border-line">
        <div className="flex gap-3.5 items-center min-w-0"><Avatar name={e.org || e.name} color={colourFor(e.org || e.name)} size={48} /><div className="min-w-0"><h2 className="text-xl font-semibold">{e.org || e.name}</h2><p className="text-sm text-muted">{e.name} · {sourceLabels[e.source] ?? e.source} · {fmt(e.createdAt, true)}</p></div></div>
        <div className="flex flex-wrap gap-2 items-center">
          {canEdit ? <Select aria-label="Stage" value={e.status} onChange={(ev) => { if (ev.target.value === "lost") setLosing(true); else save({ status: ev.target.value }); }} options={leadStatuses.map((s) => ({ value: s.value, label: s.label }))} className="!h-10 !w-auto" disabled={pending} /> : <Chip tone={toneFor(e.status)} dot>{statusLabel(e.status)}</Chip>}
          {canEdit && <a href={`/admin/applications/new?enquiry=${e.id}`} className="h-10 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold inline-flex items-center">{e.organisationId ? "Open application →" : "Convert to application →"}</a>}
        </div>
      </div>
      {losing && (
        <form className="px-5 py-4 bg-page border-b border-line flex flex-wrap gap-3 items-end" onSubmit={(ev) => { ev.preventDefault(); save({ status: "lost", lostReason: String(new FormData(ev.currentTarget).get("reason") ?? "") }); setLosing(false); }}>
          <Field label="Why isn't it going ahead? (optional)"><Input name="reason" className="min-w-[280px]" placeholder="For example not ready yet, chose someone else" autoFocus /></Field>
          <button className="h-11 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold">Mark as not going ahead</button>
          <button type="button" onClick={() => setLosing(false)} className="h-11 px-3 text-sm font-semibold text-muted">Cancel</button>
        </form>
      )}
      <div className="grid md:grid-cols-2">
        <div className="p-5 md:border-r border-line flex flex-col gap-4">
          <h3 className="text-[15px] font-semibold">What they told us</h3>
          <dl className="flex flex-col gap-3.5">{told.map(([a, b]) => <div key={a}><dt className="text-xs uppercase tracking-[.06em] text-faint">{a}</dt><dd className="text-[15px] whitespace-pre-line break-words">{b}</dd></div>)}</dl>
          <div className="rounded-xl border border-line p-3.5 flex flex-col gap-2">
            <p className="text-xs uppercase tracking-[.06em] text-faint">Partner</p>
            {partner ? <p className="text-[15px]"><strong>{partner.name}</strong> <span className="text-muted">· code {partner.code}</span></p> : <p className="text-[15px] text-muted">No partner{e.code ? `. They typed "${e.code}", which doesn't match.` : ""}</p>}
            {canSetPartner && <Select aria-label="Partner" value={e.partnerId ?? ""} onChange={(ev) => save({ partnerId: ev.target.value || null })} options={[{ value: "", label: "No partner" }, ...partners.filter((p) => p.active || p.id === e.partnerId).map((p) => ({ value: p.id, label: `${p.name} (${p.code})` }))]} className="!h-9" disabled={pending} />}
          </div>
          {e.notes && <p className="text-[13px] text-muted">{e.notes}</p>}
          {e.status === "lost" && e.lostReason && <p className="text-[13px] text-muted">Not going ahead: {e.lostReason}</p>}
        </div>
        <div className="p-5 flex flex-col gap-4">
          {e.consultationAt && <div className="flex gap-3 items-center p-3.5 rounded-xl bg-tint"><span className="size-10 rounded-[10px] bg-navy flex items-center justify-center flex-none"><Calendar className="size-[18px] text-white" /></span><div><p className="font-semibold">Consultation {fmt(e.consultationAt, true)}</p><p className="text-[13px] text-muted">{e.talk === "phone" ? "Phone call" : "Video call"} · 30 min</p></div></div>}
          <Field label="Looked after by">{canEdit ? <Select value={e.assignedTo ?? ""} onChange={(ev) => save({ assignedTo: ev.target.value || null })} options={[{ value: "", label: "Nobody yet" }, ...staff]} disabled={pending} /> : <p>{staff.find((s) => s.value === e.assignedTo)?.label ?? "Nobody yet"}</p>}</Field>
          <h3 className="text-[15px] font-semibold">Consultation notes</h3>
          <Textarea rows={7} value={notes} onChange={(ev) => setNotes(ev.target.value)} placeholder="What you learned on the call: structure, regulator, trustees, deadlines, how they'd like to pay." disabled={!canEdit} aria-label="Consultation notes" />
          {canEdit && <div><button type="button" disabled={pending || notes === (e.staffNotes ?? "")} onClick={() => save({ staffNotes: notes })} className="h-10 px-4 rounded-[10px] border border-line shadow-card text-sm font-semibold disabled:opacity-50">Save notes</button></div>}
        </div>
      </div>
    </section>
  );
}

export function LiveEnquiries({ rows, selected, partners, staff, canEdit, canSetPartner }: { rows: LeadRow[]; selected: string | null; partners: Partner[]; staff: Opt[]; canEdit: boolean; canSetPartner: boolean }) {
  const [sel, setSel] = useState(selected);
  const [q, setQ] = useState("");
  const [show, setShow] = useState<"open" | "all">("open");
  const [adding, setAdding] = useState(false);
  const list = useMemo(() => rows.filter((r) => (show === "all" || !["won", "lost"].includes(r.status)) && (!q || [r.name, r.org, r.email, r.phone].some((v) => v?.toLowerCase().includes(q.toLowerCase())))), [rows, q, show]);
  const e = rows.find((x) => x.id === sel) ?? list[0];
  const [week] = useState(() => Date.now() - 7 * 86400_000);
  const decided = rows.filter((r) => ["won", "lost"].includes(r.status));
  const choose = (id: string) => { setSel(id); window.history.replaceState(null, "", `/admin/enquiries?id=${id}`); };
  return (
    <>
      <PageHead title="Enquiries" sub="People who've asked about registering. Reply fast: the first day matters most." actions={canEdit && <button onClick={() => setAdding(true)} className="h-10 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold">+ Add an enquiry</button>} />
      <StatStrip items={[
        { label: "New this week", value: String(rows.filter((r) => new Date(r.createdAt).getTime() > week).length) },
        { label: "Waiting for a reply", value: String(rows.filter((r) => r.status === "new").length), tone: rows.some((r) => r.status === "new") ? "#B54708" : undefined },
        { label: "Consultations booked", value: String(rows.filter((r) => r.status === "consultation_booked").length) },
        { label: "Became clients", value: decided.length ? `${Math.round((rows.filter((r) => r.status === "won").length / decided.length) * 100)}%` : "None yet", tone: "#1E7A4F" },
      ]} />
      {adding && <NewEnquiry onDone={(id) => { setAdding(false); if (id) choose(id); }} />}
      {rows.length === 0 ? <EmptyState icon={<Inbox className="size-6" />} title="No enquiries yet" text="When someone asks for a consultation on the website, it appears here." /> : (
        <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[340px_minmax(0,1fr)] gap-5 items-start">
          <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
            <div className="p-3.5 flex flex-col gap-2.5">
              <label className="flex items-center gap-2 h-9 px-2.5 rounded-lg border border-line"><Search className="size-4 text-faint" /><input value={q} onChange={(ev) => setQ(ev.target.value)} aria-label="Search enquiries" placeholder="Search by name, email or phone" className="flex-1 outline-none text-sm" /></label>
              <div className="flex gap-1.5 text-[13px]">{(["open", "all"] as const).map((k) => <button key={k} onClick={() => setShow(k)} aria-pressed={show === k} className={cx("px-2.5 h-7 rounded-md font-semibold", show === k ? "bg-tint text-navy" : "text-muted")}>{k === "open" ? "Open" : "All"}</button>)}</div>
            </div>
            {list.length === 0 && <p className="px-4 py-6 text-sm text-muted border-t border-line">Nothing matches.</p>}
            {list.map((x) => (
              <button key={x.id} onClick={() => choose(x.id)} className={cx("w-full text-left flex gap-3 px-4 py-3.5 border-t border-line", e?.id === x.id && "bg-tint-2 shadow-[inset_3px_0_0_#1E1850]")}>
                <Avatar name={x.org || x.name} color={colourFor(x.org || x.name)} size={36} />
                <span className="flex-1 min-w-0"><span className="flex justify-between gap-2"><span className="text-sm font-semibold truncate">{x.org || x.name}</span><span className="text-xs text-faint whitespace-nowrap">{ago(x.createdAt)}</span></span><span className="block text-[13px] text-muted truncate">{x.name} · {x.partnerId ? partners.find((p) => p.id === x.partnerId)?.name ?? "Partner" : sourceLabels[x.source] ?? x.source}</span><Chip tone={toneFor(x.status)} dot className="mt-1">{statusLabel(x.status)}</Chip></span>
              </button>
            ))}
          </section>
          {e && <Detail key={e.id + e.updatedAt} e={e} partners={partners} staff={staff} canEdit={canEdit} canSetPartner={canSetPartner} />}
        </div>
      )}
    </>
  );
}
