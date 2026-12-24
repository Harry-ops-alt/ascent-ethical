import { redirect } from "next/navigation";
import { ClientShell } from "@/components/shells";
import { SessionProvider } from "@/components/session-provider";
import { getSession } from "@/lib/session";
import { hasSupabase } from "@/lib/supabase/env";
import { getPortal } from "@/lib/server/portal";
import { PortalGate } from "./portal-gate";

export const metadata = { title: "Client portal" };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (hasSupabase) {
    if (!session) redirect("/sign-in?next=/portal");
    if (!session.memberships.length) redirect(session.staffRole ? "/admin" : session.partnerIds.length ? "/partner" : "/sign-in?no_account=1");
    const portal = await getPortal();
    return <SessionProvider session={session}><ClientShell live={{ orgName: portal?.orgName ?? "", manager: portal?.manager?.name ?? null }}><PortalGate>{children}</PortalGate></ClientShell></SessionProvider>;
  }
  return <SessionProvider session={session}><ClientShell>{children}</ClientShell></SessionProvider>;
}
