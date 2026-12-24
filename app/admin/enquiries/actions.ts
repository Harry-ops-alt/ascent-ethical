"use server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";
import { checkEnquiry } from "@/lib/server/enquiries";
import { leadStatuses } from "@/lib/referral";

type Result = { ok: boolean; message: string; id?: string };
const editors = ["super_admin", "case_officer", "compliance"];

async function editor() {
  const s = await getSession();
  return s?.twoStep && s.staffRole && editors.includes(s.staffRole) ? s : null;
}

export async function updateEnquiry(id: string, change: { status?: string; staffNotes?: string; assignedTo?: string | null; lostReason?: string; partnerId?: string | null }): Promise<Result> {
  const s = await editor();
  if (!s) return { ok: false, message: "Your role can't change enquiries." };
  const patch: Record<string, unknown> = {};
  if (change.status !== undefined) {
    if (!leadStatuses.some((x) => x.value === change.status)) return { ok: false, message: "Choose a stage." };
    patch.status = change.status;
    if (change.status !== "lost") patch.lost_reason = null;
  }
  if (change.lostReason !== undefined) patch.lost_reason = change.lostReason.trim().slice(0, 300) || null;
  if (change.staffNotes !== undefined) patch.staff_notes = change.staffNotes.slice(0, 5000) || null;
  if (change.assignedTo !== undefined) patch.assigned_to = change.assignedTo || null;
  if (change.partnerId !== undefined) {
    // Only a Super Admin assigns a partner by hand (for example when a referral was missed).
    if (s.staffRole !== "super_admin") return { ok: false, message: "Only a Super Admin can change the partner." };
    patch.partner_id = change.partnerId || null;
    if (change.partnerId) patch.source = "referral";
  }
  const db = await supabaseServer();
  if (patch.partner_id) {
    const { data: p } = await db.from("partners").select("referral_code").eq("id", patch.partner_id as string).maybeSingle();
    patch.referral_code = p?.referral_code ?? null;
  } else if (change.partnerId !== undefined) patch.referral_code = null;
  const { error } = await db.from("leads").update(patch as never).eq("id", id);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/admin/enquiries");
  return { ok: true, message: change.staffNotes !== undefined ? "Notes saved." : "Saved." };
}

export async function addEnquiry(fd: FormData): Promise<Result> {
  const s = await editor();
  if (!s) return { ok: false, message: "Your role can't add enquiries." };
  const input = { name: String(fd.get("name") ?? ""), email: String(fd.get("email") ?? ""), phone: String(fd.get("phone") ?? ""), about: String(fd.get("about") ?? ""), source: "website" as const };
  const errs = checkEnquiry({ ...input, email: input.email || "none@example.org", phone: input.phone || "07700900000" });
  if (errs.name) return { ok: false, message: errs.name };
  if (input.email && checkEnquiry(input).email) return { ok: false, message: "Check the email address." };
  if (!input.email && !input.phone) return { ok: false, message: "Add an email address or a phone number." };
  if (input.phone && checkEnquiry({ ...input, email: input.email || "none@example.org" }).phone) return { ok: false, message: "Check the phone number." };
  const source = ["phone", "email", "event", "manual"].includes(String(fd.get("source"))) ? String(fd.get("source")) : "manual";
  const db = await supabaseServer();
  const { data, error } = await db.from("leads").insert({
    contact_name: input.name.trim(), email: input.email.trim().toLowerCase() || null, phone: input.phone.trim() || null,
    org_name: String(fd.get("org") ?? "").trim() || null, about: input.about.trim() || null, source,
    created_by: s.userId, assigned_to: s.userId,
  }).select("id").single();
  if (error || !data) return { ok: false, message: error?.message ?? "Couldn't add it." };
  revalidatePath("/admin/enquiries");
  return { ok: true, message: "Enquiry added.", id: data.id };
}
