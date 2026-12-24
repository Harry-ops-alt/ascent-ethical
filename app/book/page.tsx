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
  // Once Cal.com is connected, NEXT_PUBLIC_CAL_LINK holds the booking link, for example "ascent-ethical/consultation".
  const calLink = process.env.NEXT_PUBLIC_CAL_LINK?.replace(/^https?:\/\/cal\.com\//, "").replace(/^\/+|\/+$/g, "") || null;
  return <LiveBook referrer={referrer} refCode={referrer ? code : null} calLink={calLink} />;
}
