"use client";
import { useEffect, useState, useTransition } from "react";
import { Calendar, Check, Phone } from "lucide-react";
import { PublicHeader } from "@/components/public-header";
import { Alert, Field, Input, Select, Textarea, TickList } from "@/components/ui";
import { ChoiceTiles } from "@/components/choice";
import { sendEnquiry, type EnquiryResult } from "./actions";
import { CalEmbed } from "./cal-embed";

const nations = [{ value: "", label: "Choose one" }, { value: "england_wales", label: "England or Wales" }, { value: "scotland", label: "Scotland" }, { value: "northern_ireland", label: "Northern Ireland" }, { value: "unsure", label: "Not sure yet" }];

/** Until the Cal.com calendar is added, visitors ask for a consultation and we reply with times. */
export function LiveBook({ referrer, refCode, calLink }: { referrer: string | null; refCode: string | null; calLink: string | null }) {
  const [useForm, setUseForm] = useState(!calLink);
  const [started, setStarted] = useState(0);
  const [talk, setTalk] = useState("video");
  const [result, setResult] = useState<EnquiryResult | null>(null);
  const [pending, start] = useTransition();
  useEffect(() => { setStarted(Date.now()); }, []);
  const errors = result && !result.ok ? result.errors : {};
  return (
    <>
      <PublicHeader />
      <main className="bg-page min-h-screen">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-8 py-8 sm:py-12 grid lg:grid-cols-[380px_minmax(0,1fr)] gap-8 lg:gap-10 items-start">
          <aside className="flex flex-col gap-4">
            <h1 className="text-[28px] leading-9 sm:text-[30px] sm:leading-[38px] font-semibold tracking-[-0.02em]">Free 30-minute consultation</h1>
            <p className="text-muted">We&apos;ll look at what you do, tell you the best structure, and give you a fixed price. No obligation, no jargon.</p>
            <TickList items={["Video or phone, whichever suits you", "Honest advice, even if you're not ready yet", "A fixed-price quote after the call"]} />
            <div className="flex gap-4 text-sm text-muted"><span className="inline-flex gap-1.5 items-center"><Calendar className="size-4" />30 minutes</span><span className="inline-flex gap-1.5 items-center"><Phone className="size-4" />Video or phone</span></div>
          </aside>
          {!useForm && calLink ? (
            <section className="bg-white border border-line rounded-card shadow-card p-3 sm:p-4 flex flex-col gap-3">
              <div className="px-2 pt-2 flex flex-wrap items-start justify-between gap-3">
                <div><h2 className="text-lg font-semibold">Pick a time</h2><p className="text-sm text-muted">Times are shown in your time zone. You&apos;ll get a confirmation email straight away.</p></div>
                <button type="button" onClick={() => setUseForm(true)} className="h-10 px-4 rounded-[10px] border border-line shadow-card text-sm font-semibold text-navy">Prefer us to contact you?</button>
              </div>
              {referrer && <div className="px-2"><Alert tone="ok" title={`Referred by ${referrer}`}>We&apos;ll let them know you booked.</Alert></div>}
              <CalEmbed link={calLink} refCode={refCode} />
              <p className="px-2 pb-2 text-sm text-muted">None of these times work? <button type="button" onClick={() => setUseForm(true)} className="font-semibold text-navy">Ask us to get in touch instead</button></p>
            </section>
          ) : result?.ok ? (
            <section className="bg-white border border-line rounded-card shadow-card p-8 flex flex-col items-center text-center gap-3" role="status">
              <span className="size-14 rounded-full bg-ok flex items-center justify-center"><Check className="size-7 text-white" strokeWidth={3} /></span>
              <h2 className="text-2xl font-semibold">{result.repeat ? "Thanks, we've added that" : "Thank you, we've got your request"}</h2>
              <p className="text-muted max-w-[440px]">{result.repeat ? "We already had an enquiry from you, so we've added these details to it." : "A member of our team will email you within one working day with times for your free consultation."}</p>
              {result.codeProblem && <p className="text-sm text-muted">We couldn&apos;t match the referral code you typed. Don&apos;t worry, we&apos;ll check it with you.</p>}
            </section>
          ) : (
            <form noValidate onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); fd.set("talk", talk); fd.set("started", String(started)); start(async () => setResult(await sendEnquiry(fd))); }} className="bg-white border border-line rounded-card shadow-card p-5 sm:p-6 flex flex-col gap-4">
              <div><h2 className="text-lg font-semibold">Ask for a consultation</h2><p className="text-sm text-muted">Tell us a little about you and we&apos;ll email you some times.</p></div>
              {referrer && <Alert tone="ok" title={`Referred by ${referrer}`}>We&apos;ll let them know you got in touch.</Alert>}
              {result && !result.ok && result.message && <Alert tone="bad" title="That didn't send">{result.message}</Alert>}
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="Your name" error={errors.name}><Input name="name" autoComplete="name" aria-invalid={!!errors.name} /></Field>
                <Field label="Email" error={errors.email}><Input name="email" type="email" autoComplete="email" aria-invalid={!!errors.email} /></Field>
                <Field label="Mobile" error={errors.phone}><Input name="phone" type="tel" autoComplete="tel" aria-invalid={!!errors.phone} /></Field>
                <Field label="Group or charity name (optional)"><Input name="org" autoComplete="organization" /></Field>
              </div>
              <Field label="Where will the charity be based?"><Select name="nation" options={nations} defaultValue="" /></Field>
              <Field label="What does your group do? (optional)" error={errors.about}><Textarea name="about" rows={3} /></Field>
              <div><p className="text-sm font-semibold mb-2">How should we talk?</p><ChoiceTiles initial={["Video call"]} onChange={(v: string[]) => setTalk(v[0] === "Phone call" ? "phone" : "video")} options={[{ label: "Video call", sub: "We'll send a link" }, { label: "Phone call", sub: "We'll ring you" }]} /></div>
              {!referrer && <Field label="Referral code (optional)" help="If someone gave you a code, add it here."><Input name="code" autoCapitalize="characters" className="max-w-[220px]" /></Field>}
              <div aria-hidden className="absolute -left-[9999px]"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
              <button disabled={pending} className="h-12 rounded-xl bg-navy text-white font-semibold disabled:opacity-60">{pending ? "Sending…" : "Ask for a consultation"}</button>
              {calLink && <button type="button" onClick={() => setUseForm(false)} className="text-sm font-semibold text-navy">Back to the calendar</button>}
              <p className="text-[13px] text-muted">We only use your details to reply to you. See our privacy notice.</p>
            </form>
          )}
        </div>
      </main>
    </>
  );
}
