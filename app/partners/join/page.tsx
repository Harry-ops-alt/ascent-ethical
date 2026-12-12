"use client";
import Link from "next/link";
import { useState } from "react";
import { PublicHeader } from "@/components/public-header";
import { Field, Input, Select, TickList } from "@/components/ui";

export default function PartnerJoin() {
  const [done, setDone] = useState(false);
  return (
    <>
      <PublicHeader />
      <main className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 sm:py-12 grid lg:grid-cols-2 gap-8 lg:gap-12 items-start">
        <section className="rounded-card bg-navy text-white p-6 sm:p-10 flex flex-col gap-6">
          <p className="text-[13px] font-semibold uppercase tracking-[.12em] text-[#F5B5A5]">Partner programme</p>
          <h1 className="text-[30px] leading-[38px] sm:text-[40px] sm:leading-[48px] font-semibold">Help good causes become charities. Get rewarded for it.</h1>
          <p className="text-lg text-[#CFCDE4]">You already know groups who&apos;d do more as a registered charity. Point them to us, and we&apos;ll look after them like our own.</p>
          <ol className="flex flex-col gap-4">{[["Apply in two minutes", "Tell us who you are and who you help."], ["Get your own link", "Share it with groups who want to become a charity."], ["Earn commission", "On every registration you refer. Paid monthly."]].map(([a, b], i) => <li key={a} className="flex gap-3.5"><span className="size-8 rounded-full bg-coral flex items-center justify-center font-semibold flex-none">{i + 1}</span><span><strong className="block">{a}</strong><span className="text-[#CFCDE4]">{b}</span></span></li>)}</ol>
        </section>
        {done ? (
          <section className="bg-white border border-line rounded-card shadow-card p-8 flex flex-col gap-3"><h2 className="text-2xl font-semibold text-navy">Thank you for applying</h2><p className="text-muted">We review every application within two working days. You&apos;ll get an email with your partner link once you&apos;re approved.</p><Link href="/partner" className="text-sm font-semibold text-navy">Prototype: see the partner portal →</Link></section>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setDone(true); }} className="bg-white border border-line rounded-card shadow-card p-6 sm:p-8 flex flex-col gap-4">
            <h2 className="text-2xl font-semibold text-navy">Apply to become a partner</h2><p className="text-muted -mt-2">We review every application within two working days.</p>
            <Field label="Your name"><Input required /></Field>
            <Field label="Organisation" help="Leave blank if you're applying as an individual"><Input /></Field>
            <Field label="Work email"><Input type="email" required /></Field>
            <Field label="What best describes you?"><Select options={["Choose one", "Council for Voluntary Service", "Accountant or solicitor", "Faith or community network", "Funder or grant giver", "Individual"]} /></Field>
            <Field label="Roughly how many groups do you support each year?"><Select options={["Choose one", "1 to 5", "6 to 20", "21 to 50", "More than 50"]} /></Field>
            <label className="flex gap-2.5 items-start text-[15px]"><input required type="checkbox" className="size-5 mt-0.5 accent-[#1E1850]" /> I agree to the partner terms, including how commission is earned and paid.</label>
            <button className="h-12 rounded-[10px] bg-navy text-white font-semibold">Apply now</button>
            <TickList className="pt-4 border-t border-line text-sm" items={["Your groups get expert help, start to finish", "A live dashboard of every referral", "No targets, no fees, leave any time", "We never contact your groups without your say-so"]} />
          </form>
        )}
      </main>
    </>
  );
}
