"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Clock, Lock, Mail } from "lucide-react";
import { BrandLockup } from "@/components/public-header";
import { Field, Input } from "@/components/ui";

export default function SignIn() {
  const [sent, setSent] = useState("");
  const [expired, setExpired] = useState(false);
  useEffect(() => { setExpired(new URLSearchParams(window.location.search).has("expired")); }, []);
  return (
    <main className="min-h-screen grid lg:grid-cols-2 bg-white">
      <div className="flex flex-col p-5 sm:p-12">
        <BrandLockup />
        <div className="flex-1 flex items-center justify-center py-10">
          <div className="w-full max-w-[400px] flex flex-col gap-5">
            {expired && !sent ? (
              <>
                <span className="size-12 rounded-full bg-warn-bg flex items-center justify-center"><Clock className="size-6 text-warn" /></span>
                <h1 className="text-3xl font-semibold tracking-[-0.02em]">This link has expired</h1>
                <p className="text-muted">Sign-in links work for 15 minutes. We can send you a new one.</p>
                <button onClick={() => setExpired(false)} className="h-12 rounded-[10px] bg-navy text-white font-semibold">Send a new link</button>
              </>
            ) : sent ? (
              <>
                <span className="size-12 rounded-full bg-tint flex items-center justify-center"><Mail className="size-6 text-navy" /></span>
                <h1 className="text-3xl font-semibold tracking-[-0.02em]">Check your email</h1>
                <p className="text-muted">We&apos;ve sent a sign-in link to <strong className="text-ink">{sent}</strong>. It works for 15 minutes.</p>
                <Link href="/portal" className="text-sm font-semibold text-navy">Prototype: continue to the portal →</Link>
              </>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setSent((e.currentTarget.elements.namedItem("email") as HTMLInputElement).value || "your email"); }} className="flex flex-col gap-5">
                <div><h1 className="text-3xl font-semibold tracking-[-0.02em]">Welcome back</h1><p className="mt-1.5 text-muted">Sign in to see how your application is going.</p></div>
                <Field label="Email address"><Input name="email" type="email" placeholder="you@yourcharity.org" className="h-12 text-base" /></Field>
                <button className="h-12 rounded-[10px] bg-navy text-white font-semibold">Email me a sign-in link</button>
                <p className="flex gap-2 text-sm text-muted"><Lock className="size-4 flex-none text-faint mt-0.5" />No password needed. We&apos;ll send a secure link that works for 15 minutes.</p>
                <div className="flex items-center gap-3 text-[13px] text-faint"><span className="flex-1 h-px bg-line" />or<span className="flex-1 h-px bg-line" /></div>
                <Link href="/portal" className="h-12 rounded-[10px] border border-line shadow-card font-semibold flex items-center justify-center">Continue with Google</Link>
                <Link href="/portal" className="h-12 rounded-[10px] border border-line shadow-card font-semibold flex items-center justify-center">Continue with Microsoft</Link>
                <p className="text-sm text-muted">New here? <Link href="/book" className="font-semibold text-navy">Book a free consultation</Link></p>
              </form>
            )}
          </div>
        </div>
        <p className="text-xs text-faint">© Ascent Ethical Ltd · Privacy · Help</p>
      </div>
      <div className="hidden lg:flex relative overflow-hidden flex-col justify-end gap-6 p-12 text-white" style={{ background: "linear-gradient(160deg, #1E1850 0%, #3B2E8F 100%)" }}>
        <div aria-hidden className="absolute -right-32 -top-32 size-[420px] rounded-full" style={{ background: "radial-gradient(circle, rgba(238,106,76,.45), rgba(238,106,76,0) 70%)" }} />
        <div className="relative max-w-[420px] rounded-card border border-white/20 bg-white/10 p-5"><div className="flex justify-between items-center"><span className="text-[13px] text-[#CFCDE4]">Northside Community Food Bank</span><span className="text-xs font-semibold bg-ok/90 px-2 py-0.5 rounded-md">Registered</span></div><p className="mt-2.5 text-[13px] text-[#CFCDE4]">Charity number</p><p className="text-[26px] font-semibold tracking-wider">1209876</p></div>
        <blockquote className="relative max-w-[460px]"><p className="text-[22px] leading-8 font-medium">&ldquo;[Client testimonial about how it felt to work with us.]&rdquo;</p><p className="mt-3 text-sm text-[#CFCDE4]">[Name], [Role], [Organisation]</p></blockquote>
        <div className="relative flex gap-7">{[["[X]", "charities registered"], ["[X]", "years supporting charities"]].map(([a, b]) => <div key={b}><p className="text-2xl font-semibold">{a}</p><p className="text-[13px] text-[#CFCDE4]">{b}</p></div>)}</div>
      </div>
    </main>
  );
}
