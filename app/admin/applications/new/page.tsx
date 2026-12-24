import { redirect } from "next/navigation";
import { hasSupabase } from "@/lib/supabase/env";
import { getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { PrototypeNew } from "./prototype-new";
import { LiveWizard, type WizardStart } from "./live-wizard";

const roleWords: Record<string, string> = { super_admin: "Super Admin", case_officer: "Case Officer", compliance: "Compliance" };

export default async function NewApplication({ searchParams }: { searchParams: Promise<{ enquiry?: string }> }) {
  if (!hasSupabase) return <PrototypeNew />;
  const session = await getSession();
  if (!session?.staffRole || !["super_admin", "case_officer", "compliance"].includes(session.staffRole)) redirect("/admin/applications");
  const { enquiry } = await searchParams;
  const db = await supabaseServer();
  const admin = supabaseAdmin();
  const [{ data: lead }, { data: staff }, { data: open }, { data: partners }] = await Promise.all([
    enquiry ? db.from("leads").select("*").eq("id", enquiry).maybeSingle() : Promise.resolve({ data: null }),
    admin.from("staff_members").select("user_id, role, profiles(full_name, email)").eq("active", true).in("role", ["super_admin", "case_officer", "compliance"]),
    admin.from("applications").select("case_manager_id").not("stage", "in", "(registered,refused,withdrawn)"),
    db.from("partners").select("id, name, commission_rate").eq("active", true).order("name"),
  ]);
  const load = new Map<string, number>();
  for (const a of open ?? []) if (a.case_manager_id) load.set(a.case_manager_id, (load.get(a.case_manager_id) ?? 0) + 1);
  const managers = (staff ?? []).map((m) => {
    const p = m.profiles as unknown as { full_name: string | null; email: string } | null;
    return { id: m.user_id, name: p?.full_name || p?.email || "Team member", role: roleWords[m.role] ?? m.role, active: load.get(m.user_id) ?? 0 };
  }).sort((a, b) => (a.role === "Case Officer" ? 0 : 1) - (b.role === "Case Officer" ? 0 : 1) || a.active - b.active);
  if (lead?.organisation_id) {
    const { data: existing } = await db.from("applications").select("id").eq("org_id", lead.organisation_id).maybeSingle();
    if (existing) redirect(`/admin/applications/${existing.id}`);
  }
  const [first, ...rest] = (lead?.contact_name ?? "").split(" ");
  const start: WizardStart = {
    leadId: lead?.id ?? null,
    leadLabel: lead ? `${lead.org_name || lead.contact_name} (${new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(lead.created_at))})` : null,
    firstName: first ?? "", lastName: rest.join(" "), email: lead?.email ?? "", phone: lead?.phone ?? "",
    charityName: lead?.org_name ?? "", jurisdiction: lead?.jurisdiction ?? "england_wales", about: lead?.about ?? "",
    partnerId: lead?.partner_id ?? null, notes: lead?.staff_notes ?? "",
    caseManagerId: managers.find((m) => m.id === lead?.assigned_to)?.id ?? managers.find((m) => m.id === session.userId)?.id ?? managers[0]?.id ?? "",
  };
  return <LiveWizard start={start} managers={managers} partners={(partners ?? []).map((p) => ({ id: p.id, name: p.name, rate: Number(p.commission_rate) }))} />;
}
