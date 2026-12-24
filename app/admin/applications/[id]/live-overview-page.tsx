import { notFound } from "next/navigation";
import { getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { loadApplication, staffNames } from "@/lib/server/applications";
import { LiveOverview, type Activity, type TaskRow } from "./live-overview";
import { loadTeam } from "@/lib/server/team";

export async function LiveOverviewPage({ id }: { id: string }) {
  const [app, session] = await Promise.all([loadApplication(id), getSession()]);
  if (!app) notFound();
  const db = await supabaseServer();
  const [{ data: org }, { data: tasks }, { data: notes }, names, { data: events }, team] = await Promise.all([
    db.from("organisations").select("contact_name, contact_email, contact_phone, contact_role, income_band, purpose").eq("id", app.orgId).maybeSingle(),
    db.from("tasks").select("id, title, owner_id, due_at, done_at, source, created_at").eq("application_id", id).order("done_at", { ascending: true, nullsFirst: true }).order("due_at", { ascending: true, nullsFirst: false }),
    db.from("messages").select("id, author_id, body, created_at").eq("application_id", id).eq("internal", true).order("created_at", { ascending: false }).limit(30),
    staffNames(),
    // Stage changes for the activity feed. This person can already see the application, so reading its own history is safe.
    supabaseAdmin().from("audit_events").select("actor_id, at, before, after").eq("entity", "applications").eq("entity_id", id).order("at", { ascending: false }).limit(50),
    loadTeam(app.orgId),
  ]);
  const who = (uid: string | null) => (uid ? names.get(uid)?.name ?? "A client" : "System");
  const activity: Activity[] = [
    ...(notes ?? []).map((n) => ({ kind: "note" as const, at: n.created_at, who: who(n.author_id), text: n.body })),
    ...(events ?? []).filter((e) => (e.before as { stage?: string } | null)?.stage !== (e.after as { stage?: string } | null)?.stage).map((e) => ({
      kind: (e.before ? "stage" : "created") as "stage" | "created", at: e.at, who: who(e.actor_id), text: String((e.after as { stage?: string } | null)?.stage ?? ""),
    })),
  ].sort((a, b) => b.at.localeCompare(a.at));
  const staffTeam = Array.from(names, ([value, v]) => ({ value, label: v.name, role: v.role, active: v.active })).filter((m) => m.active && m.role !== "finance");
  const rows: TaskRow[] = (tasks ?? []).map((t) => ({ id: t.id, title: t.title, owner: t.owner_id ? names.get(t.owner_id)?.name ?? "Client" : null, ownerId: t.owner_id, due: t.due_at, done: t.done_at, source: t.source }));
  return (
    <LiveOverview
      app={app}
      org={org ?? null}
      tasks={rows}
      activity={activity}
      team={staffTeam.map(({ value, label }) => ({ value, label }))}
      managers={staffTeam.filter((m) => m.role !== "finance").map(({ value, label }) => ({ value, label }))}
      canWork={!!session?.staffRole && ["super_admin", "case_officer", "compliance"].includes(session.staffRole)}
      canReassign={!!session?.staffRole && ["super_admin", "compliance"].includes(session.staffRole)}
      me={session?.userId ?? ""}
      clientTeam={team}
    />
  );
}
