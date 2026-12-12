"use client";
import { usePathname } from "next/navigation";
import { Button, Chip, Crumbs, LinkTabs, Stepper } from "./ui";
import { AssistPanelButton } from "./assist-ui";
import { STAGES, type Application } from "@/lib/data";

const stageTone = { Intake: "mute", Documents: "info", Trustees: "warn", Drafting: "info", Compliance: "info", Submitted: "ok", Registered: "ok" } as const;

export function AppHeader({ app }: { app: Application }) {
  const path = usePathname();
  const base = `/admin/applications/${app.id}`;
  const early = app.paid === 0;
  const idx = STAGES.indexOf(app.stage);
  const subs = STAGES.map((_, i) => (i < idx ? ["2 Nov", "6 Nov", "12 Nov", "23 Nov", "27 Nov", "18 Nov"][i] : i === idx ? (app.stage === "Compliance" ? "1 day left" : "In progress") : ""));
  const tabs = [
    { label: "Overview", href: base },
    { label: "Intake answers", href: `${base}/intake` },
    { label: "Documents", href: `${base}/documents`, count: app.docs || "" },
    { label: "Trustees", href: `${base}/trustees`, count: 4 },
    { label: "Payments", href: `${base}/payments` },
    { label: "Messages", href: `${base}/messages`, count: app.msgs || "" },
    { label: "Regulator", href: `${base}/regulator`, count: app.stage === "Submitted" || app.id === "app-0142" ? 1 : "" },
    { label: "Audit log", href: `${base}/audit` },
  ];
  const onTab = tabs.some((t) => t.href === path);
  return (
    <>
      <Crumbs items={[{ label: "Applications", href: "/admin/applications" }, { label: app.ref }]} />
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex gap-4 items-center">
          <span aria-hidden className="size-14 rounded-[14px] text-white text-xl font-semibold flex items-center justify-center flex-none" style={{ background: `linear-gradient(135deg, ${app.color}, #4B3BB0)` }}>{app.initials}</span>
          <div>
            <div className="flex flex-wrap items-center gap-2.5"><h1 className="text-[22px] leading-[30px] sm:text-[26px] sm:leading-[34px] font-semibold tracking-[-0.02em]">{app.org}</h1><Chip tone={early ? "warn" : stageTone[app.stage]} dot>{early ? "Awaiting deposit" : app.stage === "Compliance" ? "Compliance review" : app.stage}</Chip></div>
            <p className="text-sm text-muted">{app.structure} · {app.regulator} · {app.package} package · Lead contact {app.lead}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <AssistPanelButton />
          <Button href={`${base}/messages`}>Message client</Button>
          {app.stage === "Drafting" || app.id === "app-0142" ? <Button href={`${base}/drafting`}>Drafting</Button> : null}
          <Button variant="primary" href={app.stage === "Compliance" ? "/admin/compliance" : app.stage === "Submitted" ? `${base}/regulator` : early ? `${base}/send-quote` : `${base}/submit`}>
            {app.stage === "Compliance" ? "Send for sign-off" : app.stage === "Submitted" ? "Regulator" : early ? "Resend quote" : "Submit"}
          </Button>
        </div>
      </div>
      <section className="hidden md:block bg-white border border-line rounded-card shadow-card px-5 pt-5 pb-4">
        {early ? <Stepper steps={["Quote", "Deposit", ...STAGES]} current={1} subs={["Sent today", "Waiting"]} /> : <Stepper steps={[...STAGES]} current={idx} subs={subs} />}
      </section>
      {onTab && <LinkTabs tabs={tabs} current={path} />}
    </>
  );
}
