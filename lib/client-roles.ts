/** Client team roles (CLAUDE.md §3). Pure, shared by the portal, invites and tests. */
export type ClientRole = "owner" | "contributor" | "trustee" | "viewer";

export const clientRoleInfo: Record<ClientRole, { label: string; article: string; who: string; can: string[] }> = {
  owner: { label: "Owner", article: "the", who: "Lead contact, usually the chair", can: ["Approve and pay", "See receipts", "Invite and remove people", "Answer questions, upload documents and message the case manager"] },
  contributor: { label: "Contributor", article: "a", who: "Project lead or volunteer coordinator", can: ["Answer questions", "Upload documents", "Message the case manager"] },
  trustee: { label: "Trustee", article: "a", who: "Every board member", can: ["Complete your trustee checklist", "Follow progress", "Message the case manager"] },
  viewer: { label: "Viewer", article: "a", who: "Accountant, funder or adviser", can: ["See progress and documents"] },
};

/** Who may invite people. Only the Owner, for now (decision for the partners, due before Sprint 3). */
export const canInvite = (r: ClientRole | null | undefined) => r === "owner";
export const invitableRoles: ClientRole[] = ["contributor", "trustee", "viewer"];
