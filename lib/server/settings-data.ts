import "server-only";
import { supabaseServer } from "@/lib/supabase/server";
import { settingDefaults, settingForms } from "@/lib/settings-schema";

export type LogEntry = { at: string; who: string; changed: string[] };
export type AuditRow = { at: string; who: string; action: string; entity: string; summary: string };

const fieldLabel = (page: string, name: string) => settingForms[page]?.groups.flatMap((g) => g.fields).find((f) => f.name === name)?.label ?? name;

async function names(ids: string[]) {
  const db = await supabaseServer();
  const unique = Array.from(new Set(ids.filter(Boolean)));
  if (!unique.length) return new Map<string, string>();
  const { data } = await db.from("profiles").select("id, full_name, email").in("id", unique);
  return new Map((data ?? []).map((p) => [p.id, p.full_name || p.email]));
}

/** A settings page's saved values and its change log, newest first. */
export async function loadSetting(page: string) {
  const form = settingForms[page];
  if (!form) return null;
  const db = await supabaseServer();
  const [{ data: row }, { data: events }] = await Promise.all([
    db.from("settings").select("value").eq("key", form.key).maybeSingle(),
    db.from("audit_events").select("at, actor_id, before, after").eq("entity", "settings").eq("entity_id", form.key).order("at", { ascending: false }).limit(25),
  ]);
  const who = await names((events ?? []).map((e) => e.actor_id ?? ""));
  const log: LogEntry[] = (events ?? []).map((e) => {
    const b = ((e.before as { value?: Record<string, unknown> } | null)?.value) ?? {};
    const a = ((e.after as { value?: Record<string, unknown> } | null)?.value) ?? {};
    const changed = Object.keys({ ...a, ...b }).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k])).map((k) => fieldLabel(page, k));
    return { at: e.at, who: e.actor_id ? who.get(e.actor_id) ?? "Someone" : "Set up", changed };
  });
  return { value: { ...(settingDefaults[form.key] ?? {}), ...((row?.value as Record<string, unknown>) ?? {}) }, log };
}

const actionWords: Record<string, string> = {
  insert: "added", update: "changed", delete: "removed", sign_in: "signed in", sign_out: "signed out",
  two_step_set_up: "set up two-step sign-in", two_step_passed: "passed two-step sign-in", staff_invited: "invited a team member", invite_accepted: "accepted an invitation",
};
const entityWords: Record<string, string> = {
  settings: "a setting", staff_members: "a team member's access", role_permissions: "a permission", auth: "", organisations: "a charity", applications: "an application",
  rules: "a regulator rule", catalogue_items: "a service", partners: "a partner", payments: "a payment", invoices: "an invoice", documents: "a document",
};

/** The business-wide audit log. Row-level security limits it to Super Admin and Compliance. */
export async function loadAudit(filter: string, limit = 100): Promise<AuditRow[]> {
  const db = await supabaseServer();
  let q = db.from("audit_events").select("at, actor_id, action, entity, entity_id, after").order("at", { ascending: false }).limit(limit);
  if (filter === "settings") q = q.in("entity", ["settings", "role_permissions", "rules", "catalogue_items", "templates"]);
  if (filter === "people") q = q.in("entity", ["staff_members", "auth"]);
  if (filter === "money") q = q.in("entity", ["payments", "invoices", "quotes", "commission_entries", "subscriptions"]);
  if (filter === "identity") q = q.eq("entity", "documents");
  const { data } = await q;
  const who = await names((data ?? []).map((e) => e.actor_id ?? ""));
  return (data ?? []).map((e) => {
    const after = (e.after ?? {}) as Record<string, unknown>;
    const detail = e.entity === "settings" ? ` (${String(e.entity_id ?? "").replace(/_/g, " ")})`
      : e.entity === "role_permissions" ? ` (${String(after.role ?? "").replace("_", " ")}: ${String(after.area ?? "")} ${after.allowed ? "on" : "off"})`
      : e.entity === "staff_members" && after.role ? ` (${String(after.role).replace("_", " ")}${after.active === false ? ", no access" : ""})`
      : "";
    const summary = e.action === "staff_invited"
      ? `invited ${String(after.email ?? "a team member")} as ${String(after.role ?? "").replace("_", " ")}`
      : `${actionWords[e.action] ?? e.action}${entityWords[e.entity] ? " " + entityWords[e.entity] : ""}${detail}`;
    return { at: e.at, who: e.actor_id ? who.get(e.actor_id) ?? "Someone" : "System", action: e.action, entity: e.entity, summary };
  });
}
