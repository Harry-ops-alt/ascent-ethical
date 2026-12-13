"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { roles, people, type RoleKey } from "./data";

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
  const { role, setRole, stage, setStage } = useContext(RoleCtx);
  const def = roles.find((r) => r.key === role)!;
  return { role, setRole, stage, setStage, def, person: people[def.personId] };
}

/** What each client role may do (CLAUDE.md section 3). */
export const clientCan = {
  pay: (r: RoleKey) => r === "owner",
  approve: (r: RoleKey) => r === "owner",
  invite: (r: RoleKey) => r === "owner",
  edit: (r: RoleKey) => r === "owner" || r === "contributor",
  message: (r: RoleKey) => r !== "viewer",
};
