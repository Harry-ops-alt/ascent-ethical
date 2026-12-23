"use client";
import Link from "next/link";
import { useTransition } from "react";
import { Lock } from "lucide-react";
import { Chip, Field, Input, Panel, Select, Textarea, cx } from "@/components/ui";
import { Toggle } from "@/components/choice";
import { toast } from "@/components/toaster";
import type { FieldDef, SettingForm } from "@/lib/settings-schema";
import type { AuditRow, RuleRow, ServiceRow } from "@/lib/server/settings-data";
import { saveProfile, saveService, updateRule } from "./actions";

function Proposed({ children }: { children: React.ReactNode }) {
  return <div className="rounded-card border border-warn-line bg-warn-bg p-4 text-sm"><strong>Proposed, not agreed yet.</strong> {children}</div>;
}

function FieldInput({ f, value, readOnly }: { f: FieldDef; value: unknown; readOnly: boolean }) {
  const help = <>{f.help}{"proposed" in f && f.proposed && <span className="ml-1 font-semibold text-warn">To agree</span>}</>;
  if (f.type === "fixed") return <Field label={f.label} help={f.help}><p className="flex items-center gap-2 text-sm py-2"><Lock className="size-3.5 text-faint flex-none" />{f.value}</p></Field>;
  if (f.type === "toggle") return (
    <label className="flex items-center justify-between gap-3 text-sm py-1">
      <span><span className="font-medium">{f.label}</span>{(f.help || f.proposed) && <span className="block text-xs text-faint">{help}</span>}</span>
      <Toggle name={f.name} initial={value === true} label={f.label} disabled={readOnly} />
    </label>
  );
  if (f.type === "select") return <Field label={f.label} help={help}><Select name={f.name} defaultValue={String(value ?? f.options[0].value)} options={f.options} disabled={readOnly} /></Field>;
  if (f.type === "textarea") return <Field label={f.label} help={help}><Textarea name={f.name} rows={3} defaultValue={String(value ?? "")} readOnly={readOnly} /></Field>;
  if (f.type === "number") return (
    <Field label={f.label} help={help}>
      <span className="flex items-center gap-2.5"><Input name={f.name} type="number" inputMode="decimal" min={f.min} max={f.max} step="any" defaultValue={value === undefined ? "" : String(value)} readOnly={readOnly} className="!w-28" />{f.unit && <span className="text-sm text-muted">{f.unit}</span>}</span>
    </Field>
  );
  return <Field label={f.label} help={help}><Input name={f.name} type={f.type} defaultValue={String(value ?? "")} placeholder={"placeholder" in f ? f.placeholder : undefined} readOnly={readOnly} /></Field>;
}

/** Renders a settings page from its definition in lib/settings-schema.ts. */
export function LiveSettingForm({ form, value, readOnly }: { form: SettingForm; value: Record<string, unknown>; readOnly: boolean }) {
  return (
    <div className="flex flex-col gap-5">
      {form.intro && <Proposed>{form.intro}</Proposed>}
      {readOnly && <div className="rounded-card border border-line bg-soft p-4 text-sm">You can see these settings, but your role can&apos;t change them.</div>}
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-2 gap-5 items-start">
        {form.groups.map((g) => (
          <Panel key={g.title} title={g.title} sub={g.sub}>
            {g.fields.map((f) => <FieldInput key={f.name} f={f} value={value[f.name]} readOnly={readOnly} />)}
          </Panel>
        ))}
      </div>
    </div>
  );
}

export function LiveProfile({ value }: { value: { full_name: string; phone: string; job_title: string; email: string; isStaff: boolean } }) {
  const [pending, start] = useTransition();
  return (
    <form id="profile-form" onSubmit={(e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      start(async () => { const r = await saveProfile({ full_name: String(fd.get("full_name") ?? ""), phone: String(fd.get("phone") ?? ""), job_title: String(fd.get("job_title") ?? "") }); toast(r.message, r.ok ? "ok" : "info"); });
    }}>
      <fieldset disabled={pending} className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-2 gap-5 items-start">
        <Panel title="How people see you" sub="Shown on clients' overview pages, in emails and in the audit log.">
          <Field label="Full name"><Input name="full_name" defaultValue={value.full_name} autoComplete="name" /></Field>
          {value.isStaff && <Field label="Job title" help="For example Case manager or Partner"><Input name="job_title" defaultValue={value.job_title} /></Field>}
          <Field label="Phone (optional)"><Input name="phone" type="tel" defaultValue={value.phone} autoComplete="tel" /></Field>
        </Panel>
        <Panel title="Your sign-in email">
          <p className="text-sm font-semibold break-all">{value.email}</p>
          <p className="text-[13px] text-muted">To change it, ask a partner. It&apos;s how you sign in, so it can&apos;t be changed here.</p>
        </Panel>
      </fieldset>
    </form>
  );
}

const filters = [["all", "Everything"], ["settings", "Settings"], ["people", "People and sign-ins"], ["money", "Money"], ["identity", "Documents"]];
const when = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" }).format(new Date(iso));

export function LiveAudit({ rows, filter }: { rows: AuditRow[]; filter: string }) {
  return (
    <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
      <div className="flex flex-wrap gap-2 px-4 py-3 border-b border-line">
        {filters.map(([k, label]) => <Link key={k} href={k === "all" ? "?" : `?filter=${k}`} className={cx("px-3 py-1.5 rounded-full text-[13px] font-semibold", filter === k ? "bg-navy text-white" : "bg-soft")}>{label}</Link>)}
      </div>
      {rows.length === 0 ? <p className="px-5 py-10 text-center text-sm text-muted">Nothing here yet.</p> : (
        <table className="stack w-full text-sm">
          <thead><tr>{["When", "Who", "What"].map((h) => <th key={h} className="text-left px-5 py-2.5 text-xs font-semibold uppercase tracking-[.06em] text-faint">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => (
            <tr key={r.at + i} className="border-t border-line">
              <td className="px-5 py-3 text-muted whitespace-nowrap">{when(r.at)}</td>
              <td className="px-5 py-3 font-semibold">{r.who}</td>
              <td className="px-5 py-3">{r.summary}{r.entity === "auth" && <Chip tone="mute" className="ml-2">Sign-in</Chip>}</td>
            </tr>
          ))}</tbody>
        </table>
      )}
      <p className="px-5 py-3 border-t border-line text-[13px] text-muted">Showing the latest {rows.length}. Nobody can edit or delete entries, including partners.</p>
    </section>
  );
}

/* ---------- Services catalogue ---------- */
const kinds: [string, string][] = [["registration", "Registration"], ["setup", "Set-up (one-off)"], ["ongoing", "Ongoing (monthly)"]];
const statuses = [{ value: "live", label: "Live" }, { value: "coming_soon", label: "Coming soon" }, { value: "not_offered", label: "Not offered" }];

/** A form can't sit inside a table row, so each row's inputs point at a form placed after the table. */
function ServiceForm({ s }: { s: ServiceRow }) {
  const [, start] = useTransition();
  return (
    <form id={`svc-${s.id}`} className="hidden" onSubmit={(e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      start(async () => { const r = await saveService(s.id, { price: String(fd.get("price") ?? ""), price_note: String(fd.get("price_note") ?? ""), status: String(fd.get("status") ?? s.status) }); toast(r.message, r.ok ? "ok" : "info"); });
    }} />
  );
}

function ServiceLine({ s, canEdit }: { s: ServiceRow; canEdit: boolean }) {
  const f = `svc-${s.id}`;
  return (
    <tr className="border-t border-line">
      <td className="px-5 py-3 font-semibold">{s.name}{s.commissionable && <span className="block text-xs font-normal text-faint">Partner commission applies</span>}</td>
      <td className="px-5 py-3"><span className="inline-flex items-center gap-1.5"><span className="text-muted">£</span><Input form={f} name="price" defaultValue={s.price} inputMode="decimal" placeholder="Quoted" className="!h-9 !w-24" disabled={!canEdit} aria-label={`${s.name} price`} /></span></td>
      <td className="px-5 py-3"><Input form={f} name="price_note" defaultValue={s.note} placeholder="For example per month" className="!h-9" disabled={!canEdit} aria-label={`${s.name} price note`} /></td>
      <td className="px-5 py-3"><Select form={f} name="status" defaultValue={s.status} options={statuses} className="!h-9" disabled={!canEdit} aria-label={`${s.name} status`} /></td>
      <td className="px-5 py-3 text-right">{canEdit && <button type="submit" form={f} className="h-9 px-3 rounded-lg text-[13px] font-semibold text-navy hover:bg-tint">Save</button>}</td>
    </tr>
  );
}

export function LiveServices({ rows, canEdit }: { rows: ServiceRow[]; canEdit: boolean }) {
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-card border border-warn-line bg-warn-bg p-4 text-sm"><strong>Prices are placeholders</strong> until the partners agree them. Prices here fill the quote builder and the client Services page. Partner commission only applies to registration work.</div>
      {kinds.map(([k, label]) => (
        <section key={k} className="bg-white border border-line rounded-card shadow-card overflow-x-auto">
          <h2 className="px-5 py-4 text-[15px] font-semibold border-b border-line">{label}</h2>
          <table className="stack w-full text-sm md:min-w-[720px]">
            <thead><tr>{["Service", "Default price", "Price note", "Status", ""].map((h) => <th key={h} className="text-left px-5 py-2.5 text-xs font-semibold uppercase tracking-[.06em] text-faint">{h}</th>)}</tr></thead>
            <tbody>{rows.filter((r) => r.kind === k).map((r) => <ServiceLine key={r.id} s={r} canEdit={canEdit} />)}</tbody>
          </table>
          {canEdit && rows.filter((r) => r.kind === k).map((r) => <ServiceForm key={r.id} s={r} />)}
        </section>
      ))}
      {canEdit && (
        <form className="bg-white border border-line rounded-card shadow-card p-5 grid grid-cols-1 md:grid-cols-[2fr_1.2fr_1fr_1.2fr_auto] gap-3 items-end" onSubmit={(e) => {
          e.preventDefault();
          const el = e.currentTarget; const fd = new FormData(el);
          start(async () => { const r = await saveService(null, { name: String(fd.get("name") ?? ""), kind: String(fd.get("kind") ?? ""), price: String(fd.get("price") ?? ""), price_note: "", status: String(fd.get("status") ?? "live") }); toast(r.message, r.ok ? "ok" : "info"); if (r.ok) el.reset(); });
        }}>
          <Field label="Add a service"><Input name="name" placeholder="For example Branding and visuals" /></Field>
          <Field label="Kind"><Select name="kind" options={kinds.map(([value, label]) => ({ value, label }))} defaultValue="setup" /></Field>
          <Field label="Price (£)"><Input name="price" inputMode="decimal" placeholder="Quoted" /></Field>
          <Field label="Status"><Select name="status" options={statuses} defaultValue="live" /></Field>
          <button disabled={pending} className="h-10 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold disabled:opacity-50">{pending ? "Adding…" : "Add"}</button>
        </form>
      )}
    </div>
  );
}

/* ---------- Regulator rules ---------- */
const nations: [string | null, string][] = [["england_wales", "England and Wales · Charity Commission"], ["scotland", "Scotland · OSCR"], ["northern_ireland", "Northern Ireland · CCNI"], [null, "All regulators"]];
const ruleTitles: Record<string, string> = { regulator: "Regulator", who_must_register: "Who must register", structures: "Structures we can register", cio_available: "Are CIOs available?", min_trustees_recommended: "Recommended minimum trustees" };
const structureNames: Record<string, string> = { cio_foundation: "CIO (Foundation)", cio_association: "CIO (Association)", scio: "SCIO", clg: "Charitable company", trust: "Charitable trust", unincorporated: "Unincorporated association" };
const describe = (r: RuleRow) => {
  const v = r.value;
  if (Array.isArray(v)) return v.map((x) => structureNames[String(x)] ?? String(x)).join(", ");
  if (typeof v.text === "string") return v.text;
  if (typeof v.name === "string") return v.name;
  if ("value" in v) return typeof v.value === "boolean" ? (v.value ? "Yes" : "No") + (v.note ? `. ${String(v.note)}` : "") : String(v.value);
  return JSON.stringify(v);
};

function RuleCard({ r, canEdit }: { r: RuleRow; canEdit: boolean }) {
  const [pending, start] = useTransition();
  const editable = typeof r.value.text === "string";
  const act = (c: { checked?: boolean; text?: string }) => start(async () => { const res = await updateRule(r.id, c); toast(res.message, res.ok ? "ok" : "info"); });
  return (
    <div className="border-t border-line first:border-0 py-4 flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">{ruleTitles[r.key] ?? r.key.replace(/_/g, " ")}</p>
        {r.needsCheck ? <Chip tone="warn" dot>To check</Chip> : <Chip tone="ok" dot>Checked{r.checkedBy ? ` by ${r.checkedBy}` : ""}{r.checkedAt ? `, ${new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(r.checkedAt))}` : ""}</Chip>}
      </div>
      {editable && canEdit ? (
        <form onSubmit={(e) => { e.preventDefault(); act({ text: String(new FormData(e.currentTarget).get("text") ?? "") }); }} className="flex flex-col gap-2">
          <Textarea name="text" rows={2} defaultValue={String(r.value.text)} aria-label={`${ruleTitles[r.key] ?? r.key}: wording`} />
          <div><button disabled={pending} className="text-[13px] font-semibold text-navy disabled:opacity-50">Save wording</button></div>
        </form>
      ) : <p className="text-sm">{describe(r)}</p>}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px]">
        {r.source && <a href={r.source} target="_blank" rel="noreferrer" className="font-semibold text-navy">Official guidance ↗</a>}
        {canEdit && (r.needsCheck
          ? <button disabled={pending} onClick={() => act({ checked: true })} className="h-8 px-3 rounded-lg bg-navy text-white font-semibold disabled:opacity-50">I&apos;ve checked this against the guidance</button>
          : <button disabled={pending} onClick={() => act({ checked: false })} className="font-semibold text-muted disabled:opacity-50">Mark to check again</button>)}
      </div>
    </div>
  );
}

export function LiveRules({ rows, canEdit }: { rows: RuleRow[]; canEdit: boolean }) {
  const toCheck = rows.filter((r) => r.needsCheck).length;
  return (
    <div className="flex flex-col gap-5">
      <div className={cx("rounded-card border p-4 text-sm", toCheck ? "border-warn-line bg-warn-bg" : "border-ok bg-ok-bg")}>
        {toCheck ? <><strong>{toCheck} of {rows.length} rules still to check</strong> against current official guidance. All must be checked before launch. Changing a rule&apos;s wording sends it back to &ldquo;to check&rdquo;.</> : <strong>Every rule has been checked against official guidance.</strong>}
      </div>
      {nations.map(([j, label]) => {
        const list = rows.filter((r) => r.jurisdiction === j);
        if (!list.length) return null;
        return <Panel key={label} title={label}>{list.map((r) => <RuleCard key={r.id} r={r} canEdit={canEdit} />)}</Panel>;
      })}
      <p className="text-[13px] text-muted">The application form still uses its built-in copy of these rules. It switches to these in Sprint 5.</p>
    </div>
  );
}
