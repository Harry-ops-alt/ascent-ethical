"use client";
import { useState, useTransition } from "react";
import { Avatar, Button, Chip, Field, Input, PageHead, Select, cx } from "@/components/ui";
import { Modal, Toggle } from "@/components/choice";
import { toast } from "@/components/toaster";
import { areaLabels, staffRoles, type Area, type StaffRole } from "@/lib/permissions";
import { inviteStaff, setPermission, updateStaff } from "./actions";

export type StaffRow = { userId: string; role: string; jobTitle: string | null; active: boolean; name: string; email: string; colour: string; joined: boolean; twoStep: boolean; isMe: boolean };

const roleNames: Record<StaffRole, string> = { super_admin: "Super Admin", case_officer: "Case Officer", compliance: "Compliance", finance: "Finance" };
const roleHelp: Record<StaffRole, string> = {
  super_admin: "Everything, including pricing, refunds, settings and people",
  case_officer: "Their own applications, enquiries, quotes and messages",
  compliance: "Every application, sign-off, checklists, rules and templates",
  finance: "Quotes, invoices, payments, commission and payouts",
};

export function LiveUsers({ staff, matrix }: { staff: StaffRow[]; matrix: string[] }) {
  const [inviting, setInviting] = useState(false);
  const [editing, setEditing] = useState<StaffRow | null>(null);
  const [pending, start] = useTransition();
  const [allowed, setAllowed] = useState(() => new Set(matrix));
  const [form, setForm] = useState({ name: "", email: "", role: "case_officer", jobTitle: "" });
  const [error, setError] = useState("");

  const run = (fn: () => Promise<{ ok: boolean; message: string }>, after?: () => void) => start(async () => {
    const r = await fn();
    toast(r.message, r.ok ? "ok" : "info");
    if (r.ok) after?.(); else setError(r.message);
  });

  const toggle = (role: StaffRole, area: Area, on: boolean) => {
    const key = `${role}:${area}`;
    setAllowed((s) => { const n = new Set(s); if (on) n.add(key); else n.delete(key); return n; });
    start(async () => {
      const r = await setPermission(role, area, on);
      toast(r.message, r.ok ? "ok" : "info");
      if (!r.ok) setAllowed((s) => { const n = new Set(s); if (on) n.delete(key); else n.add(key); return n; });
    });
  };

  return (
    <>
      <PageHead title="Users and roles" sub="Who can do what. Every sign-in and change is recorded in the audit log." actions={<Button variant="primary" onClick={() => { setError(""); setInviting(true); }}>Invite a team member</Button>} />

      <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
        {staff.map((p) => (
          <div key={p.userId} className={cx("flex flex-wrap sm:flex-nowrap items-center gap-3.5 px-5 py-3.5 border-t first:border-t-0 border-line", !p.active && "opacity-60")}>
            <Avatar name={p.name} color={p.colour} size={38} />
            <div className="flex-1 min-w-[180px]"><p className="font-semibold">{p.name}{p.isMe && <span className="ml-2 text-xs font-medium text-muted">(you)</span>}</p><p className="text-[13px] text-muted break-all">{p.email}</p></div>
            <div className="sm:w-72"><Chip tone={p.role === "super_admin" ? "navy" : "info"}>{roleNames[p.role as StaffRole] ?? p.role}</Chip><p className="text-xs text-faint mt-1">{p.jobTitle || roleHelp[p.role as StaffRole]}</p></div>
            {!p.active ? <Chip tone="mute">No access</Chip> : !p.joined ? <Chip tone="warn" dot>Invited</Chip> : p.twoStep ? <Chip tone="ok" dot>Two-step on</Chip> : <Chip tone="warn" dot>Two-step not set up</Chip>}
            {!p.isMe && <Button size="sm" variant="ghost" onClick={() => { setError(""); setEditing(p); }}>Edit</Button>}
          </div>
        ))}
      </section>

      <div id="roles" className="scroll-mt-20" />
      <section className="bg-white border border-line rounded-card shadow-card overflow-x-auto">
        <div className="px-5 py-4 border-b border-line"><h2 className="text-[15px] font-semibold">What each role can open</h2><p className="text-[13px] text-muted">Changes save straight away. The database enforces them too, so hiding a menu item is never the only protection.</p></div>
        <table className="matrix w-full text-sm min-w-[640px] table-fixed">
          <thead><tr><th className="w-[200px] text-left px-5 py-2.5 text-xs font-semibold uppercase tracking-[.06em] text-faint">Area</th>{staffRoles.map((r) => <th key={r} className="px-3 py-2.5 text-xs font-semibold uppercase tracking-[.06em] text-faint">{roleNames[r]}</th>)}</tr></thead>
          <tbody>
            {(Object.keys(areaLabels) as Area[]).map((a) => (
              <tr key={a} className="border-t border-line">
                <td className="px-5 py-2.5 font-medium">{areaLabels[a]}</td>
                {staffRoles.map((r) => (
                  <td key={r} className="px-3 py-2.5 text-center">
                    {r === "super_admin" ? <span className="text-[13px] text-faint">Always</span>
                      : <span className="inline-flex"><Toggle key={`${r}:${a}:${allowed.has(`${r}:${a}`)}`} initial={allowed.has(`${r}:${a}`)} label={`${roleNames[r]}: ${areaLabels[a]}`} onChange={(on) => toggle(r, a, on)} /></span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="px-5 py-3 border-t border-line text-[13px] text-muted">ID documents are only ever visible to the case manager and compliance, whatever these settings say. Every view is logged.</p>
      </section>

      <Modal open={inviting} onClose={() => setInviting(false)} title="Invite a team member" sub="They get an email to sign in, then set up two-step sign-in."
        footer={<><Button onClick={() => setInviting(false)}>Cancel</Button><Button variant="primary" disabled={pending} onClick={() => run(() => inviteStaff(form), () => { setInviting(false); setForm({ name: "", email: "", role: "case_officer", jobTitle: "" }); })}>{pending ? "Sending…" : "Send invitation"}</Button></>}>
        <Field label="Full name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="off" /></Field>
        <Field label="Work email"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="off" /></Field>
        <Field label="Role" help={roleHelp[form.role as StaffRole]}><Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} options={staffRoles.map((r) => ({ value: r, label: roleNames[r] }))} /></Field>
        <Field label="Job title (optional)" help="Shown to clients, for example Case manager"><Input value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} /></Field>
        {error && <p role="alert" className="text-[13px] font-semibold text-bad">{error}</p>}
      </Modal>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing ? `Edit ${editing.name}` : ""} sub={editing?.email}
        footer={editing && <>
          {editing.active
            ? <Button variant="danger" disabled={pending} onClick={() => run(() => updateStaff(editing.userId, { active: false }), () => setEditing(null))}>Remove access</Button>
            : <Button disabled={pending} onClick={() => run(() => updateStaff(editing.userId, { active: true }), () => setEditing(null))}>Restore access</Button>}
          <Button onClick={() => setEditing(null)}>Close</Button>
        </>}>
        {editing && <>
          <Field label="Role" help={roleHelp[editing.role as StaffRole]}>
            <Select value={editing.role} onChange={(e) => { const role = e.target.value; run(() => updateStaff(editing.userId, { role }), () => setEditing({ ...editing, role })); }} options={staffRoles.map((r) => ({ value: r, label: roleNames[r] }))} />
          </Field>
          <p className="text-[13px] text-muted">Removing access stops them opening the admin straight away. Their name stays on past work and in the audit log.</p>
          {error && <p role="alert" className="text-[13px] font-semibold text-bad">{error}</p>}
        </>}
      </Modal>
    </>
  );
}
