import { hasSupabase } from "@/lib/supabase/env";
import { getPortal } from "@/lib/server/portal";
import { stageInfo, stageOrder } from "@/lib/stages";
import { Chip, PageHead, Tick, OpenDot } from "@/components/ui";
import { PrototypeApplication } from "./prototype-application";

export default async function Application() {
  if (!hasSupabase) return <PrototypeApplication />;
  const portal = await getPortal();
  const app = portal?.app;
  if (!app) return <PageHead title="Your application" sub="Your case manager is setting it up." />;
  const idx = Math.max(stageOrder.indexOf(app.stage), 0);
  return (
    <>
      <PageHead title="Your application" sub={`${portal!.orgName} · ${app.structure} · ${app.regulator}`} />
      <section className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-1">
        <ol>
          {stageOrder.map((s, i) => (
            <li key={s} className="relative flex gap-3.5 pb-5 last:pb-0">
              {i < stageOrder.length - 1 && <span className={`absolute left-[10px] top-6 bottom-0 w-0.5 ${i < idx ? "bg-ok" : "bg-line"}`} />}
              {i < idx ? <Tick size={22} /> : i === idx ? <span className="size-[22px] rounded-full border-2 border-navy shadow-[0_0_0_4px_rgba(30,24,80,.12)] flex items-center justify-center flex-none"><span className="size-2 rounded-full bg-navy" /></span> : <OpenDot size={22} />}
              <div className="flex-1 flex flex-wrap justify-between gap-2"><p className={`font-semibold text-[15px] ${i > idx ? "text-faint" : ""}`}>{stageInfo(s).label}</p>{i === idx && <Chip tone="info">Now</Chip>}</div>
            </li>
          ))}
        </ol>
      </section>
      <section className="bg-white border border-line rounded-card shadow-card p-5">
        <p className="font-semibold">Your application form</p>
        <p className="text-sm text-muted">The form where you tell us about your charity opens soon. Your case manager will let you know.</p>
      </section>
    </>
  );
}
