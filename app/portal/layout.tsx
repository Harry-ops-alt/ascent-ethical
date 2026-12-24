import { redirect } from "next/navigation";
import { ClientShell } from "@/components/shells";
import { SessionProvider } from "@/components/session-provider";
import { getSession } from "@/lib/session";
import { hasSupabase } from "@/lib/supabase/env";
import { getPortal } from "@/lib/server/portal";
import { PortalGate } from "./portal-gate";
import { CountsProvider } from "@/components/counts";
import { loadSummary } from "@/lib/server/inbox";

export const metadata = { title: "Client portal" };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (hasSupabase) {
    if (!session) redirect("/sign-in?next=/portal");
    if (!session.memberships.length) redirect(session.staffRole ? "/admin" : session.partnerIds.length ? "/partner" : "/sign-in?no_account=1");
    const portal = await getPortal();
    const summary = await loadSummary();
    const unread = summary.filter((r) => r.appId === portal?.app?.id).reduce((n, r) => n + r.unread, 0);
    return <SessionProvider session={session}><CountsProvider counts={{ "/portal/messages": unread }}><ClientShell live={{ orgName: portal?.orgName ?? "", manager: portal?.manager?.name ?? null }}><PortalGate>{children}</PortalGate></ClientShell></CountsProvider></SessionProvider>;
  }
  return <SessionProvider session={session}><CountsProvider counts={null}><ClientShell>{children}</ClientShell></CountsProvider></SessionProvider>;
}
