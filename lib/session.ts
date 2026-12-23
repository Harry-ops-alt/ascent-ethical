import "server-only";
import { cache } from "react";
import { hasSupabase } from "./supabase/env";
import { supabaseServer } from "./supabase/server";
import type { Session, ClientRoleKey } from "./session-types";
import type { Area, StaffRole } from "./permissions";

/** The signed-in person, or null. Cached for one request. Always null in prototype mode. */
export const getSession = cache(async (): Promise<Session | null> => {
  if (!hasSupabase) return null;
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return null;
  const [{ data: aal }, { data: factors }, { data: profile }, { data: staff }, { data: members }, { data: partners }] = await Promise.all([
    db.auth.mfa.getAuthenticatorAssuranceLevel(),
    db.auth.mfa.listFactors(),
    db.from("profiles").select("full_name, colour").eq("id", user.id).maybeSingle(),
    db.from("staff_members").select("role, active").eq("user_id", user.id).maybeSingle(),
    db.from("org_members").select("org_id, role, organisations(proposed_name)").eq("user_id", user.id),
    db.from("partner_members").select("partner_id").eq("user_id", user.id),
  ]);
  const staffRole = staff?.active ? (staff.role as StaffRole) : null;
  // Permissions come from the database. Staff only get them once two-step sign-in is done (row-level security enforces the same).
  let areas: Area[] = [];
  if (staffRole) {
    const { data: perms } = await db.from("role_permissions").select("area").eq("role", staffRole).eq("allowed", true);
    areas = (perms ?? []).map((p) => p.area as Area);
  }
  return {
    userId: user.id,
    email: user.email ?? "",
    name: profile?.full_name || user.email?.split("@")[0] || "You",
    colour: profile?.colour || "#1E1850",
    staffRole,
    twoStep: aal?.currentLevel === "aal2",
    hasTwoStepSetUp: (factors?.totp ?? []).some((f) => f.status === "verified"),
    areas,
    memberships: (members ?? []).map((m) => ({ orgId: m.org_id, role: m.role as ClientRoleKey, orgName: (m.organisations as { proposed_name: string } | null)?.proposed_name ?? "" })),
    partnerIds: (partners ?? []).map((p) => p.partner_id),
  };
});
