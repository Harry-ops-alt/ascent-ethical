"use client";
import { useEffect, useState } from "react";
import { KeyRound, ShieldCheck } from "lucide-react";
import { BrandLockup } from "@/components/public-header";
import { Alert, Field, Input } from "@/components/ui";
import { supabaseBrowser } from "@/lib/supabase/client";
import { safeNext } from "@/lib/safe-next";
import { recordTwoStep } from "./actions";

type Mode = { kind: "loading" } | { kind: "enrol"; factorId: string; qr: string; secret: string } | { kind: "challenge"; factorId: string } | { kind: "error"; message: string };

/** Staff two-step sign-in: set up an authenticator app the first time, then a 6-digit code each time. */
export default function TwoStep() {
  const [mode, setMode] = useState<Mode>({ kind: "loading" });
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const db = supabaseBrowser();
    (async () => {
      const { data: { user } } = await db.auth.getUser();
      if (!user) { window.location.href = "/sign-in"; return; }
      const { data: factors, error: e } = await db.auth.mfa.listFactors();
      if (e) { setMode({ kind: "error", message: e.message }); return; }
      const verified = factors.totp.find((f) => f.status === "verified");
      if (verified) { setMode({ kind: "challenge", factorId: verified.id }); return; }
      // Clear half-finished set-ups from earlier visits, then start again.
      for (const f of factors.all.filter((f) => f.status !== "verified")) await db.auth.mfa.unenroll({ factorId: f.id });
      const { data, error: en } = await db.auth.mfa.enroll({ factorType: "totp", friendlyName: "Authenticator app" });
      if (en || !data) { setMode({ kind: "error", message: en?.message ?? "Couldn't start set-up" }); return; }
      setMode({ kind: "enrol", factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
    })();
  }, []);

  const verify = async () => {
    if (mode.kind !== "enrol" && mode.kind !== "challenge") return;
    if (!/^\d{6}$/.test(code)) { setError("Enter the 6-digit code from your authenticator app"); return; }
    setBusy(true); setError("");
    const { error: e } = await supabaseBrowser().auth.mfa.challengeAndVerify({ factorId: mode.factorId, code });
    if (e) { setBusy(false); setError("That code didn't work. Codes change every 30 seconds, so try the newest one."); return; }
    await recordTwoStep(mode.kind === "enrol");
    // A full page load so the server sees the stronger session.
    window.location.href = safeNext(new URLSearchParams(window.location.search).get("next"), "/admin");
  };

  return (
    <main className="min-h-screen bg-page p-5 sm:p-10 flex flex-col">
      <BrandLockup />
      <div className="flex-1 flex items-center justify-center py-10">
        <section className="w-full max-w-[440px] bg-white border border-line rounded-card shadow-card p-6 sm:p-8 flex flex-col gap-5">
          <span className="size-12 rounded-full bg-tint flex items-center justify-center">{mode.kind === "enrol" ? <ShieldCheck className="size-6 text-navy" /> : <KeyRound className="size-6 text-navy" />}</span>
          {mode.kind === "loading" && <p className="text-muted">One moment…</p>}
          {mode.kind === "error" && <Alert tone="bad" title="Two-step sign-in isn't working">{mode.message}. Try signing in again.</Alert>}
          {mode.kind === "enrol" && (
            <>
              <div><h1 className="text-2xl font-semibold tracking-[-0.02em]">Set up two-step sign-in</h1><p className="mt-1.5 text-muted">All staff need this, because you can see clients&apos; details. You only set it up once.</p></div>
              <ol className="flex flex-col gap-3 text-sm list-decimal pl-5">
                <li>Open an authenticator app on your phone, such as Microsoft Authenticator, Google Authenticator or 1Password.</li>
                <li>Scan this code.<span className="block mt-2.5 p-3 bg-white border border-line rounded-xl w-fit">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={mode.qr} alt="QR code for your authenticator app" width={168} height={168} /></span><span className="block mt-2 text-xs text-muted">Can&apos;t scan? Type this key into the app: <code className="font-mono text-ink break-all">{mode.secret}</code></span></li>
                <li>Type the 6-digit code it shows.</li>
              </ol>
            </>
          )}
          {mode.kind === "challenge" && <div><h1 className="text-2xl font-semibold tracking-[-0.02em]">Enter your code</h1><p className="mt-1.5 text-muted">Open your authenticator app and type the 6-digit code for Ascent Ethical.</p></div>}
          {(mode.kind === "enrol" || mode.kind === "challenge") && (
            <form noValidate onSubmit={(e) => { e.preventDefault(); verify(); }} className="flex flex-col gap-4">
              <Field label="6-digit code" error={error || undefined}><Input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="123456" className="h-12 text-lg tracking-[0.3em] tabular" aria-invalid={!!error} autoFocus /></Field>
              <button disabled={busy} className="h-12 rounded-[10px] bg-navy text-white font-semibold disabled:opacity-60">{busy ? "Checking…" : mode.kind === "enrol" ? "Turn on two-step sign-in" : "Continue"}</button>
            </form>
          )}
          <form action="/auth/sign-out" method="post"><button className="text-sm font-semibold text-muted">Sign out</button></form>
        </section>
      </div>
    </main>
  );
}
