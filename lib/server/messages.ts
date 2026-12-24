import "server-only";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type ThreadMessage = { id: string; body: string; internal: boolean; at: string; authorId: string | null; author: string; fromStaff: boolean };

/** A thread as this person may see it. Row-level security hides internal notes from clients. */
export async function loadThread(appId: string): Promise<ThreadMessage[]> {
  const db = await supabaseServer();
  const { data } = await db.from("messages").select("id, body, internal, created_at, author_id").eq("application_id", appId).order("created_at", { ascending: true }).limit(500);
  const ids = Array.from(new Set((data ?? []).map((m) => m.author_id).filter(Boolean))) as string[];
  // Names and whether each author is staff, read with the service key: only names leave the server.
  const admin = supabaseAdmin();
  const [{ data: people }, { data: staff }] = ids.length
    ? await Promise.all([admin.from("profiles").select("id, full_name, email").in("id", ids), admin.from("staff_members").select("user_id").in("user_id", ids)])
    : [{ data: [] }, { data: [] }];
  const name = new Map((people ?? []).map((p) => [p.id, p.full_name || p.email.split("@")[0]!]));
  const isStaff = new Set((staff ?? []).map((s) => s.user_id));
  return (data ?? []).map((m) => ({ id: m.id, body: m.body, internal: m.internal, at: m.created_at, authorId: m.author_id, author: m.author_id ? name.get(m.author_id) ?? "Someone" : "Ascent Ethical", fromStaff: !m.author_id || isStaff.has(m.author_id) }));
}
