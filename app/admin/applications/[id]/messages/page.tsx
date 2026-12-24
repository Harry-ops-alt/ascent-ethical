import { hasSupabase } from "@/lib/supabase/env";
import { getSession } from "@/lib/session";
import { loadThread } from "@/lib/server/messages";
import { Thread } from "@/components/live/thread";
import { PrototypeMessages } from "./prototype-messages";

export default async function Messages({ params }: { params: Promise<{ id: string }> }) {
  if (!hasSupabase) return <PrototypeMessages />;
  const { id } = await params;
  const [session, messages] = await Promise.all([getSession(), loadThread(id)]);
  const canPost = !!session?.staffRole && session.staffRole !== "finance";
  return <Thread appId={id} messages={messages} me={session?.userId ?? ""} side="staff" canPost={canPost} canNote={canPost} emptyText="Say hello. The client gets an email with your message, and sees it in their portal once they join." />;
}
