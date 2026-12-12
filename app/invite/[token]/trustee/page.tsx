"use client";
import Link from "next/link";
import { useState } from "react";
import { Camera, Check, Lock, ShieldCheck } from "lucide-react";
import { BrandLockup } from "@/components/public-header";
import { Avatar, Button, Field, Input, SegmentBar, Tick } from "@/components/ui";
import { ChoiceTiles } from "@/components/choice";

const steps = ["Your details", "Eligibility", "ID check", "Sign"];

export default function Trustee() {
  const [step, setStep] = useState(1);
  const [photo, setPhoto] = useState(false);
  const [name, setName] = useState("Yusuf Patel");
  const [finished, setFinished] = useState(false);
  const titles = ["Your details", "Can you be a charity trustee?", "Add your photo ID", "Sign your declaration"];
  return (
    <main className="min-h-screen bg-page">
      <header className="bg-white border-b border-line"><div className="max-w-[640px] mx-auto px-5 h-16 flex items-center justify-between"><BrandLockup small /><span className="text-[13px] text-muted inline-flex items-center gap-1.5"><Lock className="size-3.5" />Secure</span></div></header>
      <div className="max-w-[640px] mx-auto px-5 py-7 flex flex-col gap-5">
        <section className="bg-white border border-line rounded-card shadow-card p-4 flex items-center gap-3"><Avatar name="Amina Khan" color="#C2410C" size={40} /><p className="text-[15px]"><strong>Amina Khan</strong> invited you to be a trustee of <strong>Northside Community Food Bank</strong>.</p></section>
        <div><h1 className="text-[28px] leading-9 font-semibold tracking-[-0.02em]">Hello Yusuf</h1><p className="text-muted">This takes about 10 minutes. No account or password needed.</p></div>
        <SegmentBar steps={steps} current={finished ? 4 : step} />
        {finished ? (
          <section className="bg-white border border-line rounded-card shadow-card p-8 flex flex-col items-center text-center gap-3">
            <span className="size-14 rounded-full bg-ok flex items-center justify-center"><Check className="size-7 text-white" strokeWidth={3} /></span>
            <h2 className="text-2xl font-semibold">All done. Thank you, Yusuf!</h2>
            <p className="text-muted">Your declaration is signed. Amina and Sarah can see you&apos;ve finished. We&apos;ll email you when Northside is registered.</p>
            <Button href="/portal">See how the charity is doing</Button>
          </section>
        ) : (
          <section className="bg-white border border-line rounded-card shadow-card p-6 flex flex-col gap-4">
            <h2 className="text-xl font-semibold">{titles[step]}</h2>
            {step === 0 && <div className="grid sm:grid-cols-2 gap-3"><Field label="Full name"><Input defaultValue="Yusuf Patel" /></Field><Field label="Date of birth"><Input defaultValue="14/03/1979" /></Field><Field label="Home address"><Input defaultValue="22 Chapel Road, Leeds LS7" /></Field><Field label="Mobile"><Input defaultValue="07700 900 731" /></Field></div>}
            {step === 1 && <>
              <p className="text-muted">Are you disqualified from being a trustee, for example because of certain unspent criminal convictions or bankruptcy?</p>
              <ChoiceTiles initial={["No"]} cols={2} options={[{ label: "No", sub: "I'm not disqualified" }, { label: "Yes", sub: "I am disqualified" }, { label: "I'm not sure", sub: "Sarah will talk it through with you in confidence" }]} />
              <p className="flex gap-2.5 p-3 rounded-[10px] bg-tint-2 text-sm text-muted"><ShieldCheck className="size-[18px] text-purple flex-none" />Your answers are private. Only your case manager sees them, never the other trustees.</p>
            </>}
            {step === 2 && <>
              <p className="text-muted">We need to check you are who you say you are. Choose one:</p>
              <ChoiceTiles initial={["Passport"]} options={[{ label: "Passport", sub: "Photo page" }, { label: "UK driving licence", sub: "Front of the card" }]} />
              {photo ? <p className="rounded-[14px] bg-ok-bg p-4 text-sm text-ok font-semibold flex gap-2 items-center"><Check className="size-4" strokeWidth={3} />passport.jpg added. It looks clear and readable.</p> : (
                <button type="button" onClick={() => setPhoto(true)} className="rounded-[14px] border-[1.5px] border-dashed border-line-strong bg-[#FAFAFC] p-6 flex flex-col items-center gap-2.5">
                  <span className="size-12 rounded-xl bg-tint flex items-center justify-center"><Camera className="size-6 text-navy" /></span>
                  <span className="font-semibold">Take a photo or upload a file</span><span className="text-sm text-muted">On a phone, this opens your camera.</span>
                </button>
              )}
              <div className="grid sm:grid-cols-3 gap-2.5 text-[13px] text-muted">{["All four corners showing", "No glare on the photo", "Text easy to read"].map((t) => <span key={t} className="flex gap-2"><Tick />{t}</span>)}</div>
              <p className="flex gap-2.5 p-3 rounded-[10px] bg-tint-2 text-sm text-muted"><ShieldCheck className="size-[18px] text-purple flex-none" />Only Sarah and our compliance team can see this. It&apos;s deleted 30 days after the charity is registered.</p>
            </>}
            {step === 3 && <>
              <div className="rounded-xl border border-line bg-[#FAFAFC] p-4 flex flex-col gap-2.5"><p className="text-sm text-muted">I, <strong className="text-ink">{name || "…"}</strong>, declare that:</p>
                {["I am 18 or over", "I am not disqualified from being a charity trustee", "I will act in the best interests of the charity", "I understand my duties as described in the Commission's guide, The essential trustee"].map((t) => <p key={t} className="flex gap-2.5 text-[15px]"><Tick />{t}</p>)}</div>
              <Field label="Type your full name to sign"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
              <div className="h-[90px] rounded-xl border border-line flex items-center justify-center text-[40px] text-navy" style={{ fontFamily: "'Brush Script MT', 'Segoe Script', cursive" }}>{name}</div>
              <p className="text-[13px] text-faint text-center">We record the date, time and device for the Commission.</p>
            </>}
            <div className="flex justify-between gap-2.5 pt-1">
              <Button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>Back</Button>
              {step < 3 ? <Button variant="primary" disabled={step === 2 && !photo} onClick={() => setStep(step + 1)}>Continue →</Button> : <Button variant="primary" disabled={!name.trim()} onClick={() => setFinished(true)}>Sign and finish</Button>}
            </div>
          </section>
        )}
        <p className="text-[13px] text-faint text-center">Stuck? <Link href="/portal/messages" className="text-muted underline">Message Sarah Ahmed</Link>, the case manager.</p>
      </div>
    </main>
  );
}
