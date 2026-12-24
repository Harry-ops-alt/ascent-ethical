"use client";
import { useEffect, useState, useTransition } from "react";
import { Alert, Field, Input, Select, Textarea } from "./ui";
import { sendEnquiry, type EnquiryResult } from "@/app/book/actions";

const live = !!process.env.NEXT_PUBLIC_SUPABASE_URL;
const nations = [{ value: "", label: "Choose one" }, { value: "england_wales", label: "England or Wales" }, { value: "scotland", label: "Scotland" }, { value: "northern_ireland", label: "Northern Ireland" }, { value: "unsure", label: "Not sure yet" }];

/** "Prefer we call you?" on the landing page. Saves a real enquiry, like the booking page's form. */
export function CallbackForm() {
  const [result, setResult] = useState<EnquiryResult | null>(null);
  const [started, setStarted] = useState(0);
  const [pending, start] = useTransition();
  useEffect(() => { setStarted(Date.now()); }, []);
  const errors = result && !result.ok ? result.errors : {};
  if (result?.ok)
    return (
      <div role="status" className="rounded border border-[#BFE3CF] bg-ok-bg p-8 flex flex-col gap-2 self-start">
        <p className="text-xl font-semibold text-ok">Thank you!</p>
        <p className="text-[15px]">{result.repeat ? "We already had your details, so we've added this to them." : "We'll call you within one working day. We've sent you an email to confirm."}</p>
      </div>
    );
  return (
    <form noValidate onSubmit={(e) => {
      e.preventDefault();
      if (!live) { setResult({ ok: true, repeat: false, codeProblem: false }); return; }
      const fd = new FormData(e.currentTarget); fd.set("talk", "phone"); fd.set("started", String(started));
      start(async () => setResult(await sendEnquiry(fd)));
    }} className="relative bg-white border border-[#D9DCE5] rounded p-6 sm:p-8 flex flex-col gap-4">
      <p className="text-lg font-semibold text-navy">Prefer we call you?</p>
      {result && !result.ok && result.message && <Alert tone="bad" title="That didn't send">{result.message}</Alert>}
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Your name" error={errors.name}><Input name="name" autoComplete="name" aria-invalid={!!errors.name} /></Field>
        <Field label="Organisation (optional)"><Input name="org" autoComplete="organization" /></Field>
        <Field label="Email" error={errors.email}><Input name="email" type="email" autoComplete="email" aria-invalid={!!errors.email} /></Field>
        <Field label="Phone" error={errors.phone}><Input name="phone" type="tel" autoComplete="tel" aria-invalid={!!errors.phone} /></Field>
      </div>
      <Field label="Where will your charity be based?"><Select name="nation" options={nations} defaultValue="" /></Field>
      <Field label="Tell us a little about your cause (optional)" error={errors.about}><Textarea name="about" rows={3} /></Field>
      <div aria-hidden className="absolute -left-[9999px]"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button type="submit" disabled={pending} className="h-[52px] rounded bg-navy text-white font-semibold hover:bg-[#120E33] disabled:opacity-60">{pending ? "Sending…" : "Request a call back"}</button>
      <p className="text-xs text-faint">We&apos;ll only use your details to reply to you. See our privacy notice.</p>
    </form>
  );
}
