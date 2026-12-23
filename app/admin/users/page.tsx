import { notFound } from "next/navigation";
import { Avatar, Button, Chip, PageHead } from "@/components/ui";
import { hasSupabase } from "@/lib/supabase/env";
import { getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { LiveUsers, type StaffRow } from "./live-users";
import { people } from "@/lib/data";
import { Toggle } from "@/components/choice";
import { RoleMatrixMobile } from "@/components/role-matrix-mobile";
import { areaAccess, areaLabels, applicationScope, appTabAccess, staffRoles, type Area } from "@/lib/permissions";

const roleNames = { super_admin: "Super Admin", case_officer: "Case Officer", compliance: "Compliance", finance: "Finance" } as const;

const staff = [["harun", "Super Admin", "Everything, including pricing, refunds and settings", "2FA on"], ["sarah", "Case Officer", "Assigned applications · 11 active", "2FA on"], ["tom", "Case Officer", "Assigned applications · 13 active", "2FA on"], ["james", "Compliance Manager", "Reviews, sign-off, checklists and templates", "2FA on"], ["priya", "Finance", "Invoices, payments, commission and payouts", "2FA pending"]] as const;

function PrototypeUsers() {
  return (
    <>
      <PageHead title="Users and roles" sub="Who can do what. Every sign-in and change is recorded." actions={<Button variant="primary">Invite a team member</Button>} />
      <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
        {staff.map(([id, role, desc, f]) => { const p = people[id]; return (
          <div key={id} className="flex flex-wrap sm:flex-nowrap items-center gap-3.5 px-5 py-3.5 border-t first:border-t-0 border-line">
            <Avatar name={p.name} color={p.color} size={38} />
            <div className="flex-1 min-w-[180px]"><p className="font-semibold">{p.name}</p><p className="text-[13px] text-muted">{p.email}</p></div>
            <div className="sm:w-80"><Chip tone={role === "Super Admin" ? "navy" : "info"}>{role}</Chip><p className="text-xs text-faint mt-1">{desc}</p></div>
            <Chip tone={f === "2FA on" ? "ok" : "warn"} dot>{f}</Chip>
            <button className="text-sm font-semibold text-navy">Edit</button>
          </div>
        ); })}
      </section>
      <div id="roles" className="scroll-mt-20 -mb-5" />
      <RoleMatrixMobile />
      <section className="max-md:hidden bg-white border border-line rounded-card shadow-card overflow-x-auto">
        <div className="px-5 py-4 border-b border-line"><h2 className="text-[15px] font-semibold">What each role can open</h2><p className="text-[13px] text-muted">The menu changes to match. Switch roles with the button in the bottom corner to see it.</p></div>
        <table className="matrix w-full text-sm min-w-[640px] table-fixed">
          <thead><tr><th className="w-[220px] text-left px-5 py-2.5 text-xs font-semibold uppercase tracking-[.06em] text-faint">Area</th>{staffRoles.map((r) => <th key={r} className="px-3 py-2.5 text-xs font-semibold uppercase tracking-[.06em] text-faint">{roleNames[r]}</th>)}</tr></thead>
          <tbody>
            {(Object.keys(areaLabels) as Area[]).map((a) => (
              <tr key={a} className="border-t border-line">
                <td className="px-5 py-2.5 font-medium">{areaLabels[a]}</td>
                {staffRoles.map((r) => <td key={r} className="px-3 py-2.5 text-center"><span className="inline-flex"><Toggle initial={areaAccess[r].includes(a)} label={`${roleNames[r]}: ${areaLabels[a]}`} /></span></td>)}
              </tr>
            ))}
            <tr className="border-t border-line bg-soft/50"><td className="px-5 py-2.5 font-medium">Applications they see</td>{staffRoles.map((r) => <td key={r} className="px-3 py-2.5 text-center text-[13px] capitalize">{applicationScope[r]}</td>)}</tr>
            <tr className="border-t border-line bg-soft/50"><td className="px-5 py-2.5 font-medium">Application tabs</td>{staffRoles.map((r) => <td key={r} className="px-3 py-2.5 text-center text-[13px]">{appTabAccess[r].length === 8 ? "All" : appTabAccess[r].length === 7 && !appTabAccess[r].includes("Audit log") ? "All except audit log" : appTabAccess[r].join(", ")}</td>)}</tr>
          </tbody>
        </table>
        <p className="px-5 py-3 border-t border-line text-[13px] text-muted">ID documents are only ever visible to the case manager and compliance, whatever the role settings. Every view is logged.</p>
      </section>
      <p className="text-sm text-muted">Only a Super Admin can change roles and permissions. Staff must use two-factor sign-in.</p>
    </>
  );
}

export const dynamic = "force-dynamic";

export default async function Users() {
  if (!hasSupabase) return <PrototypeUsers />;
  const session = await getSession();
  // The menu hides this page from other roles; this stops anyone opening it by link.
  if (session?.staffRole !== "super_admin") notFound();
  const db = await supabaseServer();
  const [{ data: staff }, { data: perms }] = await Promise.all([
    db.from("staff_members").select("user_id, role, job_title, active, profiles(full_name, email, colour)").order("created_at"),
    db.from("role_permissions").select("role, area, allowed"),
  ]);
  const admin = supabaseAdmin();
  const rows: StaffRow[] = await Promise.all((staff ?? []).map(async (s) => {
    const p = s.profiles as { full_name: string | null; email: string; colour: string | null } | null;
    const [{ data: u }, { data: f }] = await Promise.all([admin.auth.admin.getUserById(s.user_id), admin.auth.admin.mfa.listFactors({ userId: s.user_id })]);
    return {
      userId: s.user_id, role: s.role, jobTitle: s.job_title, active: s.active,
      name: p?.full_name || p?.email || "Unknown", email: p?.email ?? "", colour: p?.colour || "#1E1850",
      joined: Boolean(u.user?.last_sign_in_at),
      twoStep: (f?.factors ?? []).some((x) => x.factor_type === "totp" && x.status === "verified"),
      isMe: s.user_id === session.userId,
    };
  }));
  const matrix = (perms ?? []).filter((p) => p.allowed).map((p) => `${p.role}:${p.area}`);
  return <LiveUsers staff={rows} matrix={matrix} />;
}
