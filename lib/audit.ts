import "server-only";
import { supabaseAdmin } from "./supabase/admin";

/** Records an event that no database trigger sees (sign-ins, two-step set-up). Never throws. */
export async function audit(actorId: string | null, action: string, entity: string, after?: Record<string, unknown>) {
  try {
    await supabaseAdmin().from("audit_events").insert({ actor_id: actorId, action, entity, entity_id: actorId, after: (after ?? null) as never });
  } catch { /* the audit log must never block sign-in */ }
}
