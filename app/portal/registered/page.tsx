import { Check, Download } from "lucide-react";
import { Avatar, Button, Chip, OpenDot, Panel, Tick } from "@/components/ui";

const todo: [string, string, boolean, string?, ("info" | "ok")?][] = [
  ["Open your charity bank account", "We're doing this for you now", true, "In progress", "info"],
  ["Add your number to your website and letters", "The law says you must show it", false],
  ["Register for Gift Aid with HMRC", "Get 25p extra for every £1 donated", false, "25% off", "ok"],
  ["Diary your first annual return", "Due within 10 months of your year end", false],
  ["Tell your funders", "They'll want your new number", false],
];

export default function Registered() {
  return (
    <>
      <section className="relative overflow-hidden rounded-2xl px-6 py-9 text-center text-white flex flex-col items-center gap-3 shadow-[0_12px_32px_rgba(30,24,80,.22)]" style={{ background: "linear-gradient(160deg, #1E1850 0%, #3B2E8F 100%)" }}>
        <span className="size-14 rounded-full bg-ok flex items-center justify-center shadow-[0_0_0_8px_rgba(30,122,79,.25)]"><Check className="size-7" strokeWidth={3} /></span>
        <p className="text-[13px] font-semibold uppercase tracking-[.12em] text-[#F5B5A5]">Registered 14 January 2027</p>
        <h1 className="text-[28px] leading-9 sm:text-[34px] sm:leading-[42px] font-semibold tracking-[-0.02em]">You&apos;re a registered charity!</h1>
        <p className="text-[#CFCDE4] max-w-lg">Northside Community Food Bank is now on the Charity Commission register. You made this happen.</p>
        <div className="mt-2 px-6 py-3.5 rounded-xl bg-white/10 border border-white/20"><p className="text-xs uppercase tracking-[.08em] text-[#CFCDE4]">Charity number</p><p className="text-[32px] font-semibold tracking-wider tabular">1209876</p></div>
        <div className="flex flex-wrap justify-center gap-2 mt-1"><Button variant="white"><Download className="size-4" />Download certificate</Button><button className="h-10 px-4 rounded-[10px] border border-white/40 font-semibold text-sm">Share the news</button></div>
      </section>
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
        <Panel title="Your first-month checklist" bodyClass="!gap-0 !py-1">
          {todo.map(([a, b, d, t, k], i) => (
            <div key={a} className={`flex items-center gap-3.5 py-3 ${i ? "border-t border-line" : ""}`}>{d ? <Tick /> : <OpenDot />}<div className="flex-1"><p className="font-semibold text-[15px]">{a}</p><p className="text-[13px] text-muted">{b}</p></div>{t && <span className="hidden sm:inline"><Chip tone={k}>{t}</Chip></span>}</div>
          ))}
        </Panel>
        <div className="flex flex-col gap-5">
          <section className="bg-white border border-line rounded-card shadow-card p-4 flex flex-col gap-2.5"><div className="flex items-center gap-3"><Avatar name="Sarah Ahmed" color="#6D5BD0" size={40} /><p className="font-semibold">A note from Sarah</p></div><p className="text-sm text-muted italic">&ldquo;Amina, it&apos;s been a joy working with you. Northside is going to do brilliant things. I&apos;m still here if you need me.&rdquo;</p></section>
          <section className="rounded-card p-4 border border-[#F8CDBF] flex flex-col gap-2" style={{ background: "linear-gradient(135deg, #FFF1EC 0%, #FDE3DA 100%)" }}><span className="self-start text-xs font-bold text-coral-ink bg-white px-2 py-0.5 rounded-full">25% off for 12 months</span><p className="font-semibold">Start fundraising with confidence</p><p className="text-sm text-muted">Website, online donations, Gift Aid and bookkeeping, set up by people who know you.</p><Button href="/portal/services">Book a consultation</Button></section>
        </div>
      </div>
    </>
  );
}
