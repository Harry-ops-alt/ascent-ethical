"use client";
import { useState } from "react";
import { Calendar, Check, Phone } from "lucide-react";
import { PublicHeader } from "@/components/public-header";
import { Avatar, Field, Input, Textarea, TickList, cx } from "@/components/ui";
import { ChoiceTiles } from "@/components/choice";

const days = [["Mon", "14"], ["Tue", "15"], ["Wed", "16"], ["Thu", "17"], ["Fri", "18"]];
const times = ["09:30", "10:00", "11:30", "13:00", "14:00", "15:30", "16:00", "17:30"];
const taken = ["10:00", "15:30"];

export function PrototypeBook() {
  const [day, setDay] = useState(1), [time, setTime] = useState("11:30"), [done, setDone] = useState(false);
  const label = `${["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"][day]} ${days[day][1]} December, ${time}`;
  return (
    <>
      <PublicHeader />
      <main className="bg-page min-h-screen">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-8 py-8 sm:py-12 grid lg:grid-cols-[380px_minmax(0,1fr)] gap-8 lg:gap-10 items-start">
          <aside className="flex flex-col gap-4">
            <div className="flex items-center gap-3"><Avatar name="Sarah Ahmed" color="#6D5BD0" size={52} /><div><p className="font-semibold">Sarah Ahmed</p><p className="text-sm text-muted">Charity registration specialist</p></div></div>
            <h1 className="text-[28px] leading-9 sm:text-[30px] sm:leading-[38px] font-semibold tracking-[-0.02em]">Free 30-minute consultation</h1>
            <p className="text-muted">We&apos;ll look at what you do, tell you the best structure, and give you a fixed price. No obligation, no jargon.</p>
            <TickList items={["Video or phone, whichever suits you", "Honest advice, even if you're not ready yet", "A fixed-price quote the same day"]} />
            <div className="flex gap-4 text-sm text-muted"><span className="inline-flex gap-1.5 items-center"><Calendar className="size-4" />30 minutes</span><span className="inline-flex gap-1.5 items-center"><Phone className="size-4" />Video or phone</span></div>
          </aside>
          {done ? (
            <section className="bg-white border border-line rounded-card shadow-card p-8 flex flex-col items-center text-center gap-3">
              <span className="size-14 rounded-full bg-ok flex items-center justify-center"><Check className="size-7 text-white" strokeWidth={3} /></span>
              <h2 className="text-2xl font-semibold">You&apos;re booked in</h2>
              <p className="text-muted">{label} with Sarah. We&apos;ve emailed you a confirmation and we&apos;ll remind you the day before.</p>
            </section>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setDone(true); }} className="bg-white border border-line rounded-card shadow-card p-5 sm:p-6 flex flex-col gap-5">
              <div className="flex justify-between items-center"><h2 className="text-lg font-semibold">Pick a time</h2><span className="text-sm text-muted">December 2026</span></div>
              <div className="grid grid-cols-5 gap-2">
                {days.map(([d, n], i) => <button type="button" key={d} onClick={() => setDay(i)} aria-pressed={day === i} className={cx("flex flex-col items-center py-2.5 rounded-xl", day === i ? "bg-navy text-white" : "border border-line")}><span className="text-xs opacity-80">{d}</span><span className="text-xl font-semibold">{n}</span></button>)}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {times.map((t) => { const off = taken.includes(t); return <button type="button" key={t} disabled={off} onClick={() => setTime(t)} aria-pressed={time === t} className={cx("h-[42px] rounded-[10px] text-[15px] font-semibold", off ? "border border-line bg-page text-faint line-through" : time === t ? "border-[1.5px] border-navy bg-tint-2 text-navy" : "border border-line")}>{t}</button>; })}
              </div>
              <div className="border-t border-line pt-5 flex flex-col gap-4">
                <h2 className="text-lg font-semibold">Your details</h2>
                <div className="grid sm:grid-cols-2 gap-3"><Field label="Your name"><Input required /></Field><Field label="Email"><Input type="email" required /></Field><Field label="Mobile"><Input type="tel" /></Field><Field label="Group or charity name"><Input /></Field></div>
                <Field label="What does your group do? (optional)"><Textarea rows={2} /></Field>
                <div><p className="text-sm font-semibold mb-2">How should we talk?</p><ChoiceTiles initial={["Video call"]} options={[{ label: "Video call", sub: "We'll send a link" }, { label: "Phone call", sub: "We'll ring you" }]} /></div>
                <button type="submit" className="h-12 rounded-xl bg-navy text-white font-semibold">Book {label}</button>
              </div>
            </form>
          )}
        </div>
      </main>
    </>
  );
}
