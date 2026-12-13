/**
 * Role permissions (CLAUDE.md §3). Data, not code: the Super Admin edits this
 * matrix in Users and roles. In the real app it lives in Supabase and is enforced
 * by Row-Level Security on the server; hiding menu items is only the visible half.
 */
import type { RoleKey } from "./data";

export type StaffRole = "super_admin" | "case_officer" | "compliance" | "finance";
export const staffRoles: StaffRole[] = ["super_admin", "case_officer", "compliance", "finance"];

export type Area =
  | "desk" | "assist" | "pipeline" | "enquiries" | "applications" | "inbox" | "compliance"
  | "quotes" | "finance" | "partners" | "users" | "settings" | "assist_settings";

export const areaLabels: Record<Area, string> = {
  desk: "My desk", assist: "Assist", pipeline: "Pipeline", enquiries: "Enquiries", applications: "Applications",
  inbox: "Inbox", compliance: "Compliance queue", quotes: "Quotes", finance: "Finance", partners: "Partners",
  users: "Users and roles", settings: "Settings", assist_settings: "Assist settings",
};

/** Which areas each staff role can open. */
export const areaAccess: Record<StaffRole, Area[]> = {
  super_admin: ["desk", "assist", "pipeline", "enquiries", "applications", "inbox", "compliance", "quotes", "finance", "partners", "users", "settings", "assist_settings"],
  case_officer: ["desk", "assist", "pipeline", "enquiries", "applications", "inbox", "quotes"],
  compliance: ["desk", "assist", "pipeline", "applications", "inbox", "compliance", "settings"],
  finance: ["desk", "assist", "applications", "quotes", "finance", "partners"],
};

/** How much of the applications list each role sees. */
export const applicationScope: Record<StaffRole, "all" | "assigned" | "status only"> = {
  super_admin: "all", case_officer: "assigned", compliance: "all", finance: "status only",
};

export type AppTab = "Overview" | "Intake answers" | "Documents" | "Trustees" | "Payments" | "Messages" | "Regulator" | "Audit log";
export const appTabAccess: Record<StaffRole, AppTab[]> = {
  super_admin: ["Overview", "Intake answers", "Documents", "Trustees", "Payments", "Messages", "Regulator", "Audit log"],
  case_officer: ["Overview", "Intake answers", "Documents", "Trustees", "Payments", "Messages", "Regulator"],
  compliance: ["Overview", "Intake answers", "Documents", "Trustees", "Payments", "Messages", "Regulator", "Audit log"],
  finance: ["Overview", "Payments"],
};

/** Settings tabs each role can change. */
export const settingsTabAccess: Record<StaffRole, string[]> = {
  super_admin: ["Packages and prices", "Services", "Offers", "Checklists", "Regulator rules", "Document templates", "Email templates", "Team and notifications"],
  compliance: ["Checklists", "Regulator rules", "Document templates"],
  case_officer: [],
  finance: [],
};

/** Actions on an application. */
export const actionAccess = {
  messageClient: ["super_admin", "case_officer", "compliance"] as StaffRole[],
  submit: ["super_admin", "case_officer"] as StaffRole[],
  signOff: ["super_admin", "compliance"] as StaffRole[],
};

/** In the prototype a client or partner role viewing /admin is shown as the Super Admin. */
export function asStaff(role: RoleKey): StaffRole {
  return (staffRoles as string[]).includes(role) ? (role as StaffRole) : "super_admin";
}

const areaByPath: [string, Area][] = [
  ["/admin/settings/assist", "assist_settings"],
  ["/admin/assist", "assist"], ["/admin/pipeline", "pipeline"], ["/admin/enquiries", "enquiries"],
  ["/admin/applications", "applications"], ["/admin/inbox", "inbox"], ["/admin/compliance", "compliance"],
  ["/admin/quotes", "quotes"], ["/admin/finance", "finance"], ["/admin/partners", "partners"],
  ["/admin/users", "users"], ["/admin/settings", "settings"],
];
export function areaForPath(path: string): Area {
  return areaByPath.find(([p]) => path === p || path.startsWith(p + "/"))?.[1] ?? "desk";
}
export const canOpen = (role: StaffRole, area: Area) => areaAccess[role].includes(area);
