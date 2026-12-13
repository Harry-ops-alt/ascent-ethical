"use client";
import { useState } from "react";
import { ExternalLink, FileText, Lock, MessageSquare, Mail, Bell } from "lucide-react";
import { Button, Chip, Field, Input, Panel, Select, Th, Td, TickList, cx, type Tone } from "./ui";
import { GripVertical } from "lucide-react";
import { Toggle } from "./choice";
import { EmailPreview } from "./email-preview";
import { catalogue } from "@/lib/catalogue";
import { regulators, structures } from "@/lib/rules";
import { emailTemplates } from "@/lib/emails";

const statusTone: Record<string, Tone> = { Live: "ok", "Coming soon": "warn", "Not offered": "mute" };

export function ServicesTab() {
  const kinds = ["Registration", "Set-up (one-off)", "Ongoing (monthly)"] as const;
  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-card border border-warn-line bg-warn-bg p-4 text-sm"><strong>Prices are placeholders.</strong> Real prices are still to agree. The list of services is from the business plan.</div>
      <p className="text-sm text-muted">Everything we sell. Prices here fill the quote builder and the client Services page. Lead-generator commission only applies to registration work.</p>
      {kinds.map((k) => (
        <section key={k} className="bg-white border border-line rounded-card shadow-card overflow-x-auto">
          <h2 className="px-5 py-4 text-[15px] font-semibold border-b border-line">{k}</h2>
          <table className="stack w-full text-sm md:min-w-[640px]">
            <thead><tr><Th>Service</Th><Th>Default price</Th><Th>Status</Th><Th>Notes</Th><Th right /></tr></thead>
            <tbody>
              {catalogue.filter((c) => c.kind === k).map((c) => (
                <tr key={c.name} className="border-t border-line">
                  <Td className="font-semibold">{c.name}</Td>
                  <Td>{c.status === "Not offered" ? <span className="text-faint">n/a</span> : <Input defaultValue={c.price} className="!h-8 !w-44 text-sm" aria-label={`${c.name} price`} />}</Td>
                  <Td><Chip tone={statusTone[c.status]} dot>{c.status}</Chip></Td>
                  <Td className="text-muted">{c.note}</Td>
                  <Td right><Button size="sm" variant="ghost">Edit</Button></Td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
      <div><Button>Add a service</Button></div>
    </div>
  );
}

export function RulesTab() {
  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-card border border-warn-line bg-warn-bg p-4 text-sm"><strong>Every rule below must be checked against current official guidance before launch.</strong> Rules are stored as data, so Compliance can update them without a developer.</div>
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-3 gap-5">
        {regulators.map((r) => (
          <Panel key={r.key} title={r.short} sub={r.nations.join(", ")}>
            <p className="text-sm">{r.registrationNote}</p>
            <a href={r.source} target="_blank" rel="noreferrer" className="text-[13px] font-semibold text-navy inline-flex items-center gap-1">Official guidance <ExternalLink className="size-3.5" /></a>
            <div className="flex items-center justify-between"><Chip tone="warn" dot>To check</Chip><Button size="sm" variant="ghost">Edit</Button></div>
          </Panel>
        ))}
      </div>
      <section className="bg-white border border-line rounded-card shadow-card overflow-x-auto">
        <h2 className="px-5 py-4 text-[15px] font-semibold border-b border-line">Structures and where they can be used</h2>
        <table className="matrix w-full text-sm min-w-[720px]">
          <thead><tr><Th>Structure</Th>{["England", "Wales", "Scotland", "Northern Ireland"].map((n) => <Th key={n}>{n}</Th>)}<Th>Companies House</Th><Th>Status</Th></tr></thead>
          <tbody>
            {structures.map((s) => (
              <tr key={s.key} className="border-t border-line">
                <Td className="font-semibold">{s.name}</Td>
                {(["England", "Wales", "Scotland", "Northern Ireland"] as const).map((n) => <Td key={n}>{s.available.includes(n) ? <span className="text-ok font-semibold">Yes</span> : <span className="text-faint">No</span>}</Td>)}
                <Td>{s.companiesHouse ? "Also" : "No"}</Td>
                <Td><Chip tone="warn">To check</Chip></Td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="px-5 py-3 border-t border-line text-[13px] text-muted">The intake uses these rules to route each client to a regulator and suggest a structure. Northern Ireland CIO availability is marked to check.</p>
      </section>
    </div>
  );
}

const docs: [string, string, string, string, Tone][] = [
  ["CIO Foundation constitution", "England and Wales", "v4 · 1 Dec", "Approved", "ok"],
  ["CIO Association constitution", "England and Wales", "v3 · 14 Nov", "Approved", "ok"],
  ["SCIO constitution", "Scotland", "v2 · 20 Nov", "Needs review", "warn"],
  ["Articles of association (charitable company)", "All nations", "v3 · 18 Nov", "Approved", "ok"],
  ["Trust deed", "All nations", "v1 · 3 Nov", "Draft", "info"],
  ["Unincorporated association constitution", "All nations", "v1 · 3 Nov", "Draft", "info"],
  ["Trustee declaration (fit and proper)", "Per regulator", "v2 · 25 Nov", "Approved", "ok"],
];
const policies = ["Safeguarding", "Conflicts of interest", "Reserves", "Financial controls", "Data protection", "Complaints", "Volunteer", "Health and safety", "Equality and diversity", "Whistleblowing"];

export function DocTemplatesTab() {
  return (
    <div className="flex flex-col gap-5">
      <section className="bg-white border border-line rounded-card shadow-card overflow-x-auto">
        <div className="px-5 py-4 border-b border-line flex items-center justify-between gap-3"><div><h2 className="text-[15px] font-semibold">Governing documents</h2><p className="text-[13px] text-muted">Filled in from intake answers. Assist drafts the objects; a person always approves.</p></div><Button size="sm">Upload new version</Button></div>
        <table className="stack w-full text-sm md:min-w-[640px]">
          <thead><tr><Th>Template</Th><Th>Where</Th><Th>Version</Th><Th>Compliance</Th><Th right /></tr></thead>
          <tbody>
            {docs.map(([n, w, v, st, tone]) => (
              <tr key={n} className="border-t border-line">
                <Td className="font-semibold"><span className="inline-flex items-center gap-2"><FileText className="size-4 text-faint" />{n}</span></Td>
                <Td className="text-muted">{w}</Td><Td>{v}</Td><Td><Chip tone={tone} dot>{st}</Chip></Td>
                <Td right><Button size="sm" variant="ghost">Preview</Button></Td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="px-5 py-3 border-t border-line text-[13px] text-muted">To check: each template against the regulator&apos;s current model wording before launch.</p>
      </section>
      <Panel title="Policy library" sub="Used for the ‘Write all policies’ service.">
        <div className="flex flex-wrap gap-2">{policies.map((p) => <span key={p} className="px-3 py-1.5 rounded-full border border-line text-sm bg-white">{p}</span>)}</div>
        <div><Button size="sm">Add a policy template</Button></div>
      </Panel>
    </div>
  );
}

export function EmailTemplatesTab() {
  const [sel, setSel] = useState(emailTemplates[0].key);
  const t = emailTemplates.find((e) => e.key === sel)!;
  const groups = Array.from(new Set(emailTemplates.map((e) => e.group)));
  return (
    <div className="grid grid-cols-1 [&>*]:min-w-0 xl:grid-cols-[380px_minmax(0,1fr)] gap-5 items-start">
      <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
        <div className="px-4 py-3.5 border-b border-line"><h2 className="text-[15px] font-semibold">Client emails</h2><p className="text-[13px] text-muted">Short, warm, one button each. Every email links back into the portal.</p></div>
        {groups.map((g) => (
          <div key={g}>
            <p className="px-4 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-[.08em] text-faint">{g}</p>
            {emailTemplates.filter((e) => e.group === g).map((e) => (
              <button key={e.key} onClick={() => setSel(e.key)} className={cx("w-full text-left px-4 py-2.5 flex items-center gap-3", e.key === sel ? "bg-tint shadow-[inset_3px_0_0_#1E1850]" : "hover:bg-soft")}>
                <Mail className="size-4 text-faint flex-none" />
                <span className="flex-1 min-w-0"><span className="block text-sm font-semibold truncate">{e.trigger}</span><span className="block text-xs text-muted truncate">{e.subject}</span></span>
                {e.sms && <Chip tone="info">+SMS</Chip>}
              </button>
            ))}
          </div>
        ))}
      </section>
      <div className="flex flex-col gap-4">
        <Panel title={t.trigger} sub="Sent automatically. Words in the preview use sample data.">
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Subject"><Input key={t.key + "s"} defaultValue={t.subject} /></Field>
            <Field label="Preview text"><Input key={t.key + "p"} defaultValue={t.preview} /></Field>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-sm">
            <label className="flex items-center gap-2.5"><Toggle key={t.key + "on"} initial={t.on} label="Email on" />Email on</label>
            <label className="flex items-center gap-2.5"><Toggle key={t.key + "sms"} initial={!!t.sms} label="Also send SMS" />Also send a short SMS</label>
          </div>
          <div className="flex gap-2"><Button size="sm">Send me a test</Button><Button size="sm" variant="ghost">Edit wording</Button></div>
        </Panel>
        <EmailPreview t={t} />
      </div>
    </div>
  );
}

const events: [string, boolean, boolean, boolean][] = [
  ["New enquiry or booking", true, false, true],
  ["Client uploaded a document", false, false, true],
  ["Client replied in Messages", true, false, true],
  ["Application waiting on compliance", true, false, true],
  ["Regulator query due in 3 days", true, true, true],
  ["Payment received or failed", true, false, true],
  ["SLA about to be missed", true, true, true],
];

export function TeamTab() {
  return (
    <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-2 gap-5 items-start">
      <div className="lg:col-span-2 rounded-card border border-warn-line bg-warn-bg p-4 text-sm"><strong>Proposed, not agreed yet.</strong> The response times below are suggestions. Two-step sign-in for staff and the 30-day ID deletion are agreed.</div>
      <Panel title="Service levels" sub="SLA timers on every application. Breaches show red on the pipeline.">
        {[["Reply to a client message", "1 working day"], ["Check an uploaded document", "1 working day"], ["Compliance review", "2 working days"], ["Submit after final sign-off", "1 working day"], ["Answer a regulator query", "5 working days or their deadline"]].map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-3 text-sm"><span>{k}</span><Select className="!w-56" defaultValue={v} options={[v, "Same day", "2 working days", "3 working days"]} aria-label={k} /></div>
        ))}
        <Field label="Working hours"><Input defaultValue="Monday to Friday, 9am to 5:30pm (UK time)" /></Field>
      </Panel>
      <Panel title="Assigning applications">
        <Field label="New applications go to"><Select options={["The case manager who ran the consultation", "Round robin across case officers", "Unassigned, a partner picks"]} /></Field>
        <Field label="Second approval for recorded bank transfers"><Select options={["A second Finance person"]} /></Field>
        <div className="flex items-center justify-between gap-3 text-sm rounded-lg bg-soft px-3 py-2.5"><span className="inline-flex items-center gap-2"><Lock className="size-4 text-faint" />Two-factor sign-in for all staff</span><Chip tone="ok">Always on</Chip></div>
        <div className="flex items-center justify-between gap-3 text-sm rounded-lg bg-soft px-3 py-2.5"><span className="inline-flex items-center gap-2"><Lock className="size-4 text-faint" />ID documents deleted after registration</span><Chip tone="ok">30 days</Chip></div>
      </Panel>
      <section className="lg:col-span-2 bg-white border border-line rounded-card shadow-card overflow-x-auto">
        <div className="px-5 py-4 border-b border-line"><h2 className="text-[15px] font-semibold">Staff notifications</h2><p className="text-[13px] text-muted">Default for everyone. Each person can turn things down in their own account.</p></div>
        <table className="matrix w-full text-sm min-w-[560px]">
          <thead><tr><Th>When</Th><Th><span className="inline-flex items-center gap-1.5"><Mail className="size-3.5" />Email</span></Th><Th><span className="inline-flex items-center gap-1.5"><MessageSquare className="size-3.5" />SMS</span></Th><Th><span className="inline-flex items-center gap-1.5"><Bell className="size-3.5" />In app</span></Th></tr></thead>
          <tbody>
            {events.map(([e, em, sms, app]) => (
              <tr key={e} className="border-t border-line">
                <Td>{e}</Td>
                <Td><Toggle initial={em} label={`${e} email`} /></Td>
                <Td><Toggle initial={sms} label={`${e} SMS`} /></Td>
                <Td><Toggle initial={app} label={`${e} in app`} /></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export function PackagesTab() {
  return (
    <div className="flex flex-col gap-5">
    <div className="rounded-card border border-warn-line bg-warn-bg p-4 text-sm"><strong>Placeholder prices.</strong> Silver, Gold and Platinum prices and contents are still to agree. Your plan gives £1,500 to £3,000 as the indicative registration fee.</div>
    <div className="grid grid-cols-1 [&>*]:min-w-0 md:grid-cols-3 gap-5">
        {[["Silver", "£650", "Pay in full or 2 instalments", ["Eligibility check", "Governing document", "Full application written for you", "Email support"], "#8A8FA3"], ["Gold", "£1,400", "Pay in full or 3 instalments", ["Everything in Silver", "Named case officer", "Trustee checks done for you", "Bank account guidance"], "#C9A227"], ["Platinum", "£2,400", "Pay in full or 3 instalments", ["Everything in Gold", "Gift Aid set-up included", "First year accounts", "Priority drafting"], "#1E1850"]].map(([n, p, ins, f, c]) => (
          <section key={n as string} className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-3.5" style={{ borderTop: `4px solid ${c}` }}>
            <h3 className="text-lg font-semibold">{n as string}</h3>
            <Field label="Price"><Input defaultValue={p as string} /></Field>
            <Field label="Instalments"><Select options={[ins as string]} /></Field>
            <TickList className="text-sm" items={f as string[]} />
            <label className="flex items-center gap-2.5 text-sm"><Toggle initial label={`Show ${n} on website`} />Shown on website</label>
          </section>
        ))}
      </div>
    </div>
  );
}

export function OffersTab() {
  return (
    <Panel title="Existing-client offer">
        <label className="flex items-center gap-2.5 text-sm"><Toggle initial label="Offer active" />Offer active</label>
        <div className="grid sm:grid-cols-3 gap-3"><Field label="Discount"><Input defaultValue="25%" /></Field><Field label="Applies to" help="Which services, and any cap, are still to agree"><Input defaultValue="All set-up and ongoing services" /></Field><Field label="Eligible for"><Input defaultValue="12 months after registration" /></Field></div>
        <p className="text-sm text-muted">Shown on the client Services page as &ldquo;25% off everything below&rdquo;.</p>
      </Panel>
  );
}

export function ChecklistsTab() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-2">{["CIO Foundation · England and Wales", "CIO Association · England and Wales", "SCIO · Scotland", "Charitable company · all nations", "Trust · all nations", "Unincorporated association"].map((c, i) => <span key={c} className={cx("px-3 py-1.5 rounded-full border text-[13px] font-semibold", i === 0 ? "bg-navy text-white border-navy" : "bg-white border-line")}>{c}</span>)}</div>
      <Panel title="Application checklist · CIO Foundation, England and Wales">
        {[["Charity name and purposes", "Form"], ["Trustee details and declarations", "Each trustee"], ["Photo ID for each trustee", "Upload"], ["Proof of address", "Upload"], ["Governing document", "We draft"], ["Bank details or first accounts", "Upload"]].map(([t, k]) => <div key={t} className="flex items-center gap-2.5 py-2 border-b border-line last:border-0"><GripVertical className="size-4 text-faint" /><span className="flex-1 text-sm">{t}</span><Chip>{k}</Chip><Button size="sm" variant="ghost">Edit</Button></div>)}
        <div><Button>Add a step</Button></div>
      </Panel>
    </div>
  );
}
