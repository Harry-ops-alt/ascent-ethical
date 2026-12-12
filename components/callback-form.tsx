"use client";
import { useState } from "react";
import { Field, Input, Select, Textarea } from "./ui";

export function CallbackForm() {
  const [sent, setSent] = useState(false);
  if (sent)
    return (
      <div role="status" className="rounded border border-[#BFE3CF] bg-ok-bg p-8 flex flex-col gap-2 self-start">
        <p className="text-xl font-semibold text-ok">Thank you!</p>
        <p className="text-[15px]">Your case manager will be in touch soon, usually within one working day.</p>
      </div>
    );
  return (
    <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="bg-white border border-[#D9DCE5] rounded p-6 sm:p-8 flex flex-col gap-4">
      <p className="text-lg font-semibold text-navy">Prefer we call you?</p>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Your name"><Input required autoComplete="name" /></Field>
        <Field label="Organisation"><Input autoComplete="organization" /></Field>
        <Field label="Email"><Input type="email" required autoComplete="email" /></Field>
        <Field label="Phone"><Input type="tel" autoComplete="tel" /></Field>
      </div>
      <Field label="Where will your charity be based?"><Select options={["England or Wales", "Scotland", "Northern Ireland", "Not sure yet"]} /></Field>
      <Field label="Tell us a little about your cause"><Textarea rows={3} /></Field>
      <button type="submit" className="h-[52px] rounded bg-navy text-white font-semibold hover:bg-[#120E33]">Request a call back</button>
      <p className="text-xs text-faint">We&apos;ll only use your details to reply to you. See our privacy notice.</p>
    </form>
  );
}
