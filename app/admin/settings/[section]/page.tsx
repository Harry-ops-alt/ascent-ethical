"use client";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Pin } from "lucide-react";
import { Button, Crumbs, PageHead, cx } from "@/components/ui";
import { Modal } from "@/components/choice";
import { useRole } from "@/lib/role";
import { asStaff } from "@/lib/permissions";
import { usePins } from "@/lib/pins";
import { settingByKey } from "@/lib/settings-registry";
import { ServicesTab, RulesTab, DocTemplatesTab, EmailTemplatesTab, TeamTab, PackagesTab, OffersTab, ChecklistsTab } from "@/components/settings-tabs";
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

export default function SettingSection() {
  const { section } = useParams<{ section: string }>();
  const staff = asStaff(useRole().role);
  const { isPinned, toggle } = usePins();
  const [log, setLog] = useState(false);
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
  return (
    <>
      <Crumbs items={[{ label: "Settings", href: "/admin/settings" }, { label: item.title }]} />
      <PageHead title={item.title} sub={item.desc} actions={<>
        <Button onClick={() => toggle(item.key)}><Pin className={cx("size-4", pinned && "fill-current")} />{pinned ? "Pinned" : "Pin to shortcuts"}</Button>
        {!noSave.includes(item.key) && <><Button onClick={() => setLog(true)}>Change log</Button><Button variant="primary" onClick={() => {}} note="Saved. Changes apply to new clients from now.">Save changes</Button></>}
      </>} />
      <View />
      <Modal open={log} onClose={() => setLog(false)} title={`Change log · ${item.title}`} sub="Every change is recorded with who made it.">
        {[["Today 09:14", "Harun", "Changed a value"], ["2 Dec 11:40", "Mohammed", "Changed a value"], ["28 Nov 10:05", "Harun", "First set up"]].map(([w, who, what]) => (
          <div key={w} className="flex gap-3 text-sm border-b border-line pb-3 last:border-0"><span className="w-32 flex-none text-faint">{w}</span><span><strong>{who}</strong> · {what}</span></div>
        ))}
      </Modal>
    </>
  );
}
