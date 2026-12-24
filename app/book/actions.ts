"use server";
import { headers } from "next/headers";
import { checkEnquiry, saveEnquiry, tooMany, type EnquiryInput } from "@/lib/server/enquiries";
import { notifyNewEnquiry } from "@/lib/server/notify";

export type EnquiryResult = { ok: true; repeat: boolean; codeProblem: boolean } | { ok: false; errors: Record<string, string>; message?: string };

const pick = <T extends string>(v: FormDataEntryValue | null, allowed: readonly T[]) => (allowed.includes(String(v) as T) ? (String(v) as T) : undefined);

/** The public "request a consultation" form. */
export async function sendEnquiry(fd: FormData): Promise<EnquiryResult> {
  // Bots fill the hidden field, or submit in under 3 seconds. Pretend it worked so they learn nothing.
  const started = Number(fd.get("started") ?? 0);
  if (String(fd.get("website") ?? "") || (started && Date.now() - started < 3000)) return { ok: true, repeat: false, codeProblem: false };
  const input: EnquiryInput = {
    name: String(fd.get("name") ?? ""),
    email: String(fd.get("email") ?? ""),
    phone: String(fd.get("phone") ?? ""),
    orgName: String(fd.get("org") ?? ""),
    about: String(fd.get("about") ?? ""),
    contactPreference: pick(fd.get("talk"), ["video", "phone"] as const),
    jurisdiction: pick(fd.get("nation"), ["england_wales", "scotland", "northern_ireland"] as const),
    code: String(fd.get("code") ?? ""),
    source: "website",
  };
  const errors = checkEnquiry(input);
  if (Object.keys(errors).length) return { ok: false, errors };
  if (await tooMany(input.email)) return { ok: false, errors: {}, message: "We've already had a few messages from this email in the last hour. We'll be in touch soon." };
  try {
    const saved = await saveEnquiry(input);
    if (saved.isNew) {
      const h = await headers();
      await notifyNewEnquiry(saved.id, `https://${h.get("host")}`).catch((e) => console.error("enquiry alert failed", e));
    }
    return { ok: true, repeat: !saved.isNew, codeProblem: saved.codeProblem };
  } catch (e) {
    console.error("enquiry save failed", e);
    return { ok: false, errors: {}, message: "Something went wrong sending that. Please try again, or email us." };
  }
}
