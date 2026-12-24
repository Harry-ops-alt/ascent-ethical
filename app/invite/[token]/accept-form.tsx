"use client";
import { useState, useTransition } from "react";
import { Field, Input } from "@/components/ui";
import { acceptInviteAction } from "./actions";

export function AcceptForm({ token, email }: { token: string; email: string }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [pending, run] = useTransition();
  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={(e) => {
      e.preventDefault();
      if (name.trim().length < 2) { setError("Tell us your name"); return; }
      run(async () => { const r = await acceptInviteAction(token, name); if (r.ok) window.location.assign(r.signIn); else setError(r.message); });
    }}>
      <Field label="Your name" error={error || undefined}><Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" aria-invalid={!!error} /></Field>
      <button disabled={pending} className="h-12 rounded-[10px] bg-navy text-white font-semibold disabled:opacity-60">{pending ? "Joining…" : "Accept and join"}</button>
      <p className="text-[13px] text-faint text-center break-all">Joining as {email} · No password needed</p>
    </form>
  );
}
