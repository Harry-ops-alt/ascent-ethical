"use server";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { audit } from "@/lib/audit";
import { staffRoles, type Area, type StaffRole } from "@/lib/permissions";

type Result = { ok: true; message: string } | { ok: false; message: string };

/** Every action re-checks who is asking, on the server. Row-level security checks again in the database. */
async function requireSuperAdmin() {
  const s = await getSession();
  if (!s || s.staffRole !== "super_admin" || !s.twoStep) throw new Error("Only a Super Admin can do this.");
  return s;
}
const isRole = (r: string): r is StaffRole => (staffRoles as string[]).includes(r);
const fail = (e: unknown): Result => ({ ok: false, message: e instanceof Error ? e.message : "Something went wrong." });

async function activeSuperAdmins() {
  const db = await supabaseServer();
  const { count } = await db.from("staff_members").select("*", { count: "exact", head: true }).eq("role", "super_admin").eq("active", true);
  return count ?? 0;
}

export async function inviteStaff(form: { name: string; email: string; role: string; jobTitle?: string }): Promise<Result> {
  try {
    const me = await requireSuperAdmin();
    const email = form.email.trim().toLowerCase();
    const name = form.name.trim();
    if (!name) return { ok: false, message: "Add their name." };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, message: "That email address doesn't look right." };
    if (!isRole(form.role)) return { ok: false, message: "Choose a role." };

    const admin = supabaseAdmin();
    const h = await headers();
    const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
    let userId: string | undefined;
    const { data: existing } = await admin.from("profiles").select("id").eq("email", email).maybeSingle();
    if (existing) userId = existing.id;
    else {
      const { data, error } = await admin.auth.admin.inviteUserByEmail(email, { data: { full_name: name }, redirectTo: `${origin}/admin` });
      if (error) return { ok: false, message: error.message };
      userId = data.user.id;
    }
    // Written as the Super Admin (not the system key), so row-level security and the audit log both see who did it.
    const db = await supabaseServer();
    const { error } = await db.from("staff_members").upsert({ user_id: userId, role: form.role, job_title: form.jobTitle?.trim() || null, active: true });
    if (error) return { ok: false, message: error.message };
    await audit(me.userId, "staff_invited", "staff_members", { email, role: form.role });
    revalidatePath("/admin/users");
    return { ok: true, message: existing ? `${name} now has the ${form.role.replace("_", " ")} role.` : `Invitation sent to ${email}.` };
  } catch (e) { return fail(e); }
}

export async function updateStaff(userId: string, change: { role?: string; active?: boolean }): Promise<Result> {
  try {
    const me = await requireSuperAdmin();
    if (userId === me.userId) return { ok: false, message: "You can't change your own role or access. Ask another Super Admin." };
    const db = await supabaseServer();
    const { data: current } = await db.from("staff_members").select("role, active").eq("user_id", userId).maybeSingle();
    if (!current) return { ok: false, message: "We couldn't find that person." };
    const losingSuperAdmin = current.role === "super_admin" && current.active && ((change.role && change.role !== "super_admin") || change.active === false);
    if (losingSuperAdmin && (await activeSuperAdmins()) <= 1) return { ok: false, message: "There must always be at least one Super Admin." };
    const patch: { role?: StaffRole; active?: boolean } = {};
    if (change.role !== undefined) { if (!isRole(change.role)) return { ok: false, message: "Choose a role." }; patch.role = change.role; }
    if (change.active !== undefined) patch.active = change.active;
    const { error } = await db.from("staff_members").update(patch).eq("user_id", userId);
    if (error) return { ok: false, message: error.message };
    revalidatePath("/admin/users");
    return { ok: true, message: change.active === false ? "Access removed. They can't sign in to the admin any more." : change.active ? "Access restored." : "Role changed." };
  } catch (e) { return fail(e); }
}

export async function setPermission(role: string, area: Area, allowed: boolean): Promise<Result> {
  try {
    await requireSuperAdmin();
    if (!isRole(role)) return { ok: false, message: "Unknown role." };
    // Super Admin keeps everything, so nobody can lock the business out of its own settings.
    if (role === "super_admin") return { ok: false, message: "Super Admin always has everything." };
    const db = await supabaseServer();
    const { error } = await db.from("role_permissions").upsert({ role, area, allowed });
    if (error) return { ok: false, message: error.message };
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Saved. Their menu changes the next time they open a page." };
  } catch (e) { return fail(e); }
}
