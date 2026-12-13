/** Every settings page, grouped as on the Settings hub. Which roles see each one is data too. */
import type { StaffRole } from "./permissions";
import type { Tone } from "@/components/ui";

export type SettingKey =
  | "golive" | "signin" | "mynotifications" | "profile"
  | "team" | "roles" | "company" | "approvals" | "emails"
  | "packages" | "services" | "offers" | "quotes" | "commission"
  | "checklists" | "rules" | "templates" | "sla" | "assist"
  | "retention" | "integrations" | "audit";

export type SettingItem = {
  key: SettingKey;
  title: string;
  desc: string;
  icon: string;
  status?: { text: string; tone: Tone };
  /** Opens somewhere other than /admin/settings/[key]. */
  href?: string;
  roles: StaffRole[];
};

const ALL: StaffRole[] = ["super_admin", "case_officer", "compliance", "finance"];
const SA: StaffRole[] = ["super_admin"];

export const settingGroups: { title: string; items: SettingItem[] }[] = [
  { title: "Before launch", items: [
    { key: "golive", title: "Go-live checklist", desc: "Everything between now and taking real clients", icon: "check", status: { text: "4 of 20 done", tone: "warn" }, roles: ["super_admin", "compliance"] },
  ] },
  { title: "Your settings", items: [
    { key: "signin", title: "Sign-in and two-step", desc: "How you sign in: an email link or Microsoft or Google, then your authenticator app", icon: "shield", status: { text: "Two-step on", tone: "ok" }, roles: ALL },
    { key: "mynotifications", title: "My notifications", desc: "What you're told about, in the app, by email and by text", icon: "bell", roles: ALL },
    { key: "profile", title: "My profile and cover", desc: "Your name and photo as clients see them, working hours and holiday cover", icon: "user", roles: ALL },
  ] },
  { title: "Business settings", items: [
    { key: "team", title: "Team and security", desc: "People, their roles and who can sign in", icon: "users", href: "/admin/users", status: { text: "1 person needs two-step", tone: "warn" }, roles: SA },
    { key: "roles", title: "Roles and permissions", desc: "What each role can open and do", icon: "eye", href: "/admin/users#roles", roles: SA },
    { key: "company", title: "Company details", desc: "Registered name, company number, ICO and VAT, contact details", icon: "building", status: { text: "Add the ICO registration number", tone: "warn" }, roles: SA },
    { key: "approvals", title: "Approvals and limits", desc: "Second approvals for bank transfers, refunds and partner payouts", icon: "check", status: { text: "Bank transfers need a second Finance approval", tone: "ok" }, roles: SA },
    { key: "emails", title: "Emails and texts", desc: "Every client email, the sender name and the email domain", icon: "mail", status: { text: "11 emails · domain not verified", tone: "warn" }, roles: SA },
  ] },
  { title: "Sales and pricing", items: [
    { key: "packages", title: "Packages and prices", desc: "Silver, Gold and Platinum, what's in each and the instalments", icon: "tag", status: { text: "Placeholder prices", tone: "warn" }, roles: SA },
    { key: "services", title: "Services catalogue", desc: "Everything we sell after registration, and what we don't do", icon: "list", status: { text: "14 live · prices are placeholders", tone: "warn" }, roles: SA },
    { key: "offers", title: "Offers", desc: "The existing-client discount and any time-limited offers", icon: "gift", status: { text: "25% client offer on", tone: "ok" }, roles: SA },
    { key: "quotes", title: "Quotes and payment plans", desc: "Default deposit, milestones, expiry and how clients can pay", icon: "file", status: { text: "Valid 14 days · deposit split to agree", tone: "warn" }, roles: ["super_admin", "finance"] },
    { key: "commission", title: "Partner commission", desc: "Default rate, when it's earned and clawbacks on refunds", icon: "handshake", status: { text: "Registration only · rate to agree", tone: "warn" }, roles: ["super_admin", "finance"] },
  ] },
  { title: "Applications and compliance", items: [
    { key: "checklists", title: "Checklists", desc: "What each application needs, by structure and regulator", icon: "check", status: { text: "6 checklists", tone: "ok" }, roles: ["super_admin", "compliance"] },
    { key: "rules", title: "Regulator rules", desc: "Which regulator and structure each client is routed to", icon: "scale", status: { text: "9 rules to check", tone: "bad" }, roles: ["super_admin", "compliance"] },
    { key: "templates", title: "Document templates", desc: "Constitutions, declarations and the policy library", icon: "file", status: { text: "2 need review", tone: "warn" }, roles: ["super_admin", "compliance"] },
    { key: "sla", title: "Service levels and alerts", desc: "Response times, who new applications go to, and staff alerts", icon: "clock", status: { text: "Response times to agree", tone: "warn" }, roles: SA },
    { key: "assist", title: "Assist (AI)", desc: "What Assist can do on its own, and what always needs a person", icon: "sparkles", href: "/admin/settings/assist", status: { text: "Regulator replies always need a person", tone: "ok" }, roles: SA },
  ] },
  { title: "Data and records", items: [
    { key: "retention", title: "Data and retention", desc: "How long we keep things, and when ID documents are deleted", icon: "archive", status: { text: "ID deleted after 30 days · others to agree", tone: "warn" }, roles: ["super_admin", "compliance"] },
    { key: "integrations", title: "Connected services", desc: "Stripe, GoCardless, Companies House, e-signature, ID checks, calendar", icon: "plug", status: { text: "0 of 6 connected", tone: "warn" }, roles: SA },
    { key: "audit", title: "Audit log", desc: "Every change across the business: who, when and what", icon: "eye", status: { text: "Every change kept", tone: "ok" }, roles: ["super_admin", "compliance"] },
  ] },
];

export const allSettings = settingGroups.flatMap((g) => g.items);
export const settingByKey = (k: string) => allSettings.find((s) => s.key === k);
export const settingHref = (s: SettingItem) => s.href ?? `/admin/settings/${s.key}`;
export const settingsFor = (role: StaffRole) => allSettings.filter((s) => s.roles.includes(role));
