"use client";
import { useState } from "react";
import { Check, ExternalLink, KeyRound, Laptop, Smartphone } from "lucide-react";
import { Avatar, Button, Chip, Field, Input, Panel, Select, Textarea, cx, type Tone } from "./ui";
import { Toggle } from "./choice";
import { useRole } from "@/lib/role";

/** Flags values that are suggestions, not decisions. Listed in the PRD's open questions. */
export function Proposed({ children }: { children: React.ReactNode }) {
  return <div className="rounded-card border border-warn-line bg-warn-bg p-4 text-sm"><strong>Proposed, not agreed yet.</strong> {children}</div>;
}

/* ---------- Before launch ---------- */
const golive: { group: string; items: [string, boolean, string?][] }[] = [
  { group: "Business and legal", items: [
    ["Ascent Ethical Ltd registered at Companies House (no. 13769315)", true],
    ["Partnership terms agreed by all partners", true],
    ["Partnership agreement signed", false, "Fillable PDF ready to sign"],
    ["Trade mark search for ‘Ascent Ethical’", false, "To check"],
    ["Domain name secured", false],
    ["Pay the ICO data protection fee", false, "Required unless exempt. Use the ICO fee checker"],
    ["Professional indemnity insurance", false, "To check with a broker"],
    ["Terms of business and privacy notice written", false, "Must state: no fundraising or marketing work"],
  ] },
  { group: "Regulator facts and content", items: [
    ["Every regulator rule checked against official guidance", false, "9 rules marked to check"],
    ["Document templates checked against model wording", false],
    ["Placeholder prices, stats and testimonials replaced", false],
  ] },
  { group: "Payments and tools", items: [
    ["Brand and website design chosen", true],
    ["Website hosting set up", true],
    ["Stripe account in Ascent Ethical Ltd's name", false],
    ["GoCardless account for Direct Debit", false],
    ["E-signature provider chosen", false],
    ["ID check provider chosen", false],
    ["Email domain verified for sending", false],
  ] },
  { group: "Team", items: [
    ["Every staff member has two-step sign-in on", false],
    ["Roles and permissions agreed by the partners", false],
  ] },
];
export function GoLiveSection() {
  const [done, setDone] = useState<Record<string, boolean>>(() => Object.fromEntries(golive.flatMap((g) => g.items.map(([t, d]) => [t, d]))));
  const total = Object.keys(done).length, n = Object.values(done).filter(Boolean).length;
  return (
    <div className="flex flex-col gap-5">
      <section className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-2">
        <div className="flex justify-between text-sm"><span className="font-semibold">{n} of {total} done</span><span className="text-muted">{Math.round((n / total) * 100)}%</span></div>
        <div className="h-2 rounded-full bg-line overflow-hidden"><div className="h-full bg-navy rounded-full transition-all" style={{ width: `${(n / total) * 100}%` }} /></div>
      </section>
      {golive.map((g) => (
        <Panel key={g.group} title={g.group}>
          {g.items.map(([t, , note]) => (
            <label key={t} className="flex items-start gap-3 text-sm cursor-pointer">
              <button type="button" role="checkbox" aria-checked={done[t]} aria-label={t} onClick={() => setDone((d) => ({ ...d, [t]: !d[t] }))}
                className={cx("mt-0.5 size-5 flex-none rounded-md border flex items-center justify-center", done[t] ? "bg-ok border-ok" : "border-line-strong bg-white")}>{done[t] && <Check className="size-3.5 text-white" strokeWidth={3} />}</button>
              <span className="flex-1"><span className={cx(done[t] && "text-muted line-through")}>{t}</span>{note && <span className="block text-xs text-faint">{note}</span>}</span>
            </label>
          ))}
        </Panel>
      ))}
    </div>
  );
}

/* ---------- Your settings ---------- */
export function SignInSection() {
  return (
    <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-2 gap-5 items-start">
      <Panel title="How you sign in" sub="No passwords. Links last 15 minutes.">
        {[["Email link", "Sent to your work email", true], ["Microsoft", "Sign in with your Microsoft 365 account", true], ["Google", "Sign in with Google", false]].map(([t, d, on]) => (
          <div key={t as string} className="flex items-center justify-between gap-3"><span><span className="block text-sm font-semibold">{t}</span><span className="text-[13px] text-muted">{d}</span></span><Toggle initial={on as boolean} label={t as string} /></div>
        ))}
      </Panel>
      <Panel title="Two-step sign-in" sub="Required for all staff. You can't turn it off.">
        <div className="flex items-center gap-3 rounded-lg bg-ok-bg px-3 py-2.5"><KeyRound className="size-4 text-ok" /><span className="flex-1 text-sm font-semibold">Authenticator app</span><Chip tone="ok">On</Chip></div>
        <div className="flex gap-2"><Button size="sm">Change app</Button><Button size="sm">Show backup codes</Button></div>
      </Panel>
      <Panel title="Where you're signed in" sub="Sign out anything you don't recognise.">
        {[[Laptop, "MacBook · Chrome", "Leeds · now", true], [Smartphone, "iPhone · Safari", "Leeds · 2 hours ago", false]].map(([I, t, w, cur]) => {
          const Icon = I as typeof Laptop;
          return <div key={t as string} className="flex items-center gap-3"><Icon className="size-5 text-faint" /><span className="flex-1"><span className="block text-sm font-semibold">{t as string}</span><span className="text-[13px] text-muted">{w as string}</span></span>{cur ? <Chip tone="ok">This device</Chip> : <Button size="sm" variant="danger">Sign out</Button>}</div>;
        })}
      </Panel>
    </div>
  );
}

const myEvents: [string, boolean, boolean, boolean][] = [
  ["A client messages me", true, true, false],
  ["Something is assigned to me", true, true, false],
  ["Someone @mentions me", true, true, false],
  ["A deadline of mine is 2 days away", true, true, true],
  ["Assist has work ready for me to approve", true, false, false],
  ["Daily brief at 8am", true, true, false],
];
export function MyNotificationsSection() {
  return (
    <section className="bg-white border border-line rounded-card shadow-card overflow-x-auto">
      <table className="matrix w-full text-sm min-w-[520px]">
        <thead><tr>{["When", "In the app", "Email", "Text"].map((h, i) => <th key={h} className={cx("px-5 py-2.5 text-xs font-semibold uppercase tracking-[.06em] text-faint", i ? "text-center" : "text-left")}>{h}</th>)}</tr></thead>
        <tbody>{myEvents.map(([e, a, m, t]) => (
          <tr key={e} className="border-t border-line"><td className="px-5 py-3">{e}</td>{[a, m, t].map((v, i) => <td key={i} className="px-5 py-3 text-center"><span className="inline-flex"><Toggle initial={v} label={`${e}: ${["in the app", "email", "text"][i]}`} /></span></td>)}</tr>
        ))}</tbody>
      </table>
      <div className="px-5 py-4 border-t border-line flex flex-wrap items-center gap-3 text-sm"><span className="font-semibold">Quiet hours</span><Select className="!w-48" options={["7pm to 8am", "6pm to 9am", "Off"]} aria-label="Quiet hours" /><span className="text-muted">Texts wait until morning, except overdue regulator deadlines.</span></div>
    </section>
  );
}

export function ProfileSection() {
  const { person } = useRole();
  return (
    <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-2 gap-5 items-start">
      <Panel title="How clients see you" sub="Shown on the client's overview and in every email you send.">
        <div className="flex items-center gap-3"><Avatar name={person.name} color={person.color} size={52} /><Button size="sm">Change photo</Button></div>
        <Field label="Name"><Input defaultValue={person.name} /></Field>
        <Field label="Job title"><Input defaultValue="Case manager" /></Field>
        <Field label="A line about you"><Textarea rows={2} defaultValue="I've helped over 40 community groups become charities. I'll be with you until you're registered." /></Field>
      </Panel>
      <Panel title="Working hours and cover">
        <Field label="Working days"><Select options={["Monday to Friday", "Monday to Thursday", "Custom"]} /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Start"><Input defaultValue="09:00" /></Field><Field label="Finish"><Input defaultValue="17:30" /></Field></div>
        <label className="flex items-center gap-2.5 text-sm"><Toggle label="Out of office" />I&apos;m away</label>
        <Field label="While I'm away, cover is"><Select options={["Tom Reid", "James Lee", "Unassigned, a partner picks"]} /></Field>
        <p className="text-[13px] text-muted">Clients are told who&apos;s covering and when you&apos;re back. Your applications stay yours.</p>
      </Panel>
    </div>
  );
}

/* ---------- Business ---------- */
export function CompanySection() {
  return (
    <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-2 gap-5 items-start">
      <Panel title="The company" sub="Shown on quotes, invoices, emails and the website footer.">
        <Field label="Registered name"><Input defaultValue="Ascent Ethical Ltd" /></Field>
        <div className="grid grid-cols-2 gap-3"><Field label="Company number"><Input defaultValue="13769315" /></Field><Field label="VAT number"><Input placeholder="Not VAT registered" /></Field></div>
        <Field label="ICO registration number" help="Businesses that process personal data must pay the ICO fee unless exempt. Check at ico.org.uk/fee-checker."><Input placeholder="Add once registered" /></Field>
        <Field label="Registered office"><Textarea rows={2} placeholder="Registered office address" /></Field>
      </Panel>
      <Panel title="Contact details">
        <Field label="Trading name"><Input defaultValue="Ascent Ethical" /></Field>
        <Field label="Phone"><Input placeholder="0113 000 0000" /></Field>
        <Field label="Email for clients"><Input defaultValue="hello@ascentethical.co.uk" /></Field>
        <Field label="What we don't do (shown on the site and in the terms)"><Input defaultValue="Fundraising and marketing activities" /></Field>
      </Panel>
    </div>
  );
}

export function ApprovalsSection() {
  const rules: [string, string, string][] = [
    ["Bank transfer recorded by staff", "A second Finance person", "Any amount"],
    ["Refund to a client", "Super Admin", "Any amount"],
    ["Partner commission payout", "A second Finance person", "Any amount"],
    ["Quote with a discount", "A partner", "Over 10% off"],
    ["Writing off an unpaid invoice", "Both partners", "Any amount"],
  ];
  return (
    <div className="flex flex-col gap-5">
      <Proposed>From the PRD: recorded bank transfers need a second Finance approval, and refunds need the Super Admin. The rules for payouts, discounts and write-offs are suggestions.</Proposed>
      <section className="bg-white border border-line rounded-card shadow-card overflow-x-auto">
        <table className="stack w-full text-sm">
          <thead><tr>{["What", "Who approves", "When"].map((h) => <th key={h} className="text-left px-5 py-2.5 text-xs font-semibold uppercase tracking-[.06em] text-faint">{h}</th>)}</tr></thead>
          <tbody>{rules.map(([w, who, when]) => <tr key={w} className="border-t border-line"><td className="px-5 py-3 font-semibold">{w}</td><td className="px-5 py-3"><Select className="!w-56" defaultValue={who} options={[who, "A second Finance person", "Super Admin", "A partner", "Both partners"].filter((x, i, a) => a.indexOf(x) === i)} aria-label={`${w}: who approves`} /></td><td className="px-5 py-3"><Input className="!w-36" defaultValue={when} aria-label={`${w}: when`} /></td></tr>)}</tbody>
        </table>
      </section>
      <p className="text-sm text-muted">The person who asked can never be the one who approves. Every approval is in the audit log. Refunds also claw back any partner commission in full.</p>
    </div>
  );
}

/* ---------- Sales ---------- */
export function QuotesSection() {
  return (
    <div className="flex flex-col gap-5">
    <Proposed>Quote validity (14 days) and the 3-day reminder are from the PRD. The deposit split and which payment plans we offer are open questions.</Proposed>
    <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-2 gap-5 items-start">
      <Panel title="Defaults for new quotes" sub="Staff can change these on each quote.">
        <div className="grid grid-cols-2 gap-3"><Field label="Deposit" help="Proposed (PRD example): 30% deposit, 35% at sign-off, 35% at submission"><Input defaultValue="30%" /></Field><Field label="Quote valid for"><Select options={["14 days", "7 days", "30 days"]} /></Field></div>
        <Field label="Milestones after the deposit"><Select options={["35% at compliance sign-off, 35% on submission", "On submission only", "Monthly instalments"]} /></Field>
        <Field label="Reminder if not opened"><Select options={["After 3 days", "After 2 days", "Off"]} /></Field>
        <p className="text-[13px] text-muted">Your fixed registration fee never goes up, however long it takes. Quotes say so.</p>
      </Panel>
      <Panel title="How clients can pay">
        {[["Card (Stripe)", true], ["Direct Debit (GoCardless)", true], ["Bank transfer, recorded by staff", true], ["Pay in instalments", true]].map(([t, on]) => <label key={t as string} className="flex items-center justify-between gap-3 text-sm">{t as string}<Toggle initial={on as boolean} label={t as string} /></label>)}
        <p className="text-[13px] text-muted">Bank transfers need a second Finance approval before they count as paid. Which payment plans to offer is still to agree.</p>
      </Panel>
    </div>
    </div>
  );
}

export function CommissionSection() {
  return (
    <div className="flex flex-col gap-5">
    <Proposed>The rules on registration-only commission, earning as payments clear and full clawback are agreed. The default rate, reversal window, minimum payout and how often payouts happen are open questions.</Proposed>
    <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-2 gap-5 items-start">
      <Panel title="Commission rules" sub="Finance can set each partner's own rate on their record.">
        <Field label="Default rate" help="To agree"><Input defaultValue="15% of the registration fee" /></Field>
        <Field label="Paid on"><Input defaultValue="Registration work only, never on extra services" disabled /></Field>
        <Field label="When it's earned"><Input defaultValue="Bit by bit, as each client payment clears" disabled /></Field>
        <Field label="If a client is refunded"><Input defaultValue="Commission is clawed back in full from future payouts" disabled /></Field>
      </Panel>
      <Panel title="Referrals and payouts">
        <Field label="Two partners refer the same client"><Input defaultValue="The first valid referral wins. An admin can override it, with a reason" disabled /></Field>
        <Field label="Commission held before it can be paid" help="Proposed: 14 days, in case a payment is reversed"><Input defaultValue="14 days" /></Field>
        <Field label="Minimum payout" help="Proposed"><Input defaultValue="£50" /></Field>
        <Field label="Payouts" help="To agree"><Select options={["Monthly, recorded by Finance", "Quarterly, recorded by Finance"]} /></Field>
        <p className="text-[13px] text-muted">Finance records payouts by hand for now. Automatic payouts can come later.</p>
      </Panel>
    </div>
    </div>
  );
}

/* ---------- Data ---------- */
export function RetentionSection() {
  const rows: [string, string, Tone][] = [
    ["Trustee photo ID", "Deleted 30 days after registration", "ok"],
    ["Application documents", "Kept while the client is with us, then 6 years", "warn"],
    ["Payment and accounting records", "6 years from the end of the company financial year they relate to", "ok"],
    ["Enquiries that didn't go ahead", "Deleted after 12 months", "warn"],
    ["Messages", "Kept with the application", "warn"],
    ["Audit log", "Kept for good", "ok"],
  ];
  return (
    <div className="flex flex-col gap-5">
      <Proposed>The 30-day ID deletion is agreed and the 6-year rule for accounting records comes from GOV.UK. The periods marked &ldquo;To check&rdquo; are suggestions to agree with a data protection adviser.</Proposed>
      <section className="bg-white border border-line rounded-card shadow-card overflow-x-auto">
        <table className="stack w-full text-sm">
          <thead><tr>{["Record", "How long we keep it", ""].map((h) => <th key={h} className="text-left px-5 py-2.5 text-xs font-semibold uppercase tracking-[.06em] text-faint">{h}</th>)}</tr></thead>
          <tbody>{rows.map(([r, k, t]) => <tr key={r} className="border-t border-line"><td className="px-5 py-3 font-semibold">{r}</td><td className="px-5 py-3"><Input defaultValue={k} aria-label={`${r}: how long`} /></td><td className="px-5 py-3"><Chip tone={t}>{t === "ok" ? "Agreed" : "To check"}</Chip></td></tr>)}</tbody>
        </table>
      </section>
      <Panel title="Where data is kept"><p className="text-sm">All data and documents are stored in the UK or EU, encrypted. Clients can ask for a copy of their data or for it to be deleted from their Account page.</p></Panel>
    </div>
  );
}

const services: [string, string, string][] = [
  ["Stripe", "Card payments, invoices and subscriptions", "https://stripe.com"],
  ["GoCardless", "Direct Debit", "https://gocardless.com"],
  ["Companies House", "Name checks and company data", "https://developer.company-information.service.gov.uk"],
  ["E-signature", "Trustee declarations and documents. Provider to choose", ""],
  ["ID checks", "Trustee identity. Provider to choose", ""],
  ["Calendar booking", "Free consultations (Cal.com or Calendly)", ""],
];
export function IntegrationsSection() {
  return (
    <div className="grid grid-cols-1 [&>*]:min-w-0 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {services.map(([n, d, url]) => (
        <section key={n} className="bg-white border border-line rounded-card shadow-card p-4 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">{n}</h3><Chip tone="mute">Not connected</Chip></div>
          <p className="text-[13px] text-muted flex-1">{d}</p>
          <div className="flex items-center justify-between gap-2"><Button size="sm" note="Prototype: connecting happens in the back-end phase.">Connect</Button>{url && <a href={url} target="_blank" rel="noreferrer" className="text-[13px] font-semibold text-navy inline-flex items-center gap-1">Website <ExternalLink className="size-3.5" /></a>}</div>
        </section>
      ))}
    </div>
  );
}

const log: [string, string, string, string][] = [
  ["Today 09:14", "Harun", "Settings", "Gold price changed from £1,350 to £1,400"],
  ["Today 08:51", "Sarah Ahmed", "Northside Community Food Bank", "Opened a trustee's photo ID"],
  ["Yesterday 16:02", "James Lee", "Settings", "CIO Foundation constitution template v4 approved"],
  ["Yesterday 11:30", "Priya Shah", "Kirkstall Youth Trust", "Recorded a £600 bank transfer (awaiting second approval)"],
  ["2 Dec 11:40", "Harun", "Settings", "Existing-client offer set to 25% for 12 months"],
  ["28 Nov 10:05", "Mohammed", "Settings", "Checklist step added: Bank details or first accounts"],
];
export function AuditSection() {
  return (
    <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
      <div className="flex flex-wrap gap-2 px-4 py-3 border-b border-line">{["Everything", "Settings", "Money", "Identity access", "Sign-ins"].map((f, i) => <span key={f} className={cx("px-3 py-1.5 rounded-full text-[13px] font-semibold", i === 0 ? "bg-navy text-white" : "bg-soft")}>{f}</span>)}</div>
      <table className="stack w-full text-sm">
        <thead><tr>{["When", "Who", "Where", "What"].map((h) => <th key={h} className="text-left px-5 py-2.5 text-xs font-semibold uppercase tracking-[.06em] text-faint">{h}</th>)}</tr></thead>
        <tbody>{log.map(([w, who, where, what]) => <tr key={w + what} className="border-t border-line"><td className="px-5 py-3 text-muted whitespace-nowrap">{w}</td><td className="px-5 py-3 font-semibold whitespace-nowrap">{who}</td><td className="px-5 py-3">{where}</td><td className="px-5 py-3">{what}</td></tr>)}</tbody>
      </table>
      <p className="px-5 py-3 border-t border-line text-[13px] text-muted">Nobody can edit or delete entries, including partners.</p>
    </section>
  );
}
