"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Clock, Lock, Mail } from "lucide-react";
import { BrandLockup } from "@/components/public-header";
import { Alert, Field, Input } from "@/components/ui";
import { supabaseBrowser } from "@/lib/supabase/client";
import { safeNext } from "@/lib/safe-next";

/** Microsoft and Google buttons show live only once switched on: NEXT_PUBLIC_SSO_PROVIDERS="google,azure". */
const ssoOn = (process.env.NEXT_PUBLIC_SSO_PROVIDERS ?? "").split(",").map((x) => x.trim()).filter(Boolean);

/** In prototype mode the buttons just walk through the screens. Live, they really sign people in. */
export function SignInView({ live }: { live: boolean }) {
  const [sent, setSent] = useState("");
  const [expired, setExpired] = useState(false);
  const [notice, setNotice] = useState<"" | "failed" | "signed_out" | "no_account" | "not_invited">("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [next, setNext] = useState("/portal");
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const hash = window.location.hash;
    setNext(safeNext(q.get("next")));
    setExpired(q.has("expired") || hash.includes("otp_expired"));
    setNotice(q.has("failed") ? "failed" : q.has("signed_out") ? "signed_out" : q.has("no_account") ? "no_account" : q.has("not_invited") ? "not_invited" : "");
  }, []);

  const redirectTo = () => `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
  const sendLink = async (email: string) => {
    setError("");
    if (!live) { setSent(email || "your email"); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setError("Enter your email address, like name@yourcharity.org"); return; }
    setBusy(true);
    // Only people we've invited can sign in, so we never create accounts here.
    const { error: e } = await supabaseBrowser().auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo(), shouldCreateUser: false } });
    setBusy(false);
    // Same message whether or not the address has an account, so nobody can test which emails are clients.
    if (e && e.status === 429) { setError("Too many sign-in emails in a short time. Wait a minute and try again."); return; }
    setSent(email);
  };
  const verifyCode = async () => {
    setCodeError("");
    if (!/^\d{6}$/.test(code)) { setCodeError("Enter the 6-digit code from the email"); return; }
    setBusy(true);
    const { error: e } = await supabaseBrowser().auth.verifyOtp({ email: sent, token: code, type: "email" });
    if (e) { setBusy(false); setCodeError(e.message.toLowerCase().includes("expired") ? "That code has expired. Ask for a new one." : "That code didn't work. Check it, or ask for a new one."); return; }
    window.location.assign(`/auth/continue?next=${encodeURIComponent(next)}`);
  };
  const sso = async (provider: "google" | "azure") => {
    if (!live) { window.location.href = "/portal"; return; }
    const { error: e } = await supabaseBrowser().auth.signInWithOAuth({ provider, options: { redirectTo: redirectTo(), scopes: provider === "azure" ? "email" : undefined } });
    if (e) setError(`${provider === "azure" ? "Microsoft" : "Google"} sign-in isn't switched on yet. Use your email address for now.`);
  };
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
                <p className="text-sm text-muted">Links also stop working once used, or if opened in a different browser from the one you asked in.</p>
              </>
            ) : sent ? (
              <>
                <span className="size-12 rounded-full bg-tint flex items-center justify-center"><Mail className="size-6 text-navy" /></span>
                <h1 className="text-3xl font-semibold tracking-[-0.02em]">Check your email</h1>
                <p className="text-muted">If <strong className="text-ink">{sent}</strong> has an account with us, we&apos;ve emailed a 6-digit code. It works for 15 minutes.</p>
                {live ? (
                  <>
                    <form noValidate onSubmit={(e) => { e.preventDefault(); verifyCode(); }} className="flex flex-col gap-4">
                      <Field label="Sign-in code" error={codeError || undefined}><Input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="123456" className="h-12 text-lg tracking-[0.3em] tabular" aria-invalid={!!codeError} autoFocus /></Field>
                      <button disabled={busy} className="h-12 rounded-[10px] bg-navy text-white font-semibold disabled:opacity-60">{busy ? "Checking…" : "Sign in"}</button>
                    </form>
                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                      <button onClick={() => { setCode(""); sendLink(sent); }} className="font-semibold text-navy">Send a new code</button>
                      <button onClick={() => { setSent(""); setCode(""); }} className="font-semibold text-navy">Use a different email</button>
                    </div>
                    <p className="text-[13px] text-muted">The email also has a sign-in link, if that&apos;s easier.</p>
                  </>
                ) : <Link href="/portal" className="text-sm font-semibold text-navy">Prototype: continue to the portal →</Link>}
              </>
            ) : (
              <form noValidate onSubmit={(e) => { e.preventDefault(); sendLink(((e.currentTarget.elements.namedItem("email") as HTMLInputElement).value || "").trim()); }} className="flex flex-col gap-5">
                <div><h1 className="text-3xl font-semibold tracking-[-0.02em]">Welcome back</h1><p className="mt-1.5 text-muted">Sign in to see how your application is going.</p></div>
                {notice === "signed_out" && <Alert tone="ok" title="You've signed out">See you next time.</Alert>}
                {notice === "failed" && <Alert tone="bad" title="That didn't work">Something went wrong signing you in. Please ask for a new link.</Alert>}
                {notice === "no_account" && <Alert tone="warn" title="You're signed in, but there's nothing here yet">We couldn&apos;t find an application for your account. Your case manager can invite you.</Alert>}
                {notice === "not_invited" && <Alert tone="warn" title="We couldn't find your account">That Microsoft or Google account isn&apos;t one we&apos;ve invited. Sign in with the email address your invitation went to, or ask your case manager to invite this one.</Alert>}
                <Field label="Email address" error={error || undefined}><Input name="email" type="email" autoComplete="email" placeholder="you@yourcharity.org" className="h-12 text-base" aria-invalid={!!error} /></Field>
                <button disabled={busy} className="h-12 rounded-[10px] bg-navy text-white font-semibold disabled:opacity-60">{busy ? "Sending…" : "Email me a sign-in code"}</button>
                <p className="flex gap-2 text-sm text-muted"><Lock className="size-4 flex-none text-faint mt-0.5" />No password needed. We&apos;ll email you a 6-digit code that works for 15 minutes.</p>
                {(!live || ssoOn.length > 0) && <div className="flex items-center gap-3 text-[13px] text-faint"><span className="flex-1 h-px bg-line" />or<span className="flex-1 h-px bg-line" /></div>}
                {(!live || ssoOn.includes("google")) && <button type="button" onClick={() => sso("google")} className="h-12 rounded-[10px] border border-line shadow-card font-semibold flex items-center justify-center">Continue with Google</button>}
                {(!live || ssoOn.includes("azure")) && <button type="button" onClick={() => sso("azure")} className="h-12 rounded-[10px] border border-line shadow-card font-semibold flex items-center justify-center">Continue with Microsoft</button>}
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
