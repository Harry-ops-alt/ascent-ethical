import "server-only";
import { cookies } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { REF_COOKIE, cleanCode, pickReferral } from "@/lib/referral";

export type EnquiryInput = {
  name: string;
  email: string;
  phone?: string;
  orgName?: string;
  about?: string;
  contactPreference?: "video" | "phone";
  jurisdiction?: "england_wales" | "scotland" | "northern_ireland";
  code?: string;
  source: "website" | "booking";
  consultationAt?: string;
  bookingRef?: string;
};

const emailOk = (e: string) => /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(e);

/** Checks what a visitor typed. Returns field errors, or none. */
export function checkEnquiry(i: EnquiryInput): Record<string, string> {
  const e: Record<string, string> = {};
  if (i.name.trim().length < 2) e.name = "Tell us your name";
  if (!emailOk(i.email.trim())) e.email = "Enter your email address, like name@yourcharity.org";
  const digits = (i.phone ?? "").replace(/\D/g, "");
  if (!digits) e.phone = "Add a phone number so we can reach you";
  else if (!/^[+()\d\s-]+$/.test(i.phone!.trim()) || digits.length < 10 || digits.length > 15) e.phone = "Check your phone number, for example 07700 900123";
  if ((i.about ?? "").length > 2000) e.about = "Keep this under 2,000 characters";
  return e;
}

async function partnerFor(code: string | null) {
  if (!code) return null;
  const { data } = await supabaseAdmin().from("partners").select("id").eq("active", true).ilike("referral_code", code).maybeSingle();
  return data?.id ?? null;
}

/**
 * Saves an enquiry from the public site. Runs with the service key because visitors aren't signed in;
 * everything is checked here first. A repeat enquiry from the same email within 90 days updates the
 * open one instead of making a duplicate.
 */
export async function saveEnquiry(i: EnquiryInput, opts: { useCookie?: boolean } = {}): Promise<{ id: string; isNew: boolean; partnerId: string | null; codeProblem: boolean }> {
  const db = supabaseAdmin();
  const email = i.email.trim().toLowerCase();
  const since = new Date(Date.now() - 90 * 86400_000).toISOString();
  const { data: earlier } = await db.from("leads").select("id, partner_id, status").eq("email", email)
    .gte("created_at", since).order("created_at", { ascending: true }).limit(5);
  const open = (earlier ?? []).find((l) => !["won", "lost"].includes(l.status));
  const existingPartnerId = (earlier ?? []).find((l) => l.partner_id)?.partner_id ?? null;

  // A Cal.com webhook comes from Cal's servers, not the visitor's browser, so it has no referral cookie.
  const cookieCode = opts.useCookie === false ? null : cleanCode((await cookies()).get(REF_COOKIE)?.value);
  const typedCode = cleanCode(i.code);
  const [cookiePartnerId, typedPartnerId] = await Promise.all([partnerFor(cookieCode), partnerFor(typedCode)]);
  const pick = pickReferral({ existingPartnerId, cookiePartnerId, typedPartnerId });
  const usedCode = pick.how === "link" ? cookieCode : pick.how === "code" ? typedCode : null;
  const codeProblem = !!i.code?.trim() && !typedPartnerId;

  const row = {
    contact_name: i.name.trim().slice(0, 120),
    email,
    phone: i.phone?.trim().slice(0, 20) || null,
    org_name: i.orgName?.trim().slice(0, 160) || null,
    about: i.about?.trim().slice(0, 2000) || null,
    contact_preference: i.contactPreference ?? null,
    jurisdiction: i.jurisdiction ?? null,
    ...(i.consultationAt ? { consultation_at: i.consultationAt, status: "consultation_booked" } : {}),
    ...(i.bookingRef ? { booking_ref: i.bookingRef } : {}),
  };

  if (open) {
    const patch: Record<string, unknown> = { ...row };
    if (!open.partner_id && pick.partnerId) { patch.partner_id = pick.partnerId; patch.referral_code = usedCode; }
    for (const k of Object.keys(patch)) if (patch[k] === null) delete patch[k];
    await db.from("leads").update(patch as never).eq("id", open.id);
    return { id: open.id, isNew: false, partnerId: open.partner_id ?? pick.partnerId, codeProblem };
  }
  const { data, error } = await db.from("leads").insert({
    ...row,
    source: pick.partnerId ? "referral" : i.source,
    partner_id: pick.partnerId,
    referral_code: usedCode ?? (typedCode && !typedPartnerId ? typedCode : null),
    notes: codeProblem ? `They typed the code "${i.code?.trim().slice(0, 40)}", which doesn't match a partner.` : null,
  }).select("id").single();
  if (error || !data) throw new Error(error?.message ?? "Could not save the enquiry");
  return { id: data.id, isNew: true, partnerId: pick.partnerId, codeProblem };
}

/** Rough spam guard: no more than 5 enquiries from one email in an hour. */
export async function tooMany(email: string) {
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { count } = await supabaseAdmin().from("leads").select("id", { count: "exact", head: true }).eq("email", email.trim().toLowerCase()).gte("updated_at", since);
  return (count ?? 0) >= 5;
}
