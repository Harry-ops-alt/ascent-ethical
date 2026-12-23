import { redirect } from "next/navigation";
import { AdminShell } from "@/components/shells";
import { SessionProvider } from "@/components/session-provider";
import { getSession } from "@/lib/session";
import { hasSupabase } from "@/lib/supabase/env";

export const metadata = { title: "Admin" };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (hasSupabase) {
    if (!session) redirect("/sign-in?next=/admin");
    if (!session.staffRole) redirect("/portal");
    // Staff always need two-step sign-in. Row-level security refuses their data without it too.
    if (!session.twoStep) redirect("/sign-in/two-step?next=/admin");
  }
  return <SessionProvider session={session}><AdminShell>{children}</AdminShell></SessionProvider>;
}
