"use client";
import { useState } from "react";
import { Lock } from "lucide-react";
import { Toggle } from "./choice";
import { cx } from "./ui";
import { areaAccess, areaLabels, applicationScope, appTabAccess, settingsTabAccess, staffRoles, type Area, type StaffRole } from "@/lib/permissions";

const names: Record<StaffRole, string> = { super_admin: "Super Admin", case_officer: "Case Officer", compliance: "Compliance", finance: "Finance" };
const groups: { title: string; areas: Area[] }[] = [
  { title: "You", areas: ["desk", "assist"] },
  { title: "Work", areas: ["pipeline", "enquiries", "applications", "inbox", "compliance"] },
  { title: "Business", areas: ["quotes", "finance", "partners"] },
  { title: "Admin", areas: ["users", "settings", "assist_settings"] },
];

/** Phone version of the permissions table: pick one role, see what it can open. */
export function RoleMatrixMobile() {
  const [role, setRole] = useState<StaffRole>("case_officer");
  const count = areaAccess[role].length;
  const tabs = appTabAccess[role];
  return (
    <section className="md:hidden bg-white border border-line rounded-card shadow-card overflow-hidden">
      <div className="px-4 pt-4 pb-3 flex flex-col gap-3">
        <div><h2 className="text-[15px] font-semibold">What each role can open</h2><p className="text-[13px] text-muted">Pick a role. The menu changes to match.</p></div>
        <div role="tablist" aria-label="Role" className="grid grid-cols-2 gap-1.5 p-1 bg-[#EEF0F4] rounded-[10px]">
          {staffRoles.map((r) => (
            <button key={r} role="tab" aria-selected={r === role} onClick={() => setRole(r)}
              className={cx("h-10 rounded-lg text-[13px] font-semibold", r === role ? "bg-white text-navy shadow-card" : "text-muted")}>{names[r]}</button>
          ))}
        </div>
        <p className="text-[13px] text-muted"><strong className="text-ink">{names[role]}</strong> can open {count} of {Object.keys(areaLabels).length} areas.</p>
      </div>
      {groups.map((g) => (
        <div key={g.title} className="border-t border-line">
          <p className="px-4 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-[.08em] text-faint">{g.title}</p>
          {g.areas.map((a) => {
            const locked = role === "super_admin";
            return (
              <div key={role + a} className="flex items-center justify-between gap-3 px-4 min-h-[48px]">
                <span className={cx("text-sm", areaAccess[role].includes(a) ? "font-medium" : "text-muted")}>{areaLabels[a]}</span>
                {locked ? <Lock className="size-4 text-faint" aria-label="Always on for Super Admin" /> : <Toggle initial={areaAccess[role].includes(a)} label={`${names[role]}: ${areaLabels[a]}`} />}
              </div>
            );
          })}
        </div>
      ))}
      <div className="border-t border-line bg-soft/60 px-4 py-3.5 flex flex-col gap-2 text-sm">
        <div className="flex justify-between gap-3"><span className="text-muted">Applications they see</span><span className="font-semibold text-right first-letter:uppercase">{applicationScope[role]}</span></div>
        <div className="flex justify-between gap-3"><span className="text-muted">Application tabs</span><span className="font-semibold text-right">{tabs.length === 8 ? "All" : tabs.length === 7 && !tabs.includes("Audit log") ? "All except audit log" : tabs.join(", ")}</span></div>
        <div className="flex justify-between gap-3"><span className="text-muted">Settings they can change</span><span className="font-semibold text-right">{settingsTabAccess[role].length === 8 ? "All" : settingsTabAccess[role].length ? settingsTabAccess[role].join(", ") : "None"}</span></div>
      </div>
      <p className="px-4 py-3 border-t border-line text-[13px] text-muted">{role === "super_admin" ? "Super Admin always has everything, so these can't be switched off. " : ""}ID documents are only visible to the case manager and compliance. Every view is logged.</p>
    </section>
  );
}
