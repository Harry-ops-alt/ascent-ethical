"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { roles, people, type RoleKey } from "./data";
import { useSession } from "@/components/session-provider";

/** Prototype only: which moment of the client journey the portal shows. */
export type ClientStage = "new" | "query" | "submitted";
export const clientStages: { key: ClientStage; label: string; sub: string }[] = [
  { key: "new", label: "Just joined", sub: "Paid the deposit, nothing filled in yet" },
  { key: "query", label: "Commission question", sub: "Submitted, regulator has asked something" },
  { key: "submitted", label: "Waiting for decision", sub: "Submitted, nothing needed from the client" },
];

type Ctx = { role: RoleKey; setRole: (r: RoleKey) => void; stage: ClientStage; setStage: (s: ClientStage) => void };
const RoleCtx = createContext<Ctx>({ role: "case_officer", setRole: () => {}, stage: "query", setStage: () => {} });

const KEY = "ae-prototype-role";
const SKEY = "ae-prototype-stage";

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<RoleKey>("case_officer");
  const [stage, setStageState] = useState<ClientStage>("query");
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY) as RoleKey | null;
      if (saved && roles.some((r) => r.key === saved)) setRoleState(saved);
      const st = localStorage.getItem(SKEY) as ClientStage | null;
      if (st && clientStages.some((c) => c.key === st)) setStageState(st);
    } catch {}
  }, []);
  const setStage = (s: ClientStage) => {
    setStageState(s);
    try { localStorage.setItem(SKEY, s); } catch {}
  };
  const setRole = (r: RoleKey) => {
    setRoleState(r);
    try { localStorage.setItem(KEY, r); } catch {}
  };
  return <RoleCtx.Provider value={{ role, setRole, stage, setStage }}>{children}</RoleCtx.Provider>;
}

export function useRole() {
  const ctx = useContext(RoleCtx);
  const session = useSession();
  const path = usePathname() ?? "";
  if (session) {
    // Signed in for real: the role comes from the database, never from the switcher.
    const membership = session.memberships.at(0);
    const role: RoleKey = path.startsWith("/portal") && membership ? membership.role
      : path.startsWith("/partner") && session.partnerIds.length ? "partner"
      : session.staffRole ?? membership?.role ?? "partner";
    const def = roles.find((r) => r.key === role)!;
    const person = { ...people[def.personId], name: session.name, color: session.colour, email: session.email };
    return { role, setRole: () => {}, stage: ctx.stage, setStage: ctx.setStage, def, person, live: true as const };
  }
  const def = roles.find((r) => r.key === ctx.role)!;
  return { role: ctx.role, setRole: ctx.setRole, stage: ctx.stage, setStage: ctx.setStage, def, person: people[def.personId], live: false as const };
}

/** What each client role may do (CLAUDE.md section 3). */
export const clientCan = {
  pay: (r: RoleKey) => r === "owner",
  approve: (r: RoleKey) => r === "owner",
  invite: (r: RoleKey) => r === "owner",
  edit: (r: RoleKey) => r === "owner" || r === "contributor",
  message: (r: RoleKey) => r !== "viewer",
};
