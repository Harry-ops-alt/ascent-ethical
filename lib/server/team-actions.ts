"use server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { issueInvite } from "./invites";
import { audit } from "@/lib/audit";
import { invitableRoles, type ClientRole } from "@/lib/client-roles";

type Result = { ok: boolean; message: string };
const emailOk = (e: string) => /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(e);

// Changes to the team use the person's own session, so the audit log records who made them.

/** Staff who can see this charity (not Finance), or the charity's Owner. */
async function manager(orgId: string): Promise<{ userId: string; staff: boolean } | null> {
  const s = await getSession();
  if (!s) return null;
  if (s.staffRole) {
    if (!s.twoStep || s.staffRole === "finance") return null;
    const { data } = await (await supabaseServer()).from("organisations").select("id").eq("id", orgId).maybeSingle();
    return data ? { userId: s.userId, staff: true } : null;
  }
  return s.memberships.some((m) => m.orgId === orgId && m.role === "owner") ? { userId: s.userId, staff: false } : null;
}
const refresh = () => { revalidatePath("/portal/team"); revalidatePath("/portal"); revalidatePath("/admin/applications", "layout"); };

export async function inviteToTeam(orgId: string, email: string, role: ClientRole): Promise<Result> {
  const m = await manager(orgId);
  if (!m) return { ok: false, message: "Only the Owner or your case manager can invite people." };
  const e = email.trim().toLowerCase();
  if (!emailOk(e)) return { ok: false, message: "Check the email address." };
  const db = supabaseAdmin();
  if (role === "owner") {
    if (!m.staff) return { ok: false, message: "Use 'Make Owner' to hand over the Owner role." };
    const { data: owner } = await db.from("org_members").select("user_id").eq("org_id", orgId).eq("role", "owner").maybeSingle();
    if (owner) return { ok: false, message: "This charity already has an Owner." };
  } else if (!invitableRoles.includes(role)) return { ok: false, message: "Choose a role." };
  const { data: existing } = await db.from("profiles").select("id, org_members!inner(org_id)").eq("email", e).eq("org_members.org_id", orgId).maybeSingle();
  if (existing) return { ok: false, message: "They're already on the team." };
  try { await issueInvite({ orgId, email: e, role, invitedBy: m.userId }); } catch (err) { return { ok: false, message: (err as Error).message }; }
  await audit(m.userId, "team_invited", "invites", { org_id: orgId, email: e, role });
  refresh();
  return { ok: true, message: `Invite sent to ${e}. It works for 7 days.` };
}

export async function resendInvite(inviteId: string): Promise<Result> {
  const db = supabaseAdmin();
  const { data: inv } = await db.from("invites").select("org_id, email, role, accepted_at, revoked_at").eq("id", inviteId).maybeSingle();
  if (!inv || inv.accepted_at || inv.revoked_at) return { ok: false, message: "That invite can't be sent again." };
  const m = await manager(inv.org_id);
  if (!m) return { ok: false, message: "Only the Owner or your case manager can do that." };
  await issueInvite({ orgId: inv.org_id, email: inv.email, role: inv.role as ClientRole, invitedBy: m.userId });
  await audit(m.userId, "team_invite_resent", "invites", { org_id: inv.org_id, email: inv.email });
  refresh();
  return { ok: true, message: "Sent again with a new link. The old link no longer works." };
}

export async function revokeInvite(inviteId: string): Promise<Result> {
  const db = await supabaseServer();
  const { data: inv } = await db.from("invites").select("org_id").eq("id", inviteId).maybeSingle();
  if (!inv) return { ok: false, message: "Invite not found." };
  if (!(await manager(inv.org_id))) return { ok: false, message: "Only the Owner or your case manager can do that." };
  await db.from("invites").update({ revoked_at: new Date().toISOString() }).eq("id", inviteId);
  refresh();
  return { ok: true, message: "Invite cancelled. The link no longer works." };
}

export async function changeRole(orgId: string, userId: string, role: ClientRole): Promise<Result> {
  if (!(await manager(orgId))) return { ok: false, message: "Only the Owner or your case manager can change roles." };
  if (!invitableRoles.includes(role)) return { ok: false, message: "Choose a role." };
  const db = await supabaseServer();
  const { data: cur } = await db.from("org_members").select("role").eq("org_id", orgId).eq("user_id", userId).maybeSingle();
  if (!cur) return { ok: false, message: "They're not on the team." };
  if (cur.role === "owner") return { ok: false, message: "Hand over the Owner role first, using 'Make Owner' on someone else." };
  await db.from("org_members").update({ role }).eq("org_id", orgId).eq("user_id", userId);
  refresh();
  return { ok: true, message: "Role changed." };
}

/** Hands the Owner role to someone already on the team. The old Owner becomes a Contributor. */
export async function makeOwner(orgId: string, userId: string): Promise<Result> {
  if (!(await manager(orgId))) return { ok: false, message: "Only the Owner or your case manager can do that." };
  const db = await supabaseServer();
  const { data: target } = await db.from("org_members").select("role").eq("org_id", orgId).eq("user_id", userId).maybeSingle();
  if (!target) return { ok: false, message: "They're not on the team." };
  if (target.role === "owner") return { ok: true, message: "They're already the Owner." };
  await db.from("org_members").update({ role: "contributor" }).eq("org_id", orgId).eq("role", "owner");
  const { error } = await db.from("org_members").update({ role: "owner" }).eq("org_id", orgId).eq("user_id", userId);
  if (error) return { ok: false, message: error.message };
  refresh();
  return { ok: true, message: "Owner changed." };
}

export async function removeMember(orgId: string, userId: string): Promise<Result> {
  if (!(await manager(orgId))) return { ok: false, message: "Only the Owner or your case manager can remove people." };
  const db = await supabaseServer();
  const { data: cur } = await db.from("org_members").select("role").eq("org_id", orgId).eq("user_id", userId).maybeSingle();
  if (!cur) return { ok: false, message: "They're not on the team." };
  if (cur.role === "owner") return { ok: false, message: "The Owner can't be removed. Hand over the Owner role first." };
  await db.from("org_members").delete().eq("org_id", orgId).eq("user_id", userId);
  refresh();
  return { ok: true, message: "Removed from the team." };
}
