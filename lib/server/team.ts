import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { ClientRole } from "@/lib/client-roles";

export type TeamMember = { userId: string; name: string; email: string; role: ClientRole; joined: string };
export type PendingInvite = { id: string; email: string; role: ClientRole; expiresAt: string; reminded: boolean };

/** A charity's team and open invites. Callers have already checked the person can see this charity. */
export async function loadTeam(orgId: string): Promise<{ members: TeamMember[]; invites: PendingInvite[] }> {
  const db = supabaseAdmin();
  const [{ data: members }, { data: invites }] = await Promise.all([
    db.from("org_members").select("user_id, role, created_at, profiles(full_name, email)").eq("org_id", orgId).order("created_at"),
    db.from("invites").select("id, email, role, expires_at, reminded_at").eq("org_id", orgId).is("accepted_at", null).is("revoked_at", null).gt("expires_at", new Date().toISOString()).order("created_at"),
  ]);
  const order: ClientRole[] = ["owner", "contributor", "trustee", "viewer"];
  return {
    members: (members ?? []).map((m) => {
      const p = m.profiles as unknown as { full_name: string | null; email: string } | null;
      return { userId: m.user_id, name: p?.full_name || p?.email.split("@")[0] || "Team member", email: p?.email ?? "", role: m.role as ClientRole, joined: m.created_at };
    }).sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role)),
    invites: (invites ?? []).map((i) => ({ id: i.id, email: i.email, role: i.role as ClientRole, expiresAt: i.expires_at, reminded: !!i.reminded_at })),
  };
}
