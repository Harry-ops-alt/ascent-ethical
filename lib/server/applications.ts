import "server-only";
import { cache } from "react";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { structureNames, type StructureKey } from "@/lib/application-options";
import { stageInfo, slaFor, type AppStage } from "@/lib/stages";

export type AppRow = {
  id: string; ref: string; org: string; orgId: string; colour: string; initials: string;
  structure: string; regulator: string; jurisdiction: string | null; package: string | null; feePence: number | null;
  stage: AppStage; stageLabel: string; stageChangedAt: string; next: string | null; priority: string; deadlineNote: string | null;
  managerId: string | null; manager: string | null; partner: string | null; contact: string | null;
  updatedAt: string; createdAt: string; due: { label: string; tone: "ok" | "warn" | "bad" | "mute"; daysLeft: number | null };
  openTasks: number; overdueTasks: number;
};

const regulatorShort: Record<string, string> = { england_wales: "Charity Commission", scotland: "OSCR", northern_ireland: "CCNI" };
const initials = (n: string) => n.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w) && !["of", "the", "and", "for"].includes(w.toLowerCase())).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";

/** Names of team members, read with the service key: only names leave the server. */
export const staffNames = cache(async () => {
  const { data } = await supabaseAdmin().from("staff_members").select("user_id, role, active, profiles(full_name, email)");
  return new Map((data ?? []).map((s) => {
    const p = s.profiles as unknown as { full_name: string | null; email: string } | null;
    return [s.user_id, { name: p?.full_name || p?.email || "Team member", role: s.role, active: s.active }];
  }));
});

type Raw = {
  id: string; ref: string; stage: AppStage; package: string | null; fixed_fee_pence: number | null; next_step: string | null; priority: string;
  deadline_note: string | null; case_manager_id: string | null; stage_changed_at: string; updated_at: string; created_at: string; org_id: string;
  organisations: { proposed_name: string; colour: string | null; structure: StructureKey | null; jurisdiction: string | null; contact_name: string | null } | null;
  partners: { name: string } | null;
  tasks: { done_at: string | null; due_at: string | null }[] | null;
};

function shape(a: Raw, names: Map<string, { name: string }>, now: number): AppRow {
  const o = a.organisations;
  const s = stageInfo(a.stage);
  const sla = slaFor(a.stage, a.stage_changed_at, now);
  const open = (a.tasks ?? []).filter((t) => !t.done_at);
  return {
    id: a.id, ref: a.ref, org: o?.proposed_name ?? "Unnamed charity", orgId: a.org_id, colour: o?.colour ?? "#1E1850", initials: initials(o?.proposed_name ?? ""),
    structure: o?.structure ? structureNames[o.structure].label : "Structure to confirm", regulator: o?.jurisdiction ? regulatorShort[o.jurisdiction] : "Regulator to confirm",
    jurisdiction: o?.jurisdiction ?? null, package: a.package, feePence: a.fixed_fee_pence, stage: a.stage, stageLabel: s.label, stageChangedAt: a.stage_changed_at,
    next: a.next_step, priority: a.priority, deadlineNote: a.deadline_note, managerId: a.case_manager_id,
    manager: a.case_manager_id ? names.get(a.case_manager_id)?.name ?? null : null, partner: a.partners?.name ?? null, contact: o?.contact_name ?? null,
    updatedAt: a.updated_at, createdAt: a.created_at, due: sla,
    openTasks: open.length, overdueTasks: open.filter((t) => t.due_at && new Date(t.due_at).getTime() < now).length,
  };
}

const select = "id, ref, stage, package, fixed_fee_pence, next_step, priority, deadline_note, case_manager_id, stage_changed_at, updated_at, created_at, org_id, organisations(proposed_name, colour, structure, jurisdiction, contact_name), partners(name), tasks(done_at, due_at)";

/** Applications this person may see. Row-level security decides: case officers get their own. */
export async function loadApplications(): Promise<AppRow[]> {
  const db = await supabaseServer();
  const [{ data }, names] = await Promise.all([db.from("applications").select(select).eq("kind", "registration").order("updated_at", { ascending: false }).limit(500), staffNames()]);
  const now = Date.now();
  return ((data ?? []) as unknown as Raw[]).map((a) => shape(a, names, now));
}

export async function loadApplication(id: string): Promise<AppRow | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const db = await supabaseServer();
  const [{ data }, names] = await Promise.all([db.from("applications").select(select).eq("id", id).maybeSingle(), staffNames()]);
  return data ? shape(data as unknown as Raw, names, Date.now()) : null;
}
