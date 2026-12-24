"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { FolderOpen, Search } from "lucide-react";
import { Avatar, Bar, Chip, EmptyState, PageHead, StatStrip, cx } from "@/components/ui";
import { closedStages, stageInfo, stageOrder } from "@/lib/stages";
import type { AppRow } from "@/lib/server/applications";

const tabs = ["In progress", "Needs attention", "Waiting on client", "With regulator", "Registered", "All"] as const;
const ago = (d: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(d));
const step = (a: AppRow) => Math.max(stageOrder.indexOf(a.stage), 0);

export function LiveList({ rows, role }: { rows: AppRow[]; role: string | null }) {
  const [tab, setTab] = useState<(typeof tabs)[number]>("In progress");
  const [q, setQ] = useState("");
  const live = rows.filter((a) => !closedStages.includes(a.stage));
  const attention = (a: AppRow) => a.due.tone === "bad" || a.due.tone === "warn" || a.overdueTasks > 0;
  const list = useMemo(() => rows.filter((a) => {
    if (q && !`${a.org} ${a.ref} ${a.contact ?? ""}`.toLowerCase().includes(q.toLowerCase())) return false;
    if (tab === "In progress") return !closedStages.includes(a.stage);
    if (tab === "Needs attention") return !closedStages.includes(a.stage) && attention(a);
    if (tab === "Waiting on client") return stageInfo(a.stage).who === "client";
    if (tab === "With regulator") return a.stage === "submitted";
    if (tab === "Registered") return a.stage === "registered";
    return true;
  }), [rows, q, tab]);
  const year = new Date().getFullYear();
  const sub = role === "case_officer" ? "Your applications. Click a row to open it." : role === "finance" ? "Status and payments for every application." : "Every charity we're registering, in one list. Click a row to open it.";
  return (
    <>
      <PageHead title="Applications" sub={sub} actions={role !== "finance" && <><Link href="/admin/pipeline" className="h-10 px-4 rounded-[10px] border border-line shadow-card text-sm font-semibold inline-flex items-center">Board view</Link><Link href="/admin/applications/new" className="h-10 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold inline-flex items-center">+ New application</Link></>} />
      <StatStrip items={[
        { label: "In progress", value: String(live.length) },
        { label: "Needs attention", value: String(live.filter(attention).length), tone: live.some(attention) ? "#B42318" : undefined },
        { label: "Waiting on client", value: String(live.filter((a) => stageInfo(a.stage).who === "client").length) },
        { label: "With regulator", value: String(rows.filter((a) => a.stage === "submitted").length) },
        { label: `Registered in ${year}`, value: String(rows.filter((a) => a.stage === "registered" && new Date(a.stageChangedAt).getFullYear() === year).length), tone: "#1E7A4F" },
      ]} />
      <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
        <div role="tablist" className="flex gap-5 px-4 border-b border-line overflow-x-auto">
          {tabs.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cx("py-3 -mb-px text-sm whitespace-nowrap", tab === t ? "border-b-2 border-navy text-navy font-semibold" : "text-muted font-medium")}>{t}</button>)}
        </div>
        <div className="px-4 py-3"><label className="flex items-center gap-2 h-9 px-2.5 rounded-lg border border-line w-full sm:w-72"><Search className="size-4 text-faint" /><input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search applications" placeholder="Search charity, reference, person" className="flex-1 outline-none text-sm" /></label></div>
        {rows.length === 0 ? <div className="p-5"><EmptyState icon={<FolderOpen className="size-6" />} title="No applications yet" text="Convert an enquiry, or start a new application." /></div> : <>
          <ul className="md:hidden">
            {list.map((a) => (
              <li key={a.id} className="border-t border-line">
                <Link href={`/admin/applications/${a.id}`} className="flex gap-3 px-4 py-3.5 active:bg-soft">
                  <span className="size-10 rounded-[10px] text-white text-xs font-semibold flex items-center justify-center flex-none" style={{ background: a.colour }}>{a.initials}</span>
                  <span className="flex-1 min-w-0 flex flex-col gap-1.5">
                    <span className="flex items-start justify-between gap-2"><span className="font-semibold leading-snug">{a.org}</span>{a.manager && <Avatar name={a.manager} size={22} />}</span>
                    <span className="inline-flex gap-1.5 items-center text-[13px]"><span className="size-2 rounded-full" style={{ background: stageInfo(a.stage).colour }} />{a.stageLabel}<span className="text-faint">· {a.regulator}</span></span>
                    <span className="flex items-center justify-between gap-2"><span className="text-[13px] text-muted truncate">{a.next ?? ""}</span><Chip tone={a.due.tone}>{a.due.label}</Chip></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="hidden md:block overflow-x-auto"><table className="w-full text-sm">
            <thead className="bg-[#FAFAFC]"><tr>{["Charity", "Stage", "Next action", "Case manager", "Package", "Updated"].map((h, i) => <th key={h} scope="col" className={cx("px-4 py-2.5 text-xs font-semibold uppercase tracking-[.04em] text-muted whitespace-nowrap", i === 5 ? "text-right" : "text-left")}>{h}</th>)}</tr></thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id} className="hover:bg-[#FAFAFC]">
                  <td className="px-4 py-3 border-t border-line"><Link href={`/admin/applications/${a.id}`} className="flex items-center gap-3"><span className="size-[34px] rounded-[9px] text-white text-xs font-semibold flex items-center justify-center flex-none" style={{ background: a.colour }}>{a.initials}</span><span><span className="block font-semibold whitespace-nowrap">{a.org}{a.priority === "deadline" && <Chip tone="warn" className="ml-2">Deadline</Chip>}</span><span className="text-xs text-faint">{a.ref} · {a.structure} · {a.regulator}</span></span></Link></td>
                  <td className="px-4 py-3 border-t border-line"><div className="flex flex-col gap-1.5 min-w-[130px]"><span className="inline-flex gap-1.5 items-center text-[13px] font-medium"><span className="size-2 rounded-full" style={{ background: stageInfo(a.stage).colour }} />{a.stageLabel}</span><Bar value={((step(a) + 1) / stageOrder.length) * 100} h={4} /></div></td>
                  <td className="px-4 py-3 border-t border-line"><span className="block text-[13px] whitespace-nowrap">{a.next ?? ""}</span><Chip tone={a.due.tone} className="mt-1">{a.due.label}</Chip>{a.overdueTasks > 0 && <Chip tone="bad" className="mt-1 ml-1">{a.overdueTasks} task{a.overdueTasks === 1 ? "" : "s"} late</Chip>}</td>
                  <td className="px-4 py-3 border-t border-line">{a.manager ? <span className="inline-flex gap-2 items-center text-[13px] whitespace-nowrap"><Avatar name={a.manager} size={24} />{a.manager}</span> : <span className="text-[13px] text-faint">Nobody yet</span>}</td>
                  <td className="px-4 py-3 border-t border-line text-[13px]">{a.package ?? ""}</td>
                  <td className="px-4 py-3 border-t border-line text-right text-xs text-faint whitespace-nowrap">{ago(a.updatedAt)}</td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-muted border-t border-line">No applications match.</td></tr>}
            </tbody>
          </table></div>
          <p className="px-4 py-3 border-t border-line text-[13px] text-muted">Showing {list.length} of {rows.length}</p>
        </>}
      </section>
    </>
  );
}
