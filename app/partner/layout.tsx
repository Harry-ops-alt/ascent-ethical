import { redirect } from "next/navigation";
import { PartnerShell } from "@/components/shells";
import { SessionProvider } from "@/components/session-provider";
import { getSession } from "@/lib/session";
import { hasSupabase } from "@/lib/supabase/env";

export const metadata = { title: "Partner portal" };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (hasSupabase) {
    if (!session) redirect("/sign-in?next=/partner");
    if (!session.partnerIds.length) redirect(session.staffRole ? "/admin" : "/portal");
  }
  return <SessionProvider session={session}><PartnerShell>{children}</PartnerShell></SessionProvider>;
}
