/** Referral links: ascentethical.co.uk/r/CODE (or any page with ?ref=CODE). */
export const REF_COOKIE = "ae_ref";
export const REF_DAYS = 90;

/** Codes are matched without caring about case, spaces or dashes typed by mistake at either end. */
export function cleanCode(raw: string | null | undefined): string | null {
  const c = (raw ?? "").trim().toUpperCase().replace(/\s+/g, "");
  return /^[A-Z0-9][A-Z0-9-]{1,30}$/.test(c) ? c : null;
}

/**
 * The first valid referral wins. Order of strength:
 * 1. a partner already on an earlier enquiry from the same email (within 90 days)
 * 2. the referral link the visitor arrived through (cookie)
 * 3. a code typed into the form
 */
export function pickReferral(opts: { existingPartnerId: string | null; cookiePartnerId: string | null; typedPartnerId: string | null }) {
  if (opts.existingPartnerId) return { partnerId: opts.existingPartnerId, how: "earlier enquiry" as const };
  if (opts.cookiePartnerId) return { partnerId: opts.cookiePartnerId, how: "link" as const };
  if (opts.typedPartnerId) return { partnerId: opts.typedPartnerId, how: "code" as const };
  return { partnerId: null, how: "none" as const };
}

export const leadStatuses = [
  { value: "new", label: "New", tone: "info" },
  { value: "contacted", label: "Contacted", tone: "warn" },
  { value: "consultation_booked", label: "Consultation booked", tone: "navy" },
  { value: "quoted", label: "Application started", tone: "warn" },
  { value: "won", label: "Became a client", tone: "ok" },
  { value: "lost", label: "Not going ahead", tone: "mute" },
] as const;
export const statusLabel = (s: string) => leadStatuses.find((x) => x.value === s)?.label ?? s;
export const sourceLabels: Record<string, string> = { website: "Website", referral: "Partner referral", booking: "Booked online", phone: "Phone call", email: "Email", event: "Event", manual: "Added by staff" };
