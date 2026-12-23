"use server";
import { supabaseServer } from "@/lib/supabase/server";
import { audit } from "@/lib/audit";

/** Logs two-step sign-in. Reads the person from their own session, never from the browser. */
export async function recordTwoStep(enrolled: boolean) {
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (user) await audit(user.id, enrolled ? "two_step_set_up" : "two_step_passed", "auth");
}
