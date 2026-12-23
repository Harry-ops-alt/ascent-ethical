"use client";
import { LogOut } from "lucide-react";
import { useSession } from "./session-provider";

/** Sign-out button, only when signed in for real. A plain form post, so it works without JavaScript too. */
export function SignOut({ className }: { className?: string }) {
  const session = useSession();
  if (!session) return null;
  return (
    <form action="/auth/sign-out" method="post" className={className}>
      <button className="flex items-center gap-2.5 w-full px-2.5 py-[7px] rounded-lg text-sm font-medium text-body hover:bg-soft"><LogOut className="size-[18px]" />Sign out</button>
    </form>
  );
}
