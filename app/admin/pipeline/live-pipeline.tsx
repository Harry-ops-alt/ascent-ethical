"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ListChecks } from "lucide-react";
import { Avatar, Chip, PageHead, cx } from "@/components/ui";
import { toast } from "@/components/toaster";
import { stageInfo, stageOrder, type AppStage } from "@/lib/stages";
import type { AppRow } from "@/lib/server/applications";
import { updateApplication } from "../applications/[id]/actions";

const cols: AppStage[] = stageOrder.filter((s) => s !== "registered");

export function LivePipeline({ rows, canMove }: { rows: AppRow[]; canMove: boolean }) {
  const router = useRouter();
  const [pending, run] = useTransition();
  const [over, setOver] = useState<AppStage | null>(null);
  const [moved, setMoved] = useState<Record<string, AppStage>>({});
  const apps = rows.map((a) => (moved[a.id] ? { ...a, stage: moved[a.id]! } : a)).filter((a) => cols.includes(a.stage));
  const drop = (id: string, stage: AppStage) => {
    const a = apps.find((x) => x.id === id);
    if (!a || a.stage === stage) return;
    setMoved((m) => ({ ...m, [id]: stage }));
    run(async () => {
      const r = await updateApplication(id, { stage });
      toast(r.ok ? `${a.org} moved to ${stageInfo(stage).label}.` : r.message, r.ok ? "ok" : "info");
      if (!r.ok) setMoved((m) => { const n = { ...m }; delete n[id]; return n; });
      router.refresh();
    });
  };
  return (
    <>
      <PageHead title="Pipeline" sub={`${apps.length} in progress${canMove ? ". Drag a card to move it to another stage." : ""}`} actions={<><Link href="/admin/applications" className="h-10 px-4 rounded-[10px] border border-line shadow-card text-sm font-semibold inline-flex items-center">List view</Link>{canMove && <Link href="/admin/applications/new" className="h-10 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold inline-flex items-center">+ New application</Link>}</>} />
      <div className="flex flex-col md:flex-row gap-5 md:gap-4 md:overflow-x-auto pb-2">
        {cols.map((s) => {
          const items = apps.filter((a) => a.stage === s);
          return (
            <section key={s} aria-label={stageInfo(s).label} className={cx("md:flex-[0_0_268px] flex flex-col gap-2.5", items.length === 0 && "max-md:hidden")}
              onDragOver={(e) => { if (canMove) { e.preventDefault(); setOver(s); } }} onDragLeave={() => setOver(null)}
              onDrop={(e) => { e.preventDefault(); setOver(null); drop(e.dataTransfer.getData("text/plain"), s); }}>
              <header className="flex items-center gap-2 px-1"><span className="size-2 rounded-full" style={{ background: stageInfo(s).colour }} /><h2 className="text-sm font-semibold">{stageInfo(s).label}</h2><span className="text-xs text-muted bg-soft rounded-full px-1.5 tabular">{items.length}</span></header>
              <div className={cx("flex flex-col gap-2.5 p-2 md:bg-[#F1F2F6] rounded-xl md:min-h-[420px] max-md:p-0 transition", over === s && "md:ring-2 md:ring-navy/30 md:bg-tint")}>
                {items.map((a) => {
                  const st = stageOrder.indexOf(a.stage) + 1;
                  return (
                    <Link key={a.id} href={`/admin/applications/${a.id}`} draggable={canMove && !pending} onDragStart={(e) => e.dataTransfer.setData("text/plain", a.id)}
                      className="bg-white border border-line rounded-[10px] shadow-card p-3.5 flex flex-col gap-2.5 hover:-translate-y-px hover:shadow-[0_6px_16px_rgba(16,24,40,.08)] transition">
                      <span className="flex justify-between gap-2"><span className="font-semibold text-sm leading-5">{a.org}</span>{a.package && <span className="text-[11px] font-semibold rounded-full px-1.5 h-[18px] border border-line-strong text-muted whitespace-nowrap">{a.package}</span>}</span>
                      <span className="text-xs text-muted">{a.ref} · {a.structure} · {a.regulator}</span>
                      <span className="flex gap-[3px]" aria-label={`Stage ${st} of ${stageOrder.length}`}>{stageOrder.map((_, i) => <span key={i} className={cx("flex-1 h-1 rounded-sm", i < st ? "bg-navy" : "bg-line")} />)}</span>
                      {a.next && <span className="text-xs text-muted truncate">{a.next}</span>}
                      <span className="flex justify-between items-center gap-2"><span className="flex items-center gap-2 text-xs text-muted">{a.manager && <Avatar name={a.manager} size={24} />}{a.openTasks > 0 && <><ListChecks className="size-3.5 text-faint" />{a.openTasks}</>}</span><Chip tone={a.overdueTasks ? "bad" : a.due.tone}>{a.overdueTasks ? `${a.overdueTasks} late` : a.due.label}</Chip></span>
                    </Link>
                  );
                })}
                {canMove && <Link href="/admin/applications/new" className="max-md:hidden flex items-center justify-center p-2.5 rounded-[10px] border border-dashed border-line-strong text-[13px] text-muted">+ Add application</Link>}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
