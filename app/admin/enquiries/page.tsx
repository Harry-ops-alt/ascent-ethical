import { redirect } from "next/navigation";
import { hasSupabase } from "@/lib/supabase/env";
import { getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { PrototypeEnquiries } from "./prototype-enquiries";
import { LiveEnquiries, type LeadRow } from "./live-enquiries";

export default async function Enquiries({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  if (!hasSupabase) return <PrototypeEnquiries />;
  const session = await getSession();
  if (!session?.staffRole) redirect("/sign-in");
  const db = await supabaseServer();
  const [{ data: leads }, { data: partners }, { data: staff }] = await Promise.all([
    db.from("leads").select("*").order("created_at", { ascending: false }).limit(300),
    db.from("partners").select("id, name, referral_code, active").order("name"),
    // Names of the team, for "Looked after by". Read with the service key: only names leave the server.
    supabaseAdmin().from("staff_members").select("user_id, role, active, profiles(full_name, email)").eq("active", true),
  ]);
  const people = new Map((staff ?? []).map((s) => {
    const p = s.profiles as unknown as { full_name: string | null; email: string } | null;
    return [s.user_id, p?.full_name || p?.email || "Team member"];
  }));
  const rows: LeadRow[] = (leads ?? []).map((l) => ({
    id: l.id, name: l.contact_name, email: l.email, phone: l.phone, org: l.org_name, about: l.about, source: l.source,
    code: l.referral_code, partnerId: l.partner_id, jurisdiction: l.jurisdiction, talk: l.contact_preference,
    status: l.status, notes: l.notes, staffNotes: l.staff_notes, organisationId: l.organisation_id, assignedTo: l.assigned_to, lostReason: l.lost_reason,
    consultationAt: l.consultation_at, createdAt: l.created_at, updatedAt: l.updated_at,
  }));
  const { id } = await searchParams;
  return (
    <LiveEnquiries
      rows={rows}
      selected={id ?? rows[0]?.id ?? null}
      partners={(partners ?? []).map((p) => ({ id: p.id, name: p.name, code: p.referral_code, active: p.active }))}
      staff={Array.from(people, ([value, label]) => ({ value, label }))}
      canEdit={["super_admin", "case_officer", "compliance"].includes(session.staffRole)}
      canSetPartner={session.staffRole === "super_admin"}
    />
  );
}
