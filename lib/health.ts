import "server-only";
import { hasSupabase } from "./supabase/env";
import { supabaseAdmin } from "./supabase/admin";

export type Health = {
  ok: boolean;
  environment: string;
  branch: string;
  commit: string;
  database: "connected" | "not configured" | "error";
  error?: string;
  counts?: Record<string, number>;
  rulesToCheck?: number;
};

const tables = ["organisations", "applications", "leads", "partners", "catalogue_items", "rules", "role_permissions", "settings", "audit_events"] as const;

export async function getHealth(): Promise<Health> {
  const base = {
    environment: process.env.VERCEL_ENV ?? "local",
    branch: process.env.VERCEL_GIT_COMMIT_REF ?? "local",
    commit: (process.env.VERCEL_GIT_COMMIT_SHA ?? "").slice(0, 7) || "local",
  };
  if (!hasSupabase || !process.env.SUPABASE_SECRET_KEY) return { ...base, ok: true, database: "not configured" };
  try {
    const db = supabaseAdmin();
    const counts: Record<string, number> = {};
    for (const t of tables) {
      const { count, error } = await db.from(t).select("*", { count: "exact", head: true });
      if (error) throw new Error(`${t}: ${error.message}`);
      counts[t] = count ?? 0;
    }
    const { count: rulesToCheck } = await db.from("rules").select("*", { count: "exact", head: true }).eq("needs_check", true);
    return { ...base, ok: true, database: "connected", counts, rulesToCheck: rulesToCheck ?? 0 };
  } catch (e) {
    return { ...base, ok: false, database: "error", error: e instanceof Error ? e.message : "Unknown error" };
  }
}
