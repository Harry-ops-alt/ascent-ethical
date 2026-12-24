import Link from "next/link";
import { MessageCircle, Users } from "lucide-react";
import { Avatar, Panel, Stepper, Tick } from "@/components/ui";
import { stageInfo, stageOrder } from "@/lib/stages";
import { clientRoleInfo } from "@/lib/client-roles";
import type { Portal } from "@/lib/server/portal";
import type { ThreadMessage } from "@/lib/server/messages";

/** What each stage means for the client, in plain words. */
const forClient: Record<string, string> = {
  quote: "Your case manager is preparing your fixed-price quote. You'll get it by email.",
  intake: "Next, tell us about your charity in your application form.",
  documents: "We're gathering the documents the regulator needs.",
  trustees: "Each trustee completes a short checklist and ID check.",
  drafting: "We're writing your constitution. You'll be asked to read and approve it.",
  compliance: "Our compliance team is checking everything before we submit.",
  submitted: "Your application is with the regulator. We'll answer any questions they have.",
  registered: "Congratulations, you're a registered charity!",
};

export function LiveDesk({ name, portal, last, quoteWaiting }: { name: string; portal: Portal; last: ThreadMessage | null; quoteWaiting?: boolean }) {
  const first = name.split(" ")[0] || "there";
  const app = portal.app;
  const idx = app ? Math.max(stageOrder.indexOf(app.stage), 0) : 0;
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Europe/London" }).format(new Date()));
  return (
    <>
      <div>
        <p className="text-[13px] text-faint">{new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/London" }).format(new Date())}</p>
        <h1 className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em]">Good {hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}, {first}</h1>
        <p className="text-[15px] text-muted">{portal.orgName} · You&apos;re {clientRoleInfo[portal.role].article} {clientRoleInfo[portal.role].label}</p>
      </div>
      {quoteWaiting && <Link href="/portal/quote" className="rounded-card bg-navy text-white p-5 flex flex-wrap items-center justify-between gap-3"><span><span className="block text-lg font-semibold">Your fixed-price quote is ready</span><span className="text-sm text-[#CFCDE4]">Read it, add any set-up services you&apos;d like, and accept.</span></span><span className="h-10 px-4 rounded-[10px] bg-white text-navy text-sm font-semibold inline-flex items-center">See your quote</span></Link>}
      {app ? (
        <section className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-4">
          <div className="flex flex-wrap justify-between items-start gap-3"><div><p className="text-[13px] text-muted">Where your application is</p><p className="text-xl font-semibold">{stageInfo(app.stage).label}</p></div><span className="text-xs text-faint">{app.ref}</span></div>
          <div className="hidden md:block"><Stepper steps={stageOrder.map((s) => stageInfo(s).label)} current={idx} /></div>
          <p className="text-[15px]">{forClient[app.stage] ?? ""}</p>
          <div className="flex flex-wrap gap-2"><Link href="/portal/application" className="h-10 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold inline-flex items-center">See your application</Link><Link href="/portal/messages" className="h-10 px-4 rounded-[10px] border border-line shadow-card text-sm font-semibold inline-flex items-center">Message {portal.manager?.first ?? "us"}</Link></div>
        </section>
      ) : <section className="bg-white border border-line rounded-card shadow-card p-5"><p className="font-semibold">Your application is being set up</p><p className="text-sm text-muted">Your case manager will be in touch soon.</p></section>}
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-2 gap-5">
        <Panel title="Latest message" action={app ? "All messages" : undefined} actionHref="/portal/messages">
          {last ? <div className="flex gap-3"><Avatar name={last.author} size={32} /><div className="min-w-0"><p className="text-sm"><strong>{last.author}</strong> <span className="text-faint text-xs">{new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" }).format(new Date(last.at))}</span></p><p className="text-sm text-muted line-clamp-3 whitespace-pre-line">{last.body}</p></div></div>
            : <p className="text-sm text-muted flex gap-2 items-center"><MessageCircle className="size-4" />No messages yet. You can message your case manager any time.</p>}
        </Panel>
        <Panel title="Our promises to you">
          {["A named case manager, from first chat to registration", "A fixed registration fee that never goes up", "Every regulator question answered at no extra cost", "If an application is refused, we revise and resubmit it free"].map((t) => <div key={t} className="flex gap-2.5 items-start text-sm"><Tick /><span>{t}</span></div>)}
        </Panel>
      </div>
      {portal.role === "owner" && <Link href="/portal/team" className="self-start text-sm font-semibold text-navy inline-flex gap-2 items-center"><Users className="size-4" />Invite your trustees and team</Link>}
    </>
  );
}
