"use client";
import Link from "next/link";
import { useRole } from "@/lib/role";
import { Brief, Checklist, Greeting, AssistTag } from "@/components/desk";
import { Avatar, Bar, Button, Chip, OpenDot, Panel, Stepper, cx } from "@/components/ui";

export default function ClientDesk() {
  const { role } = useRole();
  if (role === "trustee") return <TrusteeDesk />;
  return <OwnerDesk />;
}

export function CaseManagerCard({ line = "Replies within a working day" }: { line?: string }) {
  return (
    <section className="bg-white border border-line rounded-card shadow-card p-4 flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="relative"><Avatar name="Sarah Ahmed" color="#6D5BD0" size={44} /><span className="absolute right-0 bottom-0 size-[11px] rounded-full bg-ok border-2 border-white" /></span>
        <div><p className="font-semibold">Sarah Ahmed</p><p className="text-[13px] text-muted">Your case manager · {line}</p></div>
      </div>
      <div className="flex gap-2"><Button variant="primary" href="/portal/messages">Message</Button><Button>Book a call</Button></div>
    </section>
  );
}

function OwnerDesk() {
  const { role, person } = useRole();
  const first = (["owner", "contributor", "viewer"].includes(role) ? person.name : "Amina Khan").split(" ")[0];
  const viewer = role === "viewer";
  const tasks = role === "contributor"
    ? [{ t: "Upload the Leeds Foundation grant letter", s: "Sarah asked you. A photo or PDF is fine", d: "Due Fri", a: "Upload", h: "/portal/documents" }]
    : [
        { t: "Check Sarah’s reply to the Commission", s: "She drafted it from what you told her. 1 minute", d: "Due Mon", a: "Check reply", h: "/portal/messages" },
        { t: "Upload the Leeds Foundation grant letter", s: "A photo or PDF is fine", d: "Due Fri", a: "Upload", h: "/portal/documents" },
      ];
  return (
    <>
      <Greeting name={first} search={false} sub={viewer ? "Here’s how Northside’s application is going." : `${tasks.length === 1 ? "1 quick thing" : "2 quick things"} for you, then put your feet up.`} />
      {!viewer && (
        <Brief links={[{ label: "Check the reply", href: "/portal/messages" }, { label: "Grant letter", href: "/portal/documents" }]}>
          Sarah has drafted a reply to the <strong>Commission&apos;s question</strong> about your opening hours. It just needs your OK. Everything else is on track.
        </Brief>
      )}
      <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
        <div className="flex flex-col gap-5">
          {!viewer && (
            <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4"><h2 className="text-[17px] font-semibold">For you to do <span className="text-faint font-medium">{tasks.length}</span></h2><span className="text-[13px] text-muted">About 4 minutes</span></div>
              {tasks.map((x, i) => (
                <div key={x.t} className="flex flex-wrap sm:flex-nowrap items-center gap-3.5 px-5 py-3.5 border-t border-line">
                  <OpenDot size={22} />
                  <div className="flex-1 min-w-[180px]"><p className="font-semibold">{x.t}</p><p className="text-[13px] text-muted">{x.s}</p></div>
                  <Chip tone="warn">{x.d}</Chip>
                  <Button variant={i === 0 ? "primary" : "secondary"} href={x.h}>{x.a}</Button>
                </div>
              ))}
            </section>
          )}
          <section className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-3"><h2 className="text-[17px] font-semibold">Your application</h2><Chip tone="info" dot>With the Charity Commission</Chip></div>
            <div className="hidden sm:block"><Stepper steps={["Application", "Compliance", "Submitted", "Commission review", "Registered"]} current={3} subs={["Done", "16 Nov", "18 Nov", "Day 6", ""]} /></div>
            <div className="sm:hidden"><Bar value={75} color="#1E1850" h={8} /></div>
            <p className="text-sm text-muted">Expected decision: mid to late January. <Link href="/portal/application" className="font-semibold text-navy">See details</Link></p>
          </section>
          <Panel title="Waiting on your team" action="Team" actionHref="/portal/team">
            {[["Peter Shaw", "#6D5BD0", "New photo of proof of address · 4 days"], ["Yusuf Patel", "#0F766E", "Sign his declaration · 2 days"]].map(([n, c, t]) => (
              <div key={n} className="flex items-center gap-3"><Avatar name={n} color={c} size={30} /><div className="flex-1"><p className="text-sm font-semibold">{n}</p><p className="text-xs text-faint">{t}</p></div>{!viewer && <button className="text-[13px] font-semibold text-navy">Remind</button>}</div>
            ))}
          </Panel>
        </div>
        <div className="flex flex-col gap-5">
          <CaseManagerCard />
          <section className="rounded-[14px] p-4 border border-[#E4E0F5] flex flex-col gap-2.5" style={{ background: "linear-gradient(135deg, #F5F4FB 0%, #FFF1EC 100%)" }}>
            <AssistTag>Ask anything</AssistTag>
            <p className="font-semibold">Questions about your application?</p>
            {["What happens after the Commission replies?", "What does a trustee actually do?", "When will we need a bank account?"].map((q) => (
              <Link key={q} href="/portal/assist" className="text-sm px-3 py-2 bg-white rounded-[10px] border border-[#E4E0F5]">{q}</Link>
            ))}
            <p className="text-xs text-faint">For anything about your case, Sarah is the one to ask.</p>
          </section>
        </div>
      </div>
    </>
  );
}

function TrusteeDesk() {
  return (
    <>
      <Greeting name="Yusuf" search={false} sub="One thing left: sign your declaration." />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
        <div className="flex flex-col gap-5">
          <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
            <div className="px-5 py-4"><h2 className="text-[17px] font-semibold">Your trustee checklist</h2><p className="text-[13px] text-muted">3 of 4 done · about 2 minutes left</p></div>
            <Checklist items={[{ label: "Your details", done: true }, { label: "Eligibility question", done: true }, { label: "Photo ID", done: true }, { label: "Sign your declaration", done: false, href: "/invite/yusuf/trustee?step=3" }]} />
          </section>
          <section className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-2.5">
            <h2 className="text-[17px] font-semibold">How the charity is doing</h2>
            <p className="text-sm text-muted">Northside Community Food Bank is with the Charity Commission. You&apos;ll get an email when it&apos;s registered.</p>
            <Bar value={80} color="#1E7A4F" h={8} />
          </section>
        </div>
        <div className="flex flex-col gap-5">
          <section className={cx("rounded-[14px] p-4 border border-[#E4E0F5] flex flex-col gap-2")} style={{ background: "linear-gradient(135deg, #F5F4FB 0%, #FFF1EC 100%)" }}>
            <AssistTag>In plain English</AssistTag>
            <p className="font-semibold">What am I signing?</p>
            <p className="text-sm text-muted">A promise that you&apos;re allowed to be a trustee and will act in the charity&apos;s best interests. It doesn&apos;t make you personally liable for the charity&apos;s debts.</p>
            <Link href="/portal/assist" className="text-[13px] font-semibold text-navy">Ask another question</Link>
          </section>
          <CaseManagerCard />
        </div>
      </div>
    </>
  );
}
