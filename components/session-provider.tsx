"use client";
import { createContext, useContext, type ReactNode } from "react";
import type { Session } from "@/lib/session-types";

const SessionCtx = createContext<Session | null>(null);

/** Supplies the signed-in person to client components. Absent in prototype mode. */
export function SessionProvider({ session, children }: { session: Session | null; children: ReactNode }) {
  return <SessionCtx.Provider value={session}>{children}</SessionCtx.Provider>;
}

export const useSession = () => useContext(SessionCtx);
