import { hasSupabase } from "@/lib/supabase/env";
import { getSession } from "@/lib/session";
import { loadApplications } from "@/lib/server/applications";
import { loadSummary } from "@/lib/server/inbox";
import { loadThread } from "@/lib/server/messages";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { PrototypeInbox } from "./prototype-inbox";
import { LiveInbox, type Conversation } from "./live-inbox";

export const dynamic = "force-dynamic";

export default async function Inbox({ searchParams }: { searchParams: Promise<{ app?: string; show?: string }> }) {
  if (!hasSupabase) return <PrototypeInbox />;
  const [session, apps, summary, sp] = await Promise.all([getSession(), loadApplications(), loadSummary(), searchParams]);
  const byId = new Map(apps.map((a) => [a.id, a]));
  const authorIds = Array.from(new Set(summary.map((s) => s.lastAuthor).filter(Boolean))) as string[];
  // Names of who wrote last, read with the service key: only names leave the server.
  const { data: people } = authorIds.length ? await supabaseAdmin().from("profiles").select("id, full_name, email").in("id", authorIds) : { data: [] };
  const name = new Map((people ?? []).map((p) => [p.id, p.full_name || p.email.split("@")[0]!]));
  const convos: Conversation[] = summary.filter((s) => byId.has(s.appId)).map((s) => {
    const a = byId.get(s.appId)!;
    return { appId: s.appId, org: a.org, ref: a.ref, colour: a.colour, initials: a.initials, manager: a.manager, mine: a.managerId === session?.userId || !a.managerId, unread: s.unread, lastAt: s.lastAt, lastBody: s.lastBody, lastWho: s.lastAuthor ? name.get(s.lastAuthor) ?? "Someone" : "Ascent Ethical", waiting: !s.lastFromStaff };
  }).sort((x, y) => (y.unread ? 1 : 0) - (x.unread ? 1 : 0) || y.lastAt.localeCompare(x.lastAt));
  const show = (["mine", "waiting", "all"].includes(sp.show ?? "") ? sp.show : "mine") as "mine" | "waiting" | "all";
  const selected = sp.app && byId.has(sp.app) ? sp.app : null;
  const thread = selected ? await loadThread(selected) : [];
  return <LiveInbox convos={convos} show={show} selected={selected} thread={thread} me={session?.userId ?? ""} canPost={!!session?.staffRole && session.staffRole !== "finance"} />;
}
