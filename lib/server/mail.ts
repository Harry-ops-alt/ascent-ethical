import "server-only";
import { renderEmail, type EmailParts } from "@/lib/email-layout";

const isProd = process.env.VERCEL_ENV === "production";
/** Staging sends from the Clear Works test domain. Before launch this becomes our own domain (Sprint 11). */
const from = () => process.env.EMAIL_FROM || "Ascent Ethical (test) <ascent-test@notify.clear-works.co.uk>";

export type Mail = { to: string; subject: string; parts: EmailParts; replyTo?: string };

/** Sends through Resend. With no RESEND_API_KEY it logs and does nothing, so nothing breaks before set-up. */
export async function sendMail(mails: Mail[]): Promise<{ sent: number; skipped?: string }> {
  const key = process.env.RESEND_API_KEY;
  if (!mails.length) return { sent: 0 };
  if (!key) { console.warn(`Email not sent (RESEND_API_KEY missing): ${mails.map((m) => m.subject).join(", ")}`); return { sent: 0, skipped: "no key" }; }
  const body = mails.map((m) => {
    const { html, text } = renderEmail({ ...m.parts, test: m.parts.test ?? !isProd });
    return { from: from(), to: [m.to], subject: isProd ? m.subject : `[Test] ${m.subject}`, html, text, ...(m.replyTo ? { reply_to: m.replyTo } : {}) };
  });
  const res = await fetch("https://api.resend.com/emails/batch", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return { sent: mails.length };
}
