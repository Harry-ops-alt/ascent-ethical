import { redirect } from "next/navigation";
import { AdminShell } from "@/components/shells";
import { SessionProvider } from "@/components/session-provider";
import { CountsProvider } from "@/components/counts";
import { getSession } from "@/lib/session";
import { hasSupabase } from "@/lib/supabase/env";
import { supabaseServer } from "@/lib/supabase/server";
import { loadSummary } from "@/lib/server/inbox";

export const metadata = { title: "Admin" };

export default async function Layout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (hasSupabase) {
    if (!session) redirect("/sign-in?next=/admin");
    if (!session.staffRole) redirect("/portal");
    // Staff always need two-step sign-in. Row-level security refuses their data without it too.
    if (!session.twoStep) redirect("/sign-in/two-step?next=/admin");
    // Menu counts: unread client messages on applications I look after (or nobody does yet), and new enquiries.
    const db = await supabaseServer();
    const [summary, { data: mine }, { count: newEnquiries }] = await Promise.all([
      loadSummary(),
      db.from("applications").select("id").or(`case_manager_id.eq.${session.userId},case_manager_id.is.null`),
      db.from("leads").select("id", { count: "exact", head: true }).eq("status", "new"),
    ]);
    const mineIds = new Set((mine ?? []).map((a) => a.id));
    const inbox = summary.filter((r) => mineIds.has(r.appId)).reduce((n, r) => n + r.unread, 0);
    return <SessionProvider session={session}><CountsProvider counts={{ "/admin/inbox": inbox, "/admin/enquiries": newEnquiries ?? 0 }}><AdminShell>{children}</AdminShell></CountsProvider></SessionProvider>;
  }
  return <SessionProvider session={session}><CountsProvider counts={null}><AdminShell>{children}</AdminShell></CountsProvider></SessionProvider>;
}
