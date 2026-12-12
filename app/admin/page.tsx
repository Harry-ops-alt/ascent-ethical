"use client";
import Link from "next/link";
import { useRole } from "@/lib/role";
import { Brief, ComingUp, DoNow, Greeting, ReadyForYou, Waiting, AssistTag } from "@/components/desk";
import { Avatar, Bar, Button, Panel, StatStrip } from "@/components/ui";

export default function AdminDesk() {
  const { role } = useRole();
  if (role === "super_admin") return <LeadDesk />;
  if (role === "compliance") return <ComplianceDesk />;
  if (role === "finance") return <FinanceDesk />;
  return <CaseOfficerDesk />;
}

function CaseOfficerDesk() {
  return (
    <>
      <Greeting name="Sarah" sub="5 things need you today. Assist has 3 drafts ready." />
      <Brief links={[{ label: "Highland Hospice", href: "/admin/applications/app-0139" }, { label: "Northside question", href: "/admin/applications/app-0142/regulator" }, { label: "Grace’s passport", href: "/admin/applications/app-0142/documents" }]}>
        Overnight, <strong>Grace Ali</strong> uploaded her passport and Assist checked it: all clear. The Commission asked Northside a question (due 10 Dec). Start with <strong>Highland Hospice</strong>: it&apos;s 1 day past its service level.
      </Brief>
      <StatStrip items={[{ label: "On time this month", value: "94%", tone: "#1E7A4F" }, { label: "Applications I own", value: "11" }, { label: "Due this week", value: "8" }, { label: "Waiting on clients", value: "4", tone: "#8A5A00" }]} />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
        <div className="flex flex-col gap-5">
          <DoNow items={[
            { title: "Fix financial projections", context: "Highland Hospice Friends", why: "1 day past service level", chip: ["Overdue", "bad"], action: "Open", href: "/admin/applications/app-0139", primary: true },
            { title: "Approve Grace Ali’s passport", context: "Northside Community Food Bank", why: "Assist checked it: all 4 checks pass", chip: ["Due today", "warn"], action: "Review", href: "/admin/applications/app-0142/documents" },
            { title: "Send constitution to Amina", context: "Northside Community Food Bank", why: "Blocks compliance review", chip: ["Due today", "warn"], action: "Open", href: "/admin/applications/app-0142/drafting" },
            { title: "Consultation with Hannah Price", context: "Kirkstall Youth Trust", why: "Video call", chip: ["14:00", "info"], action: "Join", href: "/admin/enquiries" },
            { title: "Reply to Fatima Khan’s enquiry", context: "Bright Futures Bradford", why: "Waiting 26 hours", chip: ["Due today", "warn"], action: "Reply", href: "/admin/enquiries" },
          ]} />
          <ReadyForYou saved="~1 h 20 m" items={[
            { id: "r1", title: "Reply to the Commission’s question", context: "Northside Community Food Bank · due 10 Dec", confidence: "High", body: <>&ldquo;The food bank is open to the public Tuesday to Saturday, 10am to 4pm, with a community lunch on the last Sunday of each month&hellip;&rdquo; <span className="text-faint">· from intake answers and Amina&apos;s message of 26 Nov</span></> },
            { id: "r2", title: "Reminder to Peter Shaw", context: "Northside · proof of address", confidence: "High", body: <>&ldquo;Hi Peter, thanks for sending your proof of address. The photo came out a little blurry. Could you take another in good light?&hellip;&rdquo;</> },
            { id: "r3", title: "3 follow-up questions for Al-Noor", context: "Al-Noor Education Trust · intake gaps", confidence: "Medium", body: <>1. Will classes be free? 2. Who can attend? 3. Roughly how many students in year one? <span className="text-faint">· the public benefit answer is too vague for the Commission</span></> },
          ]} />
        </div>
        <div className="flex flex-col gap-5">
          <Waiting rows={[{ what: "Opening hours answer", who: "Amina Khan", color: "#C2410C", since: "waiting 6 days" }, { what: "Declaration signature", who: "Yusuf Patel", color: "#0F766E", since: "waiting 2 days" }, { what: "Compliance sign-off", who: "James Lee", color: "#1E7A4F", since: "waiting 1 day" }]} />
          <ComingUp rows={[{ when: "Today", what: "Consultation: Kirkstall Youth Trust", sub: "14:00 · video", color: "#2F6FDB" }, { when: "Mon", what: "Highland Hospice: OSCR deadline", sub: "Answer due", color: "#B42318" }, { when: "Tue", what: "Deposit due: Seacroft Boxing Club", sub: "£600", color: "#1E7A4F" }, { when: "10 Dec", what: "Northside: Commission reply due", sub: "Draft ready", color: "#C9A227" }]} />
          <Panel title="Mentions">
            {[{ n: "James Lee", c: "#1E7A4F", t: "mentioned you on Highland Hospice: “@Sarah can you check the grant letter?”", w: "1 h" }, { n: "Amina Khan", c: "#C2410C", t: "replied in Messages", w: "2 h" }].map((m) => (
              <div key={m.t} className="flex items-start gap-2.5"><Avatar name={m.n} color={m.c} size={26} /><p className="text-sm"><strong>{m.n}</strong> {m.t} <span className="text-xs text-faint">{m.w}</span></p></div>
            ))}
          </Panel>
        </div>
      </div>
    </>
  );
}

function LeadDesk() {
  return (
    <>
      <Greeting name="Harun" sub="3 approvals are waiting on you. 1 application needs attention." />
      <Brief links={[{ label: "Approvals (3)", href: "#approvals" }, { label: "Highland Hospice", href: "/admin/applications/app-0139" }, { label: "Rebalance workload", href: "#team" }]}>
        A good week: <strong>5 charities registered</strong> and revenue is up 12%. Tom is at 90% capacity, so Assist suggests moving one application to Sarah. Highland Hospice is the one to watch.
      </Brief>
      <StatStrip items={[{ label: "Revenue this month", value: "£18,420" }, { label: "New enquiries", value: "9" }, { label: "Enquiry to client", value: "46%", tone: "#1E7A4F" }, { label: "Registered this month", value: "5", tone: "#1E7A4F" }]} />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-2 gap-5 items-start">
        <div className="flex flex-col gap-5" id="approvals">
          <Panel title="Only you can approve">
            {[["Refund request · St Anne’s Pantry", "£2,400 · Finance recommends partial"], ["Approve new partner · Ahmed & Co Accountants", "15% · bank details verified"], ["Partner payouts for 1 Dec", "3 partners · £1,284"]].map(([t, s]) => (
              <div key={t} className="flex flex-wrap items-center gap-3"><div className="flex-1 min-w-[200px]"><p className="text-sm font-semibold">{t}</p><p className="text-xs text-faint">{s}</p></div><Button size="sm" variant="primary">Approve</Button><Button size="sm">View</Button></div>
            ))}
          </Panel>
          <Panel title="Applications at risk" action="All" actionHref="/admin/applications">
            {[["Highland Hospice Friends", "Overdue 1 day · Tom Reid", 82], ["Glasgow Refugee Aid", "Trustee ID missing 9 days", 64], ["Al-Noor Education Trust", "Client quiet 5 days", 41]].map(([a, b, p]) => (
              <div key={a as string} className="flex items-center gap-3"><div className="flex-1"><p className="text-sm font-semibold">{a}</p><p className="text-xs text-faint">{b}</p></div><span className="w-24"><Bar value={p as number} color={(p as number) > 70 ? "#B42318" : "#C9A227"} /></span><span className="w-16 text-right text-xs text-muted">{p}% risk</span></div>
            ))}
            <p className="text-xs text-faint"><AssistTag>Predicted by Assist</AssistTag> from service levels, response times and missing items.</p>
          </Panel>
        </div>
        <div className="flex flex-col gap-5" id="team">
          <Panel title="Team workload">
            {[["Sarah Ahmed", "#6D5BD0", 78, "11 active"], ["Tom Reid", "#2F6FDB", 90, "13 active"], ["James Lee", "#1E7A4F", 45, "3 reviews"]].map(([n, c, p, a]) => (
              <div key={n as string} className="flex items-center gap-2.5"><Avatar name={n as string} color={c as string} size={28} /><span className="flex-1 text-sm">{n}</span><span className="w-32"><Bar value={p as number} color={(p as number) > 85 ? "#B42318" : "#1E1850"} /></span><span className="w-16 text-right text-xs text-muted">{a}</span></div>
            ))}
            <p className="rounded-lg bg-tint-2 px-3 py-2.5 text-[13px]"><AssistTag>Suggestion</AssistTag> Move Seacroft Boxing Club from Tom to Sarah to balance the load. <button className="font-semibold text-navy underline">Do it</button></p>
          </Panel>
          <ComingUp rows={[{ when: "Mon", what: "Partner call: CVS West Yorkshire", sub: "10:00", color: "#2F6FDB" }, { when: "1 Dec", what: "Partner payouts", sub: "£1,284", color: "#1E7A4F" }, { when: "3 Dec", what: "VAT return due", sub: "Finance", color: "#C9A227" }]} />
        </div>
      </div>
    </>
  );
}

function ComplianceDesk() {
  return (
    <>
      <Greeting name="James" sub="3 reviews waiting. The oldest is due tomorrow." />
      <Brief links={[{ label: "Open the queue", href: "/admin/compliance" }]}>
        Assist pre-checked all 3 reviews overnight. <strong>Northside</strong> passes 5 of 7 checks; income doesn&apos;t match the projections. <strong>Highland Hospice</strong> came back with the fix you asked for.
      </Brief>
      <DoNow title="Reviews waiting" items={[
        { title: "Northside Community Food Bank", context: "CIO · Charity Commission · Sarah Ahmed", why: "5 of 7 checks pre-passed", chip: ["Due tomorrow", "warn"], action: "Review", href: "/admin/compliance", primary: true },
        { title: "Highland Hospice Friends", context: "SCIO · OSCR · Tom Reid", why: "Returned fixed", chip: ["Overdue 1 day", "bad"], action: "Review", href: "/admin/compliance" },
        { title: "Kinship Carers Network", context: "Company · Charity Commission", why: "Not yet pre-checked", chip: ["In 3 days", "mute"], action: "Review", href: "/admin/compliance" },
      ]} />
    </>
  );
}

function FinanceDesk() {
  return (
    <>
      <Greeting name="Priya" sub="2 failed payments and 1 recorded payment to approve." />
      <Brief links={[{ label: "Finance", href: "/admin/finance" }]}>
        Assist matched <strong>4 of 5</strong> bank transfers to invoices overnight. One from &ldquo;KIRKSTALL Q0163&rdquo; is waiting for your second approval.
      </Brief>
      <DoNow title="Money to sort" items={[
        { title: "Approve recorded payment · £600", context: "Kirkstall Youth Trust · bank transfer", why: "Recorded by Sarah, needs a second person", chip: ["Today", "warn"], action: "Approve", href: "/admin/finance", primary: true },
        { title: "Direct Debit failed · £700", context: "Riverside Youth Trust", why: "Retry scheduled 23 Nov", chip: ["Failed", "bad"], action: "Retry", href: "/admin/finance" },
        { title: "Invoice 8 days overdue", context: "Northside Foodbank · website", why: "No reply to 2 reminders", chip: ["Overdue", "bad"], action: "Remind", href: "/admin/finance" },
        { title: "Partner payouts for 1 Dec", context: "3 partners · £1,284", why: "Needs Super Admin approval after you", chip: ["1 Dec", "info"], action: "Prepare", href: "/admin/partners" },
      ]} />
      <p className="text-sm text-muted">Need more? <Link href="/admin/finance" className="font-semibold text-navy">Open Finance</Link></p>
    </>
  );
}
