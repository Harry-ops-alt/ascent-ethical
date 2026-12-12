import { Avatar, Button, Chip, PageHead } from "@/components/ui";
import { people } from "@/lib/data";

const staff = [["harun", "Super Admin", "Everything, including pricing, refunds and settings", "2FA on"], ["sarah", "Case Officer", "Assigned applications · 11 active", "2FA on"], ["tom", "Case Officer", "Assigned applications · 13 active", "2FA on"], ["james", "Compliance Manager", "Reviews, sign-off, checklists and templates", "2FA on"], ["priya", "Finance", "Invoices, payments, commission and payouts", "2FA pending"]] as const;

export default function Users() {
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
      <p className="text-sm text-muted">Roles and their permissions can be changed by a Super Admin. Staff must use two-factor sign-in.</p>
    </>
  );
}
