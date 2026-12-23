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

const pence = (pounds: string) => {
  const t = pounds.trim().replace(/[£,\s]/g, "");
  if (!t) return null;
  const n = Number(t);
  if (Number.isNaN(n) || n < 0 || n > 100000) throw new Error("Enter a price in pounds, for example 221 or 221.50.");
  return Math.round(n * 100);
};

/** Add or change a service in the catalogue. Super Admin and Finance only. */
export async function saveService(id: string | null, input: { name?: string; kind?: string; price: string; price_note: string; status: string }): Promise<Result> {
  const s = await getSession();
  if (!s?.twoStep || !(s.staffRole === "super_admin" || s.staffRole === "finance")) return { ok: false, message: "Your role can't change the catalogue." };
  if (!["live", "coming_soon", "not_offered"].includes(input.status)) return { ok: false, message: "Choose a status." };
  let price: number | null;
  try { price = pence(input.price); } catch (e) { return { ok: false, message: (e as Error).message }; }
  const db = await supabaseServer();
  const row = { default_price_pence: price, price_note: input.price_note.trim().slice(0, 200) || null, status: input.status };
  if (id) {
    const { error } = await db.from("catalogue_items").update(row).eq("id", id);
    if (error) return { ok: false, message: error.message };
  } else {
    const name = (input.name ?? "").trim().slice(0, 120);
    if (!name) return { ok: false, message: "Give the service a name." };
    if (!["registration", "setup", "ongoing"].includes(input.kind ?? "")) return { ok: false, message: "Choose what kind of service it is." };
    const { error } = await db.from("catalogue_items").insert({ ...row, name, kind: input.kind!, commissionable: input.kind === "registration" });
    if (error) return { ok: false, message: error.message.includes("duplicate") ? "There's already a service with that name." : error.message };
  }
  revalidatePath("/admin/settings/services");
  return { ok: true, message: id ? "Saved." : "Service added." };
}

/** Compliance confirms (or un-confirms) a regulator rule against official guidance, or rewords it. */
export async function updateRule(id: string, change: { checked?: boolean; text?: string }): Promise<Result> {
  const s = await getSession();
  if (!s?.twoStep || !(s.staffRole === "super_admin" || s.staffRole === "compliance")) return { ok: false, message: "Only Compliance can change regulator rules." };
  const db = await supabaseServer();
  const patch: { value?: never; needs_check?: boolean; last_checked_at?: string | null; checked_by?: string | null } = {};
  if (change.text !== undefined) {
    const { data: r } = await db.from("rules").select("value").eq("id", id).maybeSingle();
    const t = change.text.trim().slice(0, 1000);
    if (!t) return { ok: false, message: "The rule can't be empty." };
    patch.value = { ...((r?.value as Record<string, unknown>) ?? {}), text: t } as never;
    // Reworded rules go back to "to check" until someone confirms them against the guidance.
    patch.needs_check = true; patch.last_checked_at = null; patch.checked_by = null;
  }
  if (change.checked !== undefined) {
    patch.needs_check = !change.checked;
    patch.last_checked_at = change.checked ? new Date().toISOString() : null;
    patch.checked_by = change.checked ? s.userId : null;
  }
  const { error } = await db.from("rules").update(patch).eq("id", id);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/admin/settings/rules");
  return { ok: true, message: change.text !== undefined ? "Saved. It's marked to check again." : change.checked ? "Marked as checked against official guidance." : "Marked to check again." };
}
