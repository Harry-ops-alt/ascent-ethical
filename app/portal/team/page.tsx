import { hasSupabase } from "@/lib/supabase/env";
import { getSession } from "@/lib/session";
import { getPortal } from "@/lib/server/portal";
import { loadTeam } from "@/lib/server/team";
import { TeamManager } from "@/components/live/team-manager";
import { PageHead } from "@/components/ui";
import { canInvite } from "@/lib/client-roles";
import { PrototypeTeam } from "./prototype-team";

export default async function Team() {
  if (!hasSupabase) return <PrototypeTeam />;
  const [session, portal] = await Promise.all([getSession(), getPortal()]);
  if (!portal) return null;
  const team = await loadTeam(portal.orgId);
  const manage = canInvite(portal.role);
  return (
    <>
      <PageHead title="Team" sub={manage ? "Invite your trustees and anyone helping. Each person gets their own sign-in." : "Everyone working on your charity's registration."} />
      <TeamManager orgId={portal.orgId} members={team.members} invites={manage ? team.invites : []} me={session?.userId ?? ""} canManage={manage} staff={false} />
    </>
  );
}
