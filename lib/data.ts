// Sample data for the prototype. Screens read it through lib/services.ts,
// never directly, so the back end can replace it later.

export type RoleKey =
  | "super_admin" | "case_officer" | "compliance" | "finance"
  | "owner" | "contributor" | "trustee" | "viewer"
  | "partner";

export type Area = "admin" | "portal" | "partner";

export interface Person {
  id: string;
  name: string;
  email: string;
  color: string;
  title: string;
}

export interface RoleDef {
  key: RoleKey;
  label: string;
  area: Area;
  personId: string;
  group: "Staff" | "Client" | "Partner";
}

export const people: Record<string, Person> = {
  harun: { id: "harun", name: "Harun", email: "harun@ascentethical.co.uk", color: "#1E1850", title: "Super Admin" },
  sarah: { id: "sarah", name: "Sarah Ahmed", email: "sarah@ascentethical.co.uk", color: "#6D5BD0", title: "Case Officer" },
  tom: { id: "tom", name: "Tom Reid", email: "tom@ascentethical.co.uk", color: "#2F6FDB", title: "Case Officer" },
  james: { id: "james", name: "James Lee", email: "james@ascentethical.co.uk", color: "#1E7A4F", title: "Compliance Manager" },
  priya: { id: "priya", name: "Priya Shah", email: "priya@ascentethical.co.uk", color: "#0F766E", title: "Finance" },
  amina: { id: "amina", name: "Amina Khan", email: "amina@northsidefoodbank.org", color: "#C2410C", title: "Chair" },
  daniel: { id: "daniel", name: "Daniel Okafor", email: "daniel.okafor@gmail.com", color: "#2F6FDB", title: "Treasurer" },
  grace: { id: "grace", name: "Grace Ali", email: "grace.ali@outlook.com", color: "#1E7A4F", title: "Secretary" },
  peter: { id: "peter", name: "Peter Shaw", email: "p.shaw@btinternet.com", color: "#6D5BD0", title: "Trustee" },
  yusuf: { id: "yusuf", name: "Yusuf Patel", email: "yusuf.patel@gmail.com", color: "#0F766E", title: "Trustee" },
  bilal: { id: "bilal", name: "Bilal Hussain", email: "bilal@northsidefoodbank.org", color: "#0F766E", title: "Volunteer coordinator" },
  ruth: { id: "ruth", name: "Ruth Green", email: "ruth@greenaccounts.co.uk", color: "#9333EA", title: "Accountant" },
  joseph: { id: "joseph", name: "Joseph Kerr", email: "joseph@leedscommunityaccountants.co.uk", color: "#C2410C", title: "Partner" },
  hannah: { id: "hannah", name: "Hannah Price", email: "hannah@kirkstallyouth.org", color: "#0F766E", title: "Chair" },
};

export const roles: RoleDef[] = [
  { key: "super_admin", label: "Super Admin", area: "admin", personId: "harun", group: "Staff" },
  { key: "case_officer", label: "Case Officer", area: "admin", personId: "sarah", group: "Staff" },
  { key: "compliance", label: "Compliance Manager", area: "admin", personId: "james", group: "Staff" },
  { key: "finance", label: "Finance", area: "admin", personId: "priya", group: "Staff" },
  { key: "owner", label: "Client Owner", area: "portal", personId: "amina", group: "Client" },
  { key: "contributor", label: "Contributor", area: "portal", personId: "bilal", group: "Client" },
  { key: "trustee", label: "Trustee", area: "portal", personId: "yusuf", group: "Client" },
  { key: "viewer", label: "Viewer", area: "portal", personId: "ruth", group: "Client" },
  { key: "partner", label: "Partner", area: "partner", personId: "joseph", group: "Partner" },
];

export const STAGES = ["Intake", "Documents", "Trustees", "Drafting", "Compliance", "Submitted", "Registered"] as const;
export type Stage = (typeof STAGES)[number];

export type Tone = "ok" | "warn" | "bad" | "info" | "mute";

export interface Application {
  id: string;
  ref: string;
  org: string;
  initials: string;
  color: string;
  structure: string;
  regulator: string;
  package: "Silver" | "Gold" | "Platinum";
  fee: number;
  paid: number;
  stage: Stage;
  owner: string; // staff person id
  lead: string; // lead contact name
  next: string;
  due: string;
  dueTone: Tone;
  docs: number;
  msgs: number;
  updated: string;
  partner?: string;
}

export const applications: Application[] = [
  { id: "app-0142", ref: "APP-0142", org: "Northside Community Food Bank", initials: "NF", color: "#1E1850", structure: "CIO (Foundation)", regulator: "Charity Commission", package: "Gold", fee: 2000, paid: 600, stage: "Compliance", owner: "sarah", lead: "Amina Khan", next: "Compliance sign-off", due: "Due tomorrow", dueTone: "warn", docs: 11, msgs: 2, updated: "10 min ago", partner: "Leeds Community Accountants" },
  { id: "app-0139", ref: "APP-0139", org: "Highland Hospice Friends", initials: "HH", color: "#2F6FDB", structure: "SCIO", regulator: "OSCR", package: "Platinum", fee: 2400, paid: 1600, stage: "Compliance", owner: "tom", lead: "Morag Fraser", next: "Fix financial projections", due: "Overdue 1 day", dueTone: "bad", docs: 10, msgs: 4, updated: "1 h ago" },
  { id: "app-0147", ref: "APP-0147", org: "Kinship Carers Network", initials: "KC", color: "#6D5BD0", structure: "Charitable company", regulator: "Charity Commission", package: "Gold", fee: 1400, paid: 420, stage: "Drafting", owner: "sarah", lead: "Joan Ellis", next: "Approve AI draft", due: "Due in 2 days", dueTone: "info", docs: 9, msgs: 1, updated: "2 h ago" },
  { id: "app-0151", ref: "APP-0151", org: "Glasgow Refugee Aid", initials: "GR", color: "#B42318", structure: "SCIO", regulator: "OSCR", package: "Gold", fee: 1400, paid: 420, stage: "Documents", owner: "tom", lead: "Samir Haddad", next: "Chase trustee ID", due: "Overdue 2 days", dueTone: "bad", docs: 4, msgs: 1, updated: "Yesterday" },
  { id: "app-0153", ref: "APP-0153", org: "Belfast Men’s Shed", initials: "BM", color: "#1E7A4F", structure: "Association", regulator: "CCNI", package: "Silver", fee: 650, paid: 325, stage: "Trustees", owner: "sarah", lead: "Conor Walsh", next: "4 declarations to sign", due: "Due in 4 days", dueTone: "warn", docs: 5, msgs: 2, updated: "Yesterday" },
  { id: "app-0149", ref: "APP-0149", org: "Riverside Gurdwara", initials: "RG", color: "#C2410C", structure: "CIO (Foundation)", regulator: "Charity Commission", package: "Platinum", fee: 2400, paid: 2400, stage: "Trustees", owner: "tom", lead: "Harjit Singh", next: "Verify last trustee", due: "On track", dueTone: "ok", docs: 7, msgs: 0, updated: "2 days ago" },
  { id: "app-0158", ref: "APP-0158", org: "Al-Noor Education Trust", initials: "AN", color: "#4B3BB0", structure: "Trust", regulator: "Charity Commission", package: "Gold", fee: 1400, paid: 466, stage: "Intake", owner: "sarah", lead: "Imran Ali", next: "Waiting on client answers", due: "Day 5", dueTone: "warn", docs: 0, msgs: 3, updated: "3 days ago" },
  { id: "app-0160", ref: "APP-0160", org: "Hope Street Youth Club", initials: "HS", color: "#0F766E", structure: "CIO (Foundation)", regulator: "Charity Commission", package: "Silver", fee: 650, paid: 325, stage: "Intake", owner: "tom", lead: "Dee Morgan", next: "Book welcome call", due: "Due in 3 days", dueTone: "mute", docs: 2, msgs: 0, updated: "3 days ago" },
  { id: "app-0131", ref: "APP-0131", org: "Hope Kitchen Leeds", initials: "HK", color: "#9333EA", structure: "CIO (Foundation)", regulator: "Charity Commission", package: "Gold", fee: 1400, paid: 1400, stage: "Submitted", owner: "sarah", lead: "Amina Yusuf", next: "With regulator", due: "Day 12 of ~45", dueTone: "mute", docs: 12, msgs: 0, updated: "5 days ago" },
  { id: "app-0118", ref: "APP-0118", org: "St Mark’s Food Pantry", initials: "SM", color: "#1E7A4F", structure: "CIO (Foundation)", regulator: "Charity Commission", package: "Silver", fee: 650, paid: 650, stage: "Registered", owner: "james", lead: "Ann Booth", next: "Offer website and Gift Aid", due: "Upsell", dueTone: "info", docs: 14, msgs: 0, updated: "1 week ago" },
  { id: "app-0163", ref: "APP-0163", org: "Kirkstall Youth Trust", initials: "KY", color: "#0F766E", structure: "CIO (Foundation)", regulator: "Charity Commission", package: "Silver", fee: 2150, paid: 0, stage: "Intake", owner: "sarah", lead: "Hannah Price", next: "Awaiting deposit", due: "Quote sent today", dueTone: "warn", docs: 0, msgs: 0, updated: "Today", partner: "CVS West Yorkshire" },
];

export const stageColor: Record<Stage, string> = {
  Intake: "#8A8FA3", Documents: "#2F6FDB", Trustees: "#C9A227", Drafting: "#6D5BD0", Compliance: "#EE6A4C", Submitted: "#1E7A4F", Registered: "#1E7A4F",
};

export interface Enquiry {
  id: string; name: string; org: string; source: string; when: string; status: string; tone: Tone; color: string;
}
export const enquiries: Enquiry[] = [
  { id: "e1", name: "Hannah Price", org: "Kirkstall Youth Trust", source: "Website · consultation booked", when: "Today 14:00", status: "Consultation today", tone: "info", color: "#0F766E" },
  { id: "e2", name: "Marcus Bell", org: "Seacroft Boxing Club", source: "Partner · CVS West Yorkshire", when: "2 h ago", status: "Call back", tone: "warn", color: "#C2410C" },
  { id: "e3", name: "Fatima Khan", org: "Bright Futures Bradford", source: "Phone call", when: "Yesterday", status: "New", tone: "mute", color: "#6D5BD0" },
  { id: "e4", name: "Rev. John Adeyemi", org: "St Luke’s Night Shelter", source: "Website form", when: "Yesterday", status: "New", tone: "mute", color: "#2F6FDB" },
  { id: "e5", name: "Chloe Turner", org: "Otley Repair Café", source: "Partner · Leeds Faith Network", when: "3 days ago", status: "Quote sent", tone: "ok", color: "#1E7A4F" },
  { id: "e6", name: "Graham Pike", org: "Pudsey Men’s Walking Group", source: "Website form", when: "5 days ago", status: "Not a fit", tone: "bad", color: "#8A8FA3" },
];

export const money = (n: number) => "£" + n.toLocaleString("en-GB");
