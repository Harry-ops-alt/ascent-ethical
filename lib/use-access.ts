"use client";
import { useSession } from "@/components/session-provider";
import { useRole } from "./role";
import { asStaff, canOpen, type Area } from "./permissions";

/** Which admin areas the current person can open: from the database when signed in, from the prototype matrix otherwise. */
export function useCanOpen() {
  const session = useSession();
  const { role } = useRole();
  if (session) return (a: Area) => session.areas.includes(a);
  const staff = asStaff(role);
  return (a: Area) => canOpen(staff, a);
}
