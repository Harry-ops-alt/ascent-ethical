"use client";
import Link from "next/link";
import { useTransition } from "react";
import { Lock } from "lucide-react";
import { Chip, Field, Input, Panel, Select, Textarea, cx } from "@/components/ui";
import { Toggle } from "@/components/choice";
import { toast } from "@/components/toaster";
import type { FieldDef, SettingForm } from "@/lib/settings-schema";
import type { AuditRow } from "@/lib/server/settings-data";
import { saveProfile } from "./actions";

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
