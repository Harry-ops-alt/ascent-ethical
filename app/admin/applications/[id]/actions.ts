"use server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";
import { stageOrder, type AppStage } from "@/lib/stages";
import { supabaseAdmin } from "@/lib/supabase/admin";

type Result = { ok: boolean; message: string };
const workers = ["super_admin", "case_officer", "compliance"];

async function worker() {
  const s = await getSession();
  return s?.twoStep && s.staffRole && workers.includes(s.staffRole) ? s : null;
}
const done = (id: string) => { revalidatePath(`/admin/applications/${id}`); revalidatePath("/admin/applications"); revalidatePath("/admin/pipeline"); };

export async function updateApplication(id: string, change: { stage?: string; nextStep?: string; caseManagerId?: string; priority?: string; deadlineNote?: string }): Promise<Result> {
  const s = await worker();
  if (!s) return { ok: false, message: "Your role can't change applications." };
  const patch: Record<string, unknown> = {};
  if (change.stage !== undefined) {
    if (![...stageOrder, "refused", "withdrawn"].includes(change.stage as AppStage)) return { ok: false, message: "Choose a stage." };
    // Sending to the regulator needs Compliance sign-off first; that check arrives with Sprint 8.
    patch.stage = change.stage;
    if (change.stage === "submitted") patch.submitted_at = new Date().toISOString();
    if (change.stage === "registered") patch.registered_at = new Date().toISOString();
  }
  if (change.nextStep !== undefined) patch.next_step = change.nextStep.trim().slice(0, 200) || null;
  if (change.priority !== undefined) patch.priority = change.priority === "deadline" ? "deadline" : "normal";
  if (change.deadlineNote !== undefined) patch.deadline_note = change.deadlineNote.trim().slice(0, 200) || null;
  if (change.caseManagerId !== undefined) {
    if (!["super_admin", "compliance"].includes(s.staffRole!)) return { ok: false, message: "Only a Super Admin or Compliance can reassign an application." };
    patch.case_manager_id = change.caseManagerId;
  }
  const db = await supabaseServer();
  const { error } = await db.from("applications").update(patch as never).eq("id", id);
  if (error) return { ok: false, message: error.message };
  // Milestone invoices fall due when the application reaches them. Compliance sign-off gets its own step in
  // Sprint 8; until then both milestones fall due on submission. Done with the service key, as only Finance writes invoices.
  const events = change.stage === "submitted" ? ["compliance_signoff", "submission"] : change.stage === "registered" ? ["registration"] : [];
  if (events.length) {
    const due = new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 10);
    await supabaseAdmin().from("invoices").update({ status: "open", due_at: due }).eq("application_id", id).eq("status", "draft").in("due_event", events);
  }
  done(id);
  return { ok: true, message: change.stage ? "Stage updated." : "Saved." };
}

export async function addTask(appId: string, input: { title: string; ownerId: string; due: string }): Promise<Result> {
  const s = await worker();
  if (!s) return { ok: false, message: "Your role can't add tasks." };
  const title = input.title.trim();
  if (title.length < 3) return { ok: false, message: "Say what needs doing." };
  const due = input.due ? new Date(`${input.due}T17:00:00`) : null;
  if (due && Number.isNaN(due.getTime())) return { ok: false, message: "Check the due date." };
  const db = await supabaseServer();
  const { data: app } = await db.from("applications").select("org_id").eq("id", appId).maybeSingle();
  if (!app) return { ok: false, message: "Application not found." };
  const { error } = await db.from("tasks").insert({ application_id: appId, org_id: app.org_id, title: title.slice(0, 200), owner_id: input.ownerId || null, due_at: due?.toISOString() ?? null, source: "manual" });
  if (error) return { ok: false, message: error.message };
  done(appId);
  return { ok: true, message: "Task added." };
}

export async function setTaskDone(appId: string, taskId: string, isDone: boolean): Promise<Result> {
  const s = await worker();
  if (!s) return { ok: false, message: "Your role can't change tasks." };
  const db = await supabaseServer();
  const { error } = await db.from("tasks").update({ done_at: isDone ? new Date().toISOString() : null }).eq("id", taskId).eq("application_id", appId);
  if (error) return { ok: false, message: error.message };
  done(appId);
  return { ok: true, message: isDone ? "Done." : "Reopened." };
}

export async function addNote(appId: string, body: string): Promise<Result> {
  const s = await worker();
  if (!s) return { ok: false, message: "Your role can't add notes." };
  if (!body.trim()) return { ok: false, message: "Write a note first." };
  const db = await supabaseServer();
  const { error } = await db.from("messages").insert({ application_id: appId, author_id: s.userId, body: body.trim().slice(0, 5000), internal: true });
  if (error) return { ok: false, message: error.message };
  done(appId);
  return { ok: true, message: "Note added. Only staff can see it." };
}
