"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Construction } from "lucide-react";
import { Chip, Crumbs, LinkTabs, Stepper } from "@/components/ui";
import { stageInfo, stageOrder } from "@/lib/stages";
import type { AppRow } from "@/lib/server/applications";

const tabsFor = (base: string, unread: number) => [
  { label: "Overview", href: base },
  { label: "Intake answers", href: `${base}/intake` },
  { label: "Documents", href: `${base}/documents` },
  { label: "Trustees", href: `${base}/trustees` },
  { label: "Payments", href: `${base}/payments` },
  { label: unread ? `Messages (${unread} new)` : "Messages", href: `${base}/messages` },
  { label: "Regulator", href: `${base}/regulator` },
  { label: "Audit log", href: `${base}/audit` },
];

/** Which sprint brings each tab, while it isn't built yet. */
const comingIn: [string, string, number][] = [
  ["/intake", "Intake answers", 5], ["/documents", "Documents", 5], ["/trustees", "Trustees", 7], 
  ["/regulator", "Regulator", 8], ["/audit", "Audit log", 3], ["/drafting", "Drafting", 6], ["/submit", "Submission", 8], ["/fill", "Filling in the form", 5],
];
const live = ["/messages", "/send-quote", "/payments"];

export function LiveAppHeader({ app, role, unread = 0 }: { app: AppRow; role: string | null; unread?: number }) {
  const path = usePathname();
  const base = `/admin/applications/${app.id}`;
  const idx = Math.max(stageOrder.indexOf(app.stage), 0);
  const tabs = tabsFor(base, unread).filter((t) => role !== "finance" || ["Overview", "Payments", "Audit log"].includes(t.label));
  return (
    <>
      <Crumbs items={[{ label: "Applications", href: "/admin/applications" }, { label: app.ref }]} />
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex gap-4 items-center min-w-0">
          <span aria-hidden className="size-14 rounded-[14px] text-white text-xl font-semibold flex items-center justify-center flex-none" style={{ background: `linear-gradient(135deg, ${app.colour}, #4B3BB0)` }}>{app.initials}</span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5"><h1 className="text-[22px] leading-[30px] sm:text-[26px] sm:leading-[34px] font-semibold tracking-[-0.02em]">{app.org}</h1><Chip tone={app.due.tone === "mute" ? "info" : app.due.tone} dot>{app.stageLabel}</Chip>{app.priority === "deadline" && <Chip tone="warn">Deadline</Chip>}</div>
            <p className="text-sm text-muted">{app.ref} · {app.structure} · {app.regulator}{app.package ? ` · ${app.package}` : ""}{app.contact ? ` · Lead contact ${app.contact}` : ""}</p>
          </div>
        </div>
        {<div className="flex flex-wrap gap-2">{["quote", "intake"].includes(app.stage) && <Link href={`${base}/send-quote`} className="h-10 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold inline-flex items-center">Quote</Link>}{role !== "finance" && <Link href={`${base}/messages`} className="h-10 px-4 rounded-[10px] border border-line shadow-card text-sm font-semibold inline-flex items-center gap-2">Message client{unread > 0 && <span className="rounded-full bg-coral text-white px-1.5 text-[11px] leading-[18px]">{unread} new</span>}</Link>}</div>}
      </div>
      <section className="hidden md:block bg-white border border-line rounded-card shadow-card px-5 pt-5 pb-4">
        <Stepper steps={stageOrder.map((s) => stageInfo(s).label)} current={idx} subs={stageOrder.map((_, i) => (i === idx ? app.due.label : ""))} />
      </section>
      <LinkTabs tabs={tabs} current={path} />
    </>
  );
}

export function LiveTabGate({ id, children }: { id: string; children: React.ReactNode }) {
  const rest = usePathname().replace(`/admin/applications/${id}`, "");
  if (!rest || live.some((p) => rest.startsWith(p))) return <>{children}</>;
  const c = comingIn.find(([p]) => rest.startsWith(p));
  return (
    <section className="bg-white border border-line rounded-card shadow-card p-8 text-center flex flex-col items-center gap-2">
      <span className="size-12 rounded-full bg-tint flex items-center justify-center"><Construction className="size-6 text-navy" /></span>
      <h2 className="text-lg font-semibold">{c ? `${c[1]} arrives in Sprint ${c[2]}` : "Not built yet"}</h2>
      <p className="text-sm text-muted max-w-[420px]">The design for this is approved. On staging it stays empty until its sprint, so nobody mistakes sample data for a real charity&apos;s.</p>
    </section>
  );
}
