"use client";
import { usePathname } from "next/navigation";
import { Button, Chip, Crumbs, LinkTabs, Stepper } from "./ui";
import { AssistPanelButton } from "./assist-ui";
import { STAGES, type Application } from "@/lib/data";
import { useRole } from "@/lib/role";
import { actionAccess, appTabAccess, asStaff, type AppTab } from "@/lib/permissions";

const stageTone = { Intake: "mute", Documents: "info", Trustees: "warn", Drafting: "info", Compliance: "info", Submitted: "ok", Registered: "ok" } as const;

export function AppHeader({ app }: { app: Application }) {
  const path = usePathname();
  const staff = asStaff(useRole().role);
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
  ].filter((t) => appTabAccess[staff].includes(t.label as AppTab));
  const onTab = !["/drafting", "/submit", "/fill", "/send-quote"].some((x) => path.startsWith(base + x));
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
          {actionAccess.messageClient.includes(staff) && <Button href={`${base}/messages`}>Message client</Button>}
          {staff !== "finance" && (app.stage === "Drafting" || app.id === "app-0142") ? <Button href={`${base}/drafting`}>Drafting</Button> : null}
          {(app.stage === "Compliance" ? actionAccess.messageClient : actionAccess.submit).includes(staff) && <Button variant="primary" href={app.stage === "Compliance" ? "/admin/compliance" : app.stage === "Submitted" ? `${base}/regulator` : early ? `${base}/send-quote` : `${base}/submit`}>
            {app.stage === "Compliance" ? (staff === "compliance" ? "Review and sign off" : "Send for sign-off") : app.stage === "Submitted" ? "Regulator" : early ? "Resend quote" : "Submit"}
          </Button>}
        </div>
      </div>
      <section className="hidden md:block bg-white border border-line rounded-card shadow-card px-5 pt-5 pb-4">
        {early ? <Stepper steps={["Quote", "Deposit", ...STAGES]} current={1} subs={["Sent today", "Waiting"]} /> : <Stepper steps={[...STAGES]} current={idx} subs={subs} />}
      </section>
      {onTab && <LinkTabs tabs={tabs} current={path} />}
    </>
  );
}

const tabBySuffix: [string, AppTab][] = [["/intake", "Intake answers"], ["/documents", "Documents"], ["/trustees", "Trustees"], ["/payments", "Payments"], ["/messages", "Messages"], ["/regulator", "Regulator"], ["/audit", "Audit log"]];

/** Hides application pages a role can't open, even when reached by a direct link. */
export function AppTabGuard({ id, assignedTo, children }: { id: string; assignedTo: string; children: React.ReactNode }) {
  const path = usePathname();
  const { role } = useRole();
  const staff = asStaff(role);
  const rest = path.replace(`/admin/applications/${id}`, "");
  const tab = tabBySuffix.find(([s]) => rest.startsWith(s))?.[1];
  const tabOk = !tab || appTabAccess[staff].includes(tab);
  const workOk = !["/drafting", "/submit", "/fill", "/send-quote"].some((s) => rest.startsWith(s)) || staff !== "finance";
  const assignedOk = staff !== "case_officer" || assignedTo === "sarah";
  if (tabOk && workOk && assignedOk) return <>{children}</>;
  return (
    <section className="bg-white border border-line rounded-card shadow-card p-8 text-center flex flex-col items-center gap-2">
      <h2 className="text-lg font-semibold">{assignedOk ? "This part of the application isn't part of your role" : "This application is assigned to another case officer"}</h2>
      <p className="text-sm text-muted">{assignedOk ? "Ask a partner if you need access." : "Case officers see their own applications. Ask a partner to reassign it if you need to work on it."}</p>
    </section>
  );
}
