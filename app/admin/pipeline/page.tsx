import { hasSupabase } from "@/lib/supabase/env";
import { getSession } from "@/lib/session";
import { loadApplications } from "@/lib/server/applications";
import { PrototypePipeline } from "./prototype-pipeline";
import { LivePipeline } from "./live-pipeline";

export default async function Pipeline() {
  if (!hasSupabase) return <PrototypePipeline />;
  const [session, rows] = await Promise.all([getSession(), loadApplications()]);
  return <LivePipeline rows={rows} canMove={!!session?.staffRole && ["super_admin", "case_officer", "compliance"].includes(session.staffRole)} />;
}
