"use client";
import Link from "next/link";
import { useState } from "react";
import { MessageCircle, Paperclip } from "lucide-react";
import { ApplicationService } from "@/lib/services";
import { useRole } from "@/lib/role";
import { applicationScope, asStaff } from "@/lib/permissions";
import { money, people, stageColor, STAGES } from "@/lib/data";
import { Avatar, Button, Chip, PageHead, cx } from "@/components/ui";

const pkgColor = { Silver: "#8A8FA3", Gold: "#B8860B", Platinum: "#1E1850" };

export default function Pipeline() {
  const [view, setView] = useState<"Board" | "List">("Board");
  const { role } = useRole();
  const staff = asStaff(role);
  const apps = ApplicationService.list().filter((a) => a.stage !== "Registered" && a.paid > 0 && (applicationScope[staff] !== "assigned" || a.owner === "sarah"));
  const cols = STAGES.filter((s) => s !== "Registered");
  return (
    <>
      <PageHead title="Pipeline" sub={`${apps.length} shown · ${money(apps.reduce((s, a) => s + a.fee, 0))} in progress`} actions={<><div role="group" aria-label="View" className="inline-flex p-[3px] bg-[#EEF0F4] rounded-lg">{(["Board", "List"] as const).map((v) => <button key={v} aria-pressed={view === v} onClick={() => setView(v)} className={cx("px-3.5 py-1.5 rounded-md text-[13px] font-semibold", view === v ? "bg-white shadow-card" : "text-muted")}>{v}</button>)}</div><Button variant="primary" href="/admin/applications/new">+ New application</Button></>} />
      {view === "List" ? <p className="text-sm text-muted">The list view lives in <Link href="/admin/applications" className="font-semibold text-navy">Applications</Link>.</p> : (
        <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
          {cols.map((s) => {
            const items = apps.filter((a) => a.stage === s);
            return (
              <section key={s} aria-label={s} className="flex-[0_0_268px] flex flex-col gap-2.5">
                <header className="flex items-center gap-2 px-1"><span className="size-2 rounded-full" style={{ background: stageColor[s] }} /><h2 className="text-sm font-semibold">{s}</h2><span className="text-xs text-muted bg-soft rounded-full px-1.5 tabular">{items.length}</span><span className="ml-auto text-xs text-faint tabular">{money(items.reduce((t, a) => t + a.fee, 0))}</span></header>
                <div className="flex flex-col gap-2.5 p-2 bg-[#F1F2F6] rounded-xl min-h-[420px]">
                  {items.map((a) => {
                    const cm = people[a.owner]; const st = STAGES.indexOf(a.stage) + 1;
                    return (
                      <Link key={a.id} href={`/admin/applications/${a.id}`} className="bg-white border border-line rounded-[10px] shadow-card p-3.5 flex flex-col gap-2.5 hover:-translate-y-px hover:shadow-[0_6px_16px_rgba(16,24,40,.08)] transition">
                        <span className="flex justify-between gap-2"><span className="font-semibold text-sm leading-5">{a.org}</span><span className="text-[11px] font-semibold rounded-full px-1.5 h-[18px] border whitespace-nowrap" style={{ color: pkgColor[a.package], borderColor: pkgColor[a.package] }}>{a.package}</span></span>
                        <span className="text-xs text-muted">{a.structure} · {a.regulator}</span>
                        <span className="flex gap-[3px]" aria-label={`Stage ${st} of 7`}>{Array.from({ length: 7 }, (_, i) => <span key={i} className={cx("flex-1 h-1 rounded-sm", i < st ? "bg-navy" : "bg-line")} />)}</span>
                        <span className="flex justify-between items-center gap-2"><span className="flex items-center gap-2 text-xs text-muted"><Avatar name={cm.name} color={cm.color} size={24} /><Paperclip className="size-3.5 text-faint" />{a.docs}{a.msgs > 0 && <><MessageCircle className="size-3.5 text-faint" />{a.msgs}</>}</span><Chip tone={a.dueTone}>{a.due}</Chip></span>
                      </Link>
                    );
                  })}
                  <Link href="/admin/applications/new" className="flex items-center justify-center p-2.5 rounded-[10px] border border-dashed border-line-strong text-[13px] text-muted">+ Add application</Link>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
