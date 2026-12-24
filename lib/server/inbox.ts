import "server-only";
import { cache } from "react";
import { supabaseServer } from "@/lib/supabase/server";

export type ConversationSummary = { appId: string; unread: number; lastAt: string; lastBody: string; lastAuthor: string | null; lastFromStaff: boolean };

/** Every conversation this person can see, with their unread count. Row-level security decides what's included. */
export const loadSummary = cache(async (): Promise<ConversationSummary[]> => {
  const db = await supabaseServer();
  const { data } = await db.rpc("message_summary");
  return (data ?? []).map((r) => ({ appId: r.application_id, unread: r.unread, lastAt: r.last_at, lastBody: r.last_body, lastAuthor: r.last_author, lastFromStaff: r.last_from_staff }));
});

/** Unread count for the menu: staff count their own applications; clients count their charity's. */
export async function unreadCount(appIds?: Set<string>) {
  const rows = await loadSummary();
  return rows.filter((r) => !appIds || appIds.has(r.appId)).reduce((n, r) => n + r.unread, 0);
}
