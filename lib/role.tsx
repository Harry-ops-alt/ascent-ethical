"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { roles, people, type RoleKey } from "./data";

type Ctx = { role: RoleKey; setRole: (r: RoleKey) => void };
const RoleCtx = createContext<Ctx>({ role: "case_officer", setRole: () => {} });

const KEY = "ae-prototype-role";

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<RoleKey>("case_officer");
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY) as RoleKey | null;
      if (saved && roles.some((r) => r.key === saved)) setRoleState(saved);
    } catch {}
  }, []);
  const setRole = (r: RoleKey) => {
    setRoleState(r);
    try { localStorage.setItem(KEY, r); } catch {}
  };
  return <RoleCtx.Provider value={{ role, setRole }}>{children}</RoleCtx.Provider>;
}

export function useRole() {
  const { role, setRole } = useContext(RoleCtx);
  const def = roles.find((r) => r.key === role)!;
  return { role, setRole, def, person: people[def.personId] };
}

/** What each client role may do (CLAUDE.md section 3). */
export const clientCan = {
  pay: (r: RoleKey) => r === "owner",
  approve: (r: RoleKey) => r === "owner",
  invite: (r: RoleKey) => r === "owner",
  edit: (r: RoleKey) => r === "owner" || r === "contributor",
  message: (r: RoleKey) => r !== "viewer",
};
