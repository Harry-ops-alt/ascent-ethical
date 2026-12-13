"use client";
import Link from "next/link";
import { useState } from "react";
import { GripVertical, Sparkles } from "lucide-react";
import { Button, Chip, Field, Input, PageHead, Panel, Select, TickList, cx } from "@/components/ui";
import { Modal, Toggle } from "@/components/choice";
import { useRole } from "@/lib/role";
import { asStaff, settingsTabAccess } from "@/lib/permissions";
import { ServicesTab, RulesTab, DocTemplatesTab, EmailTemplatesTab, TeamTab } from "@/components/settings-tabs";

const tabs = ["Packages and prices", "Services", "Offers", "Checklists", "Regulator rules", "Document templates", "Email templates", "Team and notifications"];

export default function Settings() {
  const staff = asStaff(useRole().role);
  const allowedTabs = tabs.map((t, i) => [t, i] as const).filter(([t]) => settingsTabAccess[staff].includes(t));
  const [picked, setTab] = useState<number | null>(null);
  const tab = picked !== null && allowedTabs.some(([, i]) => i === picked) ? picked : allowedTabs[0]?.[1] ?? 0;
  const [log, setLog] = useState(false);
  return (
    <>
      <PageHead title="Settings" sub="Change prices, checklists and templates here. Changes apply to new clients only." actions={<>{staff === "super_admin" && <Button href="/admin/settings/assist"><Sparkles className="size-4 text-purple" />Assist (AI)</Button>}<Button onClick={() => setLog(true)}>View change log</Button><Button variant="primary" onClick={() => {}} note="Saved. Changes apply to new clients from now.">Save changes</Button></>} />
      <div role="tablist" className="flex gap-5 border-b border-line overflow-x-auto">{allowedTabs.map(([t, i]) => <button key={t} role="tab" aria-selected={tab === i} onClick={() => setTab(i)} className={cx("py-2.5 -mb-px text-sm whitespace-nowrap", tab === i ? "border-b-2 border-navy text-navy font-semibold" : "text-muted font-medium")}>{t}</button>)}</div>
      {tab === 0 && <div className="grid md:grid-cols-3 gap-5">
        {[["Silver", "£650", "Pay in full or 2 instalments", ["Eligibility check", "Governing document", "Full application written for you", "Email support"], "#8A8FA3"], ["Gold", "£1,400", "Pay in full or 3 instalments", ["Everything in Silver", "Named case officer", "Trustee checks done for you", "Bank account guidance"], "#C9A227"], ["Platinum", "£2,400", "Pay in full or 3 instalments", ["Everything in Gold", "Gift Aid set-up included", "First year accounts", "Priority drafting"], "#1E1850"]].map(([n, p, ins, f, c]) => (
          <section key={n as string} className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-3.5" style={{ borderTop: `4px solid ${c}` }}>
            <h3 className="text-lg font-semibold">{n as string}</h3>
            <Field label="Price"><Input defaultValue={p as string} /></Field>
            <Field label="Instalments"><Select options={[ins as string]} /></Field>
            <TickList className="text-sm" items={f as string[]} />
            <label className="flex items-center gap-2.5 text-sm"><Toggle initial label={`Show ${n} on website`} />Shown on website</label>
          </section>
        ))}
      </div>}
      {tab === 2 && <Panel title="Existing-client offer">
        <label className="flex items-center gap-2.5 text-sm"><Toggle initial label="Offer active" />Offer active</label>
        <div className="grid sm:grid-cols-3 gap-3"><Field label="Discount"><Input defaultValue="25%" /></Field><Field label="Applies to"><Input defaultValue="Website, donations, Gift Aid, finance" /></Field><Field label="Eligible for"><Input defaultValue="12 months after registration" /></Field></div>
        <p className="text-sm text-muted">Shown on the client Services page as &ldquo;25% off everything below&rdquo;.</p>
      </Panel>}
      {tab === 3 && <Panel title="Application checklist · CIO Foundation, England and Wales">
        {[["Charity name and purposes", "Form"], ["Trustee details and declarations", "Each trustee"], ["Photo ID for each trustee", "Upload"], ["Proof of address", "Upload"], ["Governing document", "We draft"], ["Bank details or first accounts", "Upload"]].map(([t, k]) => <div key={t} className="flex items-center gap-2.5 py-2 border-b border-line last:border-0"><GripVertical className="size-4 text-faint" /><span className="flex-1 text-sm">{t}</span><Chip>{k}</Chip><Button size="sm" variant="ghost">Edit</Button></div>)}
        <div><Button>Add a step</Button></div>
      </Panel>}
      {tab === 1 && <ServicesTab />}
      {tab === 4 && <RulesTab />}
      {tab === 5 && <DocTemplatesTab />}
      {tab === 6 && <EmailTemplatesTab />}
      {tab === 7 && <TeamTab />}
      <Modal open={log} onClose={() => setLog(false)} title="Change log" sub="Every settings change is recorded with who made it.">
        {[["Today 09:14", "Harun", "Gold price changed from £1,350 to £1,400"], ["Yesterday 16:02", "Amina (Compliance)", "CIO Foundation constitution template v4 approved"], ["2 Dec 11:40", "Harun", "Existing-client offer set to 25% for 12 months"], ["28 Nov 10:05", "Mohammed", "Checklist step added: Bank details or first accounts"]].map(([w, who, what]) => (
          <div key={w} className="flex gap-3 text-sm border-b border-line pb-3 last:border-0"><span className="w-32 flex-none text-faint">{w}</span><span><strong>{who}</strong> · {what}</span></div>
        ))}
      </Modal>
      {staff === "super_admin" && <p className="text-sm"><Link href="/admin/settings/assist" className="font-semibold text-navy">Assist (AI) settings →</Link></p>}
    </>
  );
}
