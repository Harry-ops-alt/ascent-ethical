"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { checkEnquiry } from "@/lib/server/enquiries";
import { contactRoles, jurisdictions, nameKey, packages, structuresFor, type Jur, type StructureKey } from "@/lib/application-options";

const creators = ["super_admin", "case_officer", "compliance"];

export type Duplicate = { ref: string | null; name: string; why: string };

/**
 * Looks across every charity, not just the ones this person can see, so nobody sets up the same charity twice.
 * Only names and application numbers come back.
 */
export async function findDuplicates(email: string, name: string): Promise<Duplicate[]> {
  const s = await getSession();
  if (!s?.twoStep || !s.staffRole || !creators.includes(s.staffRole)) return [];
  const db = supabaseAdmin();
  const out: Duplicate[] = [];
  const e = email.trim().toLowerCase();
  const key = nameKey(name);
  const { data: orgs } = await db.from("organisations").select("id, proposed_name, contact_email, applications(ref)").limit(2000);
  for (const o of orgs ?? []) {
    const ref = (o.applications as unknown as { ref: string }[] | null)?.[0]?.ref ?? null;
    if (e && o.contact_email?.toLowerCase() === e) out.push({ ref, name: o.proposed_name, why: "same contact email" });
    else if (key.length > 2 && nameKey(o.proposed_name) === key) out.push({ ref, name: o.proposed_name, why: "same charity name" });
  }
  if (e) {
    const { data: members } = await db.from("profiles").select("id, org_members(organisations(proposed_name, applications(ref)))").eq("email", e);
    for (const m of members ?? []) for (const om of (m.org_members as unknown as { organisations: { proposed_name: string; applications: { ref: string }[] } }[]) ?? []) {
      if (!out.some((d) => d.name === om.organisations.proposed_name)) out.push({ ref: om.organisations.applications?.[0]?.ref ?? null, name: om.organisations.proposed_name, why: "this person is already on its team" });
    }
  }
  return out.slice(0, 5);
}

export type NewApplication = {
  leadId: string | null;
  firstName: string; lastName: string; email: string; phone: string; contactRole: string; partnerId: string | null;
  charityName: string; jurisdiction: string; structure: string; incomeBand: string; purpose: string;
  package: string;
  caseManagerId: string; priority: "normal" | "deadline"; deadlineNote: string; note: string;
};

export async function createApplication(a: NewApplication): Promise<{ ok: true; ref: string | null; id: string; visible: boolean } | { ok: false; message: string; step?: number }> {
  const s = await getSession();
  if (!s?.twoStep || !s.staffRole || !creators.includes(s.staffRole)) return { ok: false, message: "Your role can't create applications." };
  const name = `${a.firstName.trim()} ${a.lastName.trim()}`.trim();
  const errs = checkEnquiry({ name, email: a.email, phone: a.phone, source: "website" });
  if (errs.name) return { ok: false, message: "Add the client's first and last name.", step: 0 };
  if (errs.email) return { ok: false, message: "Check the client's email address.", step: 0 };
  if (errs.phone) return { ok: false, message: errs.phone, step: 0 };
  if (!contactRoles.some((r) => r.value === a.contactRole)) return { ok: false, message: "Choose the client's role.", step: 0 };
  if (a.charityName.trim().length < 3) return { ok: false, message: "Add the proposed charity name.", step: 1 };
  if (!jurisdictions.some((j) => j.value === a.jurisdiction)) return { ok: false, message: "Choose the regulator.", step: 1 };
  if (!structuresFor[a.jurisdiction as Jur].includes(a.structure as StructureKey)) return { ok: false, message: "That structure isn't available with this regulator.", step: 1 };
  if (!packages.some((p) => p.value === a.package)) return { ok: false, message: "Choose a package.", step: 2 };

  const db = await supabaseServer();
  const { data: manager } = await db.from("staff_members").select("user_id").eq("user_id", a.caseManagerId).eq("active", true).maybeSingle();
  // The service key is only used to check the chosen person is an active team member, which case officers can't see.
  const managerOk = manager ?? (await supabaseAdmin().from("staff_members").select("user_id").eq("user_id", a.caseManagerId).eq("active", true).maybeSingle()).data;
  if (!managerOk) return { ok: false, message: "Choose a case manager.", step: 3 };

  // IDs are made here so nothing has to be read back before the new application is visible to its creator.
  const orgId = randomUUID(), appId = randomUUID();
  const { error: e1 } = await db.from("organisations").insert({
    id: orgId, proposed_name: a.charityName.trim().slice(0, 160), jurisdiction: a.jurisdiction as Jur, operates_in: [a.jurisdiction as Jur],
    structure: a.structure as StructureKey, contact_name: name.slice(0, 120), contact_email: a.email.trim().toLowerCase(),
    contact_phone: a.phone.trim().slice(0, 20), contact_role: a.contactRole, income_band: a.incomeBand || null, purpose: a.purpose.trim().slice(0, 300) || null,
  });
  if (e1) return { ok: false, message: e1.message };
  const { error: e2 } = await db.from("applications").insert({
    id: appId, org_id: orgId, stage: "quote", package: a.package, case_manager_id: a.caseManagerId, partner_id: a.partnerId || null,
    lead_id: a.leadId, priority: a.priority, deadline_note: a.priority === "deadline" ? a.deadlineNote.trim().slice(0, 200) || null : null,
    next_step: "Send the quote and portal invite",
  });
  if (e2) {
    await supabaseAdmin().from("organisations").delete().eq("id", orgId);
    return { ok: false, message: e2.message };
  }
  if (a.note.trim()) await db.from("messages").insert({ application_id: appId, author_id: s.userId, body: a.note.trim().slice(0, 5000), internal: true });
  if (a.leadId) await db.from("leads").update({ organisation_id: orgId, status: "quoted" }).eq("id", a.leadId);
  const { data: made } = await db.from("applications").select("ref").eq("id", appId).maybeSingle();
  revalidatePath("/admin/applications");
  revalidatePath("/admin/enquiries");
  return { ok: true, ref: made?.ref ?? null, id: appId, visible: !!made };
}
