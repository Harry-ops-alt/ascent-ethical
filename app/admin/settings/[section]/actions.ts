"use server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { cleanSetting, settingForms } from "@/lib/settings-schema";

type Result = { ok: boolean; message: string };

/** Saves one settings page. The server checks the role; row-level security checks it again. */
export async function saveSetting(page: string, input: Record<string, unknown>): Promise<Result> {
  const form = settingForms[page];
  if (!form) return { ok: false, message: "This page doesn't save yet." };
  const s = await getSession();
  if (!s?.staffRole || !s.twoStep || !form.editors.includes(s.staffRole)) return { ok: false, message: "Your role can't change this setting." };
  let value: Record<string, unknown>;
  try { value = cleanSetting(form, input); } catch (e) { return { ok: false, message: e instanceof Error ? e.message : "Check the values." }; }
  const db = await supabaseServer();
  const { data: current } = await db.from("settings").select("value").eq("key", form.key).maybeSingle();
  // Keep any stored keys this form doesn't show (for example flags written by the system).
  const merged = { ...((current?.value as Record<string, unknown>) ?? {}), ...value };
  const { error } = await db.from("settings").upsert({ key: form.key, value: merged as never, updated_by: s.userId, updated_at: new Date().toISOString() });
  if (error) return { ok: false, message: error.message.includes("row-level security") ? "Your role can't change this setting." : error.message };
  revalidatePath(`/admin/settings/${page}`);
  return { ok: true, message: "Saved. It's in the change log." };
}

/** Your own name, phone and job title. Nobody else's. */
export async function saveProfile(input: { full_name: string; phone: string; job_title: string }): Promise<Result> {
  const s = await getSession();
  if (!s) return { ok: false, message: "Please sign in again." };
  const name = input.full_name.trim().slice(0, 120);
  if (!name) return { ok: false, message: "Add your name." };
  const db = await supabaseServer();
  const { error } = await db.from("profiles").update({ full_name: name, phone: input.phone.trim().slice(0, 40) || null }).eq("id", s.userId);
  if (error) return { ok: false, message: error.message };
  if (s.staffRole) {
    // Staff can't edit their own staff record (that would let them change their role), so only the job title is written here.
    const { error: e2 } = await supabaseAdmin().from("staff_members").update({ job_title: input.job_title.trim().slice(0, 80) || null }).eq("user_id", s.userId);
    if (e2) return { ok: false, message: e2.message };
  }
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Saved. Your name updates everywhere straight away." };
}
