"use client";
import { useState, useTransition } from "react";
import { Pin } from "lucide-react";
import { Button, Crumbs, PageHead, cx } from "@/components/ui";
import { Modal } from "@/components/choice";
import { useRole } from "@/lib/role";
import { asStaff } from "@/lib/permissions";
import { usePins } from "@/lib/pins";
import { settingByKey } from "@/lib/settings-registry";
import { ServicesTab, RulesTab, DocTemplatesTab, EmailTemplatesTab, TeamTab, PackagesTab, OffersTab, ChecklistsTab } from "@/components/settings-tabs";
import { LiveSettingForm, LiveProfile, LiveAudit, LiveServices, LiveRules } from "./live-forms";
import { saveSetting } from "./actions";
import { toast } from "@/components/toaster";
import type { AuditRow, LogEntry, RuleRow, ServiceRow } from "@/lib/server/settings-data";
import { settingForms } from "@/lib/settings-schema";
import { GoLiveSection, SignInSection, MyNotificationsSection, ProfileSection, CompanySection, ApprovalsSection, QuotesSection, CommissionSection, RetentionSection, IntegrationsSection, AuditSection } from "@/components/settings-sections";

const views: Record<string, () => React.ReactNode> = {
  golive: GoLiveSection, signin: SignInSection, mynotifications: MyNotificationsSection, profile: ProfileSection,
  company: CompanySection, approvals: ApprovalsSection, emails: EmailTemplatesTab,
  packages: PackagesTab, services: ServicesTab, offers: OffersTab, quotes: QuotesSection, commission: CommissionSection,
  checklists: ChecklistsTab, rules: RulesTab, templates: DocTemplatesTab, sla: TeamTab,
  retention: RetentionSection, integrations: IntegrationsSection, audit: AuditSection,
};
/** Pages that are read-only or save as you go, so no Save button. */
const noSave = ["golive", "audit", "integrations"];

export type LiveData =
  | { kind: "form"; value: Record<string, unknown>; log: LogEntry[]; canEdit: boolean }
  | { kind: "profile"; value: { full_name: string; phone: string; job_title: string; email: string; isStaff: boolean } }
  | { kind: "audit"; rows: AuditRow[]; filter: string }
  | { kind: "services"; rows: ServiceRow[]; canEdit: boolean }
  | { kind: "rules"; rows: RuleRow[]; canEdit: boolean };

const when = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" }).format(new Date(iso));

/** One settings page. With `live` (signed in for real) it reads and saves the database; without it, it shows the prototype. */
export function SectionView({ section, live }: { section: string; live?: LiveData }) {
  const staff = asStaff(useRole().role);
  const { isPinned, toggle } = usePins();
  const [log, setLog] = useState(false);
  const [saving, start] = useTransition();
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const input: Record<string, unknown> = {};
    // Unticked switches send nothing, so record every switch on the page explicitly.
    e.currentTarget.querySelectorAll<HTMLElement>("[data-toggle]").forEach((el) => { input[el.dataset.toggle!] = el.getAttribute("aria-checked") === "true"; });
    fd.forEach((v, k) => { input[k] = v; });
    start(async () => { const r = await saveSetting(section, input); toast(r.message, r.ok ? "ok" : "info"); });
  };
  const item = settingByKey(section);
  const View = views[section];
  if (!item || !View) return <PageHead title="Setting not found" sub="It may have moved. Go back to Settings." />;
  if (!item.roles.includes(staff)) return (
    <>
      <Crumbs items={[{ label: "Settings", href: "/admin/settings" }, { label: item.title }]} />
      <section className="bg-white border border-line rounded-card shadow-card p-8 text-center flex flex-col items-center gap-2"><h1 className="text-lg font-semibold">{item.title} isn&apos;t part of your role</h1><p className="text-sm text-muted">Ask a partner if you need to change it.</p></section>
    </>
  );
  const pinned = isPinned(item.key);
  const formLive = live?.kind === "form" ? live : null;
  const saveButton = formLive
    ? (formLive.canEdit && <Button variant="primary" type="submit" form="settings-form" disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>)
    : live?.kind === "profile" ? <Button variant="primary" type="submit" form="profile-form">Save changes</Button>
    : live?.kind === "services" || live?.kind === "rules" ? null
    : !noSave.includes(item.key) && <Button variant="primary" onClick={() => {}} note="Prototype: this page saves in a later sprint.">Save changes</Button>;
  return (
    <>
      <Crumbs items={[{ label: "Settings", href: "/admin/settings" }, { label: item.title }]} />
      <PageHead title={item.title} sub={item.desc} actions={<>
        <Button onClick={() => toggle(item.key)}><Pin className={cx("size-4", pinned && "fill-current")} />{pinned ? "Pinned" : "Pin to shortcuts"}</Button>
        {!noSave.includes(item.key) && !(live && live.kind !== "form") && <Button onClick={() => setLog(true)}>Change log</Button>}
        {(live?.kind === "services" || live?.kind === "rules") && <Button href="/admin/settings/audit?filter=settings">Change log</Button>}
        {saveButton}
      </>} />
      {formLive ? <form id="settings-form" onSubmit={submit}><LiveSettingForm form={settingForms[section]} value={formLive.value} readOnly={!formLive.canEdit} /></form>
        : live?.kind === "profile" ? <LiveProfile value={live.value} />
        : live?.kind === "audit" ? <LiveAudit rows={live.rows} filter={live.filter} />
        : live?.kind === "services" ? <LiveServices rows={live.rows} canEdit={live.canEdit} />
        : live?.kind === "rules" ? <LiveRules rows={live.rows} canEdit={live.canEdit} />
        : <View />}
      <Modal open={log} onClose={() => setLog(false)} title={`Change log · ${item.title}`} sub="Every change is recorded with who made it.">
        {formLive ? (formLive.log.length ? formLive.log.map((l, i) => (
          <div key={l.at + i} className="flex gap-3 text-sm border-b border-line pb-3 last:border-0"><span className="w-32 flex-none text-faint">{when(l.at)}</span><span><strong>{l.who}</strong> · {l.changed.length ? `changed ${l.changed.join(", ")}` : "saved with no changes"}</span></div>
        )) : <p className="text-sm text-muted">No changes yet. The first save will show here.</p>)
          : [["Today 09:14", "Harun", "Changed a value"], ["2 Dec 11:40", "Mohammed", "Changed a value"], ["28 Nov 10:05", "Harun", "First set up"]].map(([w, who, what]) => (
          <div key={w} className="flex gap-3 text-sm border-b border-line pb-3 last:border-0"><span className="w-32 flex-none text-faint">{w}</span><span><strong>{who}</strong> · {what}</span></div>
        ))}
      </Modal>
    </>
  );
}
