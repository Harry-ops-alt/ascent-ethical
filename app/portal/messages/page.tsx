import { hasSupabase } from "@/lib/supabase/env";
import { getSession } from "@/lib/session";
import { getPortal } from "@/lib/server/portal";
import { loadThread } from "@/lib/server/messages";
import { Thread } from "@/components/live/thread";
import { Avatar, PageHead } from "@/components/ui";
import { PrototypeMessages } from "./prototype-messages";

export default async function Messages() {
  if (!hasSupabase) return <PrototypeMessages />;
  const [session, portal] = await Promise.all([getSession(), getPortal()]);
  if (!portal?.app) return <PageHead title="Messages" sub="Your conversation opens once your application is set up." />;
  const messages = await loadThread(portal.app.id);
  const mgr = portal.manager;
  return (
    <>
      <PageHead title="Messages" sub="Talk to the people working on your charity." />
      {mgr && <div className="flex items-center gap-3"><Avatar name={mgr.name} size={36} /><div><p className="font-semibold">{mgr.name}</p><p className="text-[13px] text-muted">Your case manager · usually replies within a working day</p></div></div>}
      <Thread appId={portal.app.id} messages={messages} me={session?.userId ?? ""} side="client" canPost={["owner", "contributor", "trustee"].includes(portal.role)} canNote={false} emptyText={`Say hello to ${mgr?.first ?? "your case manager"}. Ask anything, any time.`} />
    </>
  );
}
