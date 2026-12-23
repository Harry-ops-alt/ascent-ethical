import { SectionView, type LiveData } from "./section-view";
import { hasSupabase } from "@/lib/supabase/env";
import { getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";
import { settingForms } from "@/lib/settings-schema";
import { loadAudit, loadRules, loadServices, loadSetting } from "@/lib/server/settings-data";

export const dynamic = "force-dynamic";

export default async function Page({ params, searchParams }: { params: Promise<{ section: string }>; searchParams: Promise<{ filter?: string }> }) {
  const { section } = await params;
  let live: LiveData | undefined;
  const session = hasSupabase ? await getSession() : null;
  if (session?.staffRole) {
    if (settingForms[section]) {
      const data = await loadSetting(section);
      if (data) live = { kind: "form", ...data, canEdit: settingForms[section].editors.includes(session.staffRole) };
    } else if (section === "profile") {
      const db = await supabaseServer();
      const [{ data: p }, { data: st }] = await Promise.all([
        db.from("profiles").select("full_name, phone").eq("id", session.userId).maybeSingle(),
        db.from("staff_members").select("job_title").eq("user_id", session.userId).maybeSingle(),
      ]);
      live = { kind: "profile", value: { full_name: p?.full_name ?? session.name, phone: p?.phone ?? "", job_title: st?.job_title ?? "", email: session.email, isStaff: true } };
    } else if (section === "services") {
      live = { kind: "services", rows: await loadServices(), canEdit: ["super_admin", "finance"].includes(session.staffRole) };
    } else if (section === "rules") {
      live = { kind: "rules", rows: await loadRules(), canEdit: ["super_admin", "compliance"].includes(session.staffRole) };
    } else if (section === "audit") {
      const filter = (await searchParams).filter ?? "all";
      live = { kind: "audit", rows: await loadAudit(filter), filter };
    }
  }
  return <SectionView section={section} live={live} />;
}
