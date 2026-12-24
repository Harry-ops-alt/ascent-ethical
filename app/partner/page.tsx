import { headers } from "next/headers";
import { hasSupabase } from "@/lib/supabase/env";
import { getSession } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { PrototypePartner } from "./prototype-partner";
import { LivePartner } from "./live-partner";

export default async function PartnerDesk() {
  if (!hasSupabase) return <PrototypePartner />;
  const session = await getSession();
  const ids = session?.partnerIds ?? [];
  const db = supabaseAdmin();
  // Partners see only each referral's charity name, stage and date: never contact details or notes.
  const [{ data: partners }, { data: leads }] = await Promise.all([
    db.from("partners").select("id, name, referral_code").in("id", ids),
    db.from("leads").select("id, org_name, status, created_at").in("partner_id", ids).order("created_at", { ascending: false }),
  ]);
  const host = (await headers()).get("host") ?? "ascentethical.co.uk";
  return (
    <LivePartner
      name={session?.name ?? ""}
      partners={(partners ?? []).map((p) => ({ name: p.name, code: p.referral_code, link: `https://${host}/r/${p.referral_code}` }))}
      referrals={(leads ?? []).map((l) => ({ id: l.id, org: l.org_name ?? "A charity", status: l.status, at: l.created_at }))}
    />
  );
}
