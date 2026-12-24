import "server-only";
import { cache } from "react";
import { getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";
import { loadApplication, staffNames, type AppRow } from "./applications";
import type { ClientRole } from "@/lib/client-roles";

export type Portal = { orgId: string; orgName: string; role: ClientRole; app: AppRow | null; manager: { name: string; first: string } | null };

/** The charity this client is looking at (their first one), its application and case manager. */
export const getPortal = cache(async (): Promise<Portal | null> => {
  const s = await getSession();
  const m = s?.memberships[0];
  if (!s || !m) return null;
  const db = await supabaseServer();
  const { data: a } = await db.from("applications").select("id").eq("org_id", m.orgId).eq("kind", "registration").order("created_at", { ascending: false }).limit(1).maybeSingle();
  const app = a ? await loadApplication(a.id) : null;
  const names = await staffNames();
  const mgr = app?.managerId ? names.get(app.managerId)?.name ?? null : null;
  return { orgId: m.orgId, orgName: m.orgName, role: m.role as ClientRole, app, manager: mgr ? { name: mgr, first: mgr.split(" ")[0]! } : null };
});
