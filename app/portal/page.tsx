import { hasSupabase } from "@/lib/supabase/env";
import { getSession } from "@/lib/session";
import { getPortal } from "@/lib/server/portal";
import { loadThread } from "@/lib/server/messages";
import { PrototypeDesk } from "./prototype-desk";
import { LiveDesk } from "./live-desk";
import { loadQuoteForClient } from "@/lib/server/quotes";

export default async function ClientDesk() {
  if (!hasSupabase) return <PrototypeDesk />;
  const [session, portal] = await Promise.all([getSession(), getPortal()]);
  if (!portal) return null;
  const thread = portal.app ? await loadThread(portal.app.id) : [];
  const last = thread.filter((m) => !m.internal).at(-1) ?? null;
  const quote = portal.role === "owner" ? await loadQuoteForClient(portal.orgId) : null;
  return <LiveDesk name={session?.name ?? ""} portal={portal} last={last} quoteWaiting={!!quote && ["sent", "opened"].includes(quote.status)} />;
}
