import { cookies } from "next/headers";
import { hasSupabase } from "@/lib/supabase/env";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { REF_COOKIE, cleanCode } from "@/lib/referral";
import { PrototypeBook } from "./prototype-book";
import { LiveBook } from "./live-book";

export const metadata = { title: "Book a free consultation" };

export default async function Book() {
  if (!hasSupabase) return <PrototypeBook />;
  const code = cleanCode((await cookies()).get(REF_COOKIE)?.value);
  let referrer: string | null = null;
  if (code) {
    const { data } = await supabaseAdmin().from("partners").select("name").eq("active", true).ilike("referral_code", code).maybeSingle();
    referrer = data?.name ?? null;
  }
  return <LiveBook referrer={referrer} />;
}
