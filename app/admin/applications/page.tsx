import { hasSupabase } from "@/lib/supabase/env";
import { getSession } from "@/lib/session";
import { loadApplications } from "@/lib/server/applications";
import { PrototypeList } from "./prototype-list";
import { LiveList } from "./live-list";

export default async function Applications() {
  if (!hasSupabase) return <PrototypeList />;
  const [session, rows] = await Promise.all([getSession(), loadApplications()]);
  return <LiveList rows={rows} role={session?.staffRole ?? null} />;
}
