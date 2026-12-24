"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Mail } from "lucide-react";
import { Avatar, Chip, Field, Input, Select, cx } from "@/components/ui";
import { toast } from "@/components/toaster";
import { clientRoleInfo, invitableRoles, type ClientRole } from "@/lib/client-roles";
import { changeRole, inviteToTeam, makeOwner, removeMember, resendInvite, revokeInvite } from "@/lib/server/team-actions";
import type { PendingInvite, TeamMember } from "@/lib/server/team";

const tone: Record<ClientRole, "navy" | "info" | "warn" | "mute"> = { owner: "navy", contributor: "info", trustee: "warn", viewer: "mute" };
const date = (d: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(d));

/** The team list with invites. Used by the Owner in the portal and by staff on an application. */
export function TeamManager({ orgId, members, invites, me, canManage, staff, compact }: { orgId: string; members: TeamMember[]; invites: PendingInvite[]; me: string; canManage: boolean; staff: boolean; compact?: boolean }) {
  const router = useRouter();
  const [pending, run] = useTransition();
  const [role, setRole] = useState<ClientRole>(staff && !members.some((m) => m.role === "owner") ? "owner" : "trustee");
  const act = (p: Promise<{ ok: boolean; message: string }>, after?: () => void) => run(async () => { const r = await p; toast(r.message, r.ok ? "ok" : "info"); if (r.ok) { after?.(); router.refresh(); } });
  const hasOwner = members.some((m) => m.role === "owner");
  const roleOpts = [...(staff && !hasOwner ? ["owner" as ClientRole] : []), ...invitableRoles].map((r) => ({ value: r, label: `${clientRoleInfo[r].label}: ${clientRoleInfo[r].who.toLowerCase()}` }));
  return (
    <div className="flex flex-col gap-5">
      {canManage && (
        <form className={cx("bg-white border border-line rounded-card shadow-card p-5 grid gap-3 items-end", compact ? "" : "sm:grid-cols-[1fr_260px_auto]")} onSubmit={(e) => {
          e.preventDefault(); const el = e.currentTarget; const email = String(new FormData(el).get("email") ?? "");
          act(inviteToTeam(orgId, email, role), () => el.reset());
        }}>
          <Field label={staff && !hasOwner ? "Invite the lead contact" : "Invite someone"}><Input name="email" type="email" placeholder="name@example.org" autoComplete="off" /></Field>
          <Field label="As"><Select value={role} onChange={(e) => setRole(e.target.value as ClientRole)} options={roleOpts} /></Field>
          <button disabled={pending} className="h-11 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"><Mail className="size-4" />Send invite</button>
          <p className={cx("text-xs text-faint", !compact && "sm:col-span-3")}>They get an email with a link that signs them straight in. It works for 7 days, with one reminder.</p>
        </form>
      )}
      <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
        <h2 className="px-5 py-4 text-[15px] font-semibold border-b border-line">Team · {members.length}</h2>
        {members.length === 0 && <p className="px-5 py-4 text-sm text-muted">Nobody has joined yet.</p>}
        {members.map((m) => (
          <div key={m.userId} className="flex flex-wrap items-center gap-3 px-5 py-3.5 border-t first:border-t-0 border-line">
            <Avatar name={m.name} size={36} />
            <div className="flex-1 min-w-[160px]"><p className="font-semibold">{m.name}{m.userId === me ? " (you)" : ""}</p><p className="text-[13px] text-muted break-all">{m.email} · joined {date(m.joined)}</p></div>
            {canManage && m.role !== "owner" ? (
              <div className="flex flex-wrap gap-2 items-center">
                <Select aria-label={`Role for ${m.name}`} value={m.role} onChange={(e) => act(changeRole(orgId, m.userId, e.target.value as ClientRole))} options={invitableRoles.map((r) => ({ value: r, label: clientRoleInfo[r].label }))} className="!h-9 !w-auto" disabled={pending} />
                <button disabled={pending} onClick={() => { if (confirm(`Make ${m.name} the Owner?${staff ? " The current Owner becomes a Contributor." : " You'll become a Contributor."}`)) act(makeOwner(orgId, m.userId)); }} className="text-[13px] font-semibold text-navy">Make Owner</button>
                <button disabled={pending} onClick={() => { if (confirm(`Remove ${m.name} from the team? They'll lose access straight away.`)) act(removeMember(orgId, m.userId)); }} className="text-[13px] font-semibold text-bad">Remove</button>
              </div>
            ) : <Chip tone={tone[m.role]}>{clientRoleInfo[m.role].label}</Chip>}
          </div>
        ))}
      </section>
      {invites.length > 0 && (
        <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
          <h2 className="px-5 py-4 text-[15px] font-semibold border-b border-line">Waiting to join · {invites.length}</h2>
          {invites.map((i) => (
            <div key={i.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5 border-t first:border-t-0 border-line">
              <span className="size-9 rounded-full bg-soft flex items-center justify-center"><Mail className="size-4 text-muted" /></span>
              <div className="flex-1 min-w-[160px]"><p className="font-semibold break-all">{i.email}</p><p className="text-[13px] text-muted">Invited as {clientRoleInfo[i.role].label} · link works until {date(i.expiresAt)}{i.reminded ? " · reminder sent" : ""}</p></div>
              {canManage && <div className="flex gap-3"><button disabled={pending} onClick={() => act(resendInvite(i.id))} className="text-[13px] font-semibold text-navy">Send again</button><button disabled={pending} onClick={() => act(revokeInvite(i.id))} className="text-[13px] font-semibold text-muted">Cancel invite</button></div>}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
