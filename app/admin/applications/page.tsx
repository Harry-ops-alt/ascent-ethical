"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ApplicationService } from "@/lib/services";
import { useRole } from "@/lib/role";
import { applicationScope, asStaff } from "@/lib/permissions";
import { people, stageColor, STAGES } from "@/lib/data";
import { Avatar, Bar, Button, Chip, PageHead, StatStrip, cx } from "@/components/ui";

const tabs = ["All", "Needs attention", "Waiting on client", "With regulator", "Registered"] as const;

export default function Applications() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("All");
  const [q, setQ] = useState("");
  const { role } = useRole();
  const staff = asStaff(role);
  const all = ApplicationService.list().filter((a) => applicationScope[staff] !== "assigned" || a.owner === "sarah");
  const rows = useMemo(() => all.filter((a) => {
    if (q && !(a.org + a.ref + a.lead).toLowerCase().includes(q.toLowerCase())) return false;
    if (tab === "Needs attention") return a.dueTone === "bad" || a.dueTone === "warn";
    if (tab === "Waiting on client") return a.next.toLowerCase().includes("client") || a.next.toLowerCase().includes("awaiting");
    if (tab === "With regulator") return a.stage === "Submitted";
    if (tab === "Registered") return a.stage === "Registered";
    return a.stage !== "Registered";
  }), [all, q, tab]);
  return (
    <>
      <PageHead title="Applications" sub={applicationScope[staff] === "assigned" ? "Your applications. Click a row to open it." : applicationScope[staff] === "status only" ? "Status and payments for every application." : "Every charity we're registering, in one list. Click a row to open it."} actions={staff === "finance" ? undefined : <><Button href="/admin/pipeline">Board view</Button><Button variant="primary" href="/admin/applications/new">+ New application</Button></>} />
      <StatStrip items={[{ label: "In progress", value: "24", sub: "£15,850 in fees" }, { label: "Needs attention", value: "4", tone: "#B42318", sub: "2 overdue" }, { label: "Waiting on client", value: "3", sub: "longest 6 days" }, { label: "With regulator", value: "5", sub: "avg. day 19" }, { label: "Registered this year", value: "38", tone: "#1E7A4F" }]} />
      <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
        <div role="tablist" className="flex gap-5 px-4 border-b border-line overflow-x-auto">
          {tabs.map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cx("py-3 -mb-px text-sm whitespace-nowrap", tab === t ? "border-b-2 border-navy text-navy font-semibold" : "text-muted font-medium")}>{t}</button>)}
        </div>
        <div className="flex flex-wrap gap-2 items-center justify-between px-4 py-3">
          <label className="flex items-center gap-2 h-9 px-2.5 rounded-lg border border-line w-full sm:w-72"><Search className="size-4 text-faint" /><input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search applications" placeholder="Search charity, reference, person" className="flex-1 outline-none text-sm" /></label>
          <div className="flex gap-2"><Button size="sm">Export</Button><Button size="sm">Columns</Button></div>
        </div>
        <ul className="md:hidden">
          {rows.map((a) => {
            const cm = people[a.owner]; const st = STAGES.indexOf(a.stage) + 1;
            return (
              <li key={a.id} className="border-t border-line">
                <Link href={`/admin/applications/${a.id}`} className="flex gap-3 px-4 py-3.5 active:bg-soft">
                  <span className="size-10 rounded-[10px] text-white text-xs font-semibold flex items-center justify-center flex-none" style={{ background: a.color }}>{a.initials}</span>
                  <span className="flex-1 min-w-0 flex flex-col gap-1.5">
                    <span className="flex items-start justify-between gap-2"><span className="font-semibold leading-snug">{a.org}</span><Avatar name={cm.name} color={cm.color} size={22} /></span>
                    <span className="inline-flex gap-1.5 items-center text-[13px]"><span className="size-2 rounded-full" style={{ background: stageColor[a.stage] }} />{a.stage}<span className="text-faint tabular">{st}/7</span><span className="text-faint">· {a.regulator}</span></span>
                    <span className="flex items-center justify-between gap-2"><span className="text-[13px] text-muted truncate">{a.next}</span><Chip tone={a.dueTone}>{a.due}</Chip></span>
                  </span>
                </Link>
              </li>
            );
          })}
          {rows.length === 0 && <li className="px-4 py-10 text-center text-muted border-t border-line">No applications match.</li>}
        </ul>
        <div className="hidden md:block overflow-x-auto"><table className="w-full text-sm">
          <thead className="bg-[#FAFAFC]"><tr>{["Charity", "Stage", "Next action", "Case manager", "Package", "Paid", "Updated"].map((h, i) => <th key={h} scope="col" className={cx("px-4 py-2.5 text-xs font-semibold uppercase tracking-[.04em] text-muted whitespace-nowrap", i === 6 ? "text-right" : "text-left")}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((a) => {
              const cm = people[a.owner]; const st = STAGES.indexOf(a.stage) + 1; const paid = Math.round((a.paid / a.fee) * 100);
              return (
                <tr key={a.id} className="hover:bg-[#FAFAFC]">
                  <td className="px-4 py-3 border-t border-line"><Link href={`/admin/applications/${a.id}`} className="flex items-center gap-3"><span className="size-[34px] rounded-[9px] text-white text-xs font-semibold flex items-center justify-center flex-none" style={{ background: a.color }}>{a.initials}</span><span><span className="block font-semibold whitespace-nowrap">{a.org}</span><span className="text-xs text-faint">{a.ref} · {a.structure} · {a.regulator}</span></span></Link></td>
                  <td className="px-4 py-3 border-t border-line"><div className="flex flex-col gap-1.5 min-w-[130px]"><span className="inline-flex gap-1.5 items-center text-[13px] font-medium"><span className="size-2 rounded-full" style={{ background: stageColor[a.stage] }} />{a.stage}<span className="text-faint tabular">{st}/7</span></span><Bar value={(st / 7) * 100} h={4} /></div></td>
                  <td className="px-4 py-3 border-t border-line"><span className="block text-[13px] whitespace-nowrap">{a.next}</span><Chip tone={a.dueTone} className="mt-1">{a.due}</Chip></td>
                  <td className="px-4 py-3 border-t border-line"><span className="inline-flex gap-2 items-center text-[13px] whitespace-nowrap"><Avatar name={cm.name} color={cm.color} size={24} />{cm.name}</span></td>
                  <td className="px-4 py-3 border-t border-line text-[13px]">{a.package}</td>
                  <td className="px-4 py-3 border-t border-line"><div className="min-w-[80px] flex flex-col gap-1"><span className="text-xs text-muted tabular">{paid}%</span><Bar value={paid} h={4} color={paid === 100 ? "#1E7A4F" : "#1E1850"} /></div></td>
                  <td className="px-4 py-3 border-t border-line text-right text-xs text-faint whitespace-nowrap">{a.updated}</td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan={7} className="px-4 py-10 text-center text-muted border-t border-line">No applications match. Try a different search.</td></tr>}
          </tbody>
        </table></div>
        <div className="flex justify-between items-center px-4 py-3 border-t border-line text-[13px] text-muted"><span>Showing {rows.length} of 24</span><div className="flex gap-2"><Button size="sm">Previous</Button><Button size="sm">Next</Button></div></div>
      </section>
    </>
  );
}
