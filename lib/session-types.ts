import type { Area, StaffRole } from "./permissions";

export type ClientRoleKey = "owner" | "contributor" | "trustee" | "viewer";

/** Who is signed in, as the app needs to know it. Built on the server from the database. */
export type Session = {
  userId: string;
  email: string;
  name: string;
  colour: string;
  staffRole: StaffRole | null;
  /** Two-step sign-in done for this session (Supabase "aal2"). */
  twoStep: boolean;
  hasTwoStepSetUp: boolean;
  areas: Area[];
  memberships: { orgId: string; orgName: string; role: ClientRoleKey }[];
  partnerIds: string[];
};
