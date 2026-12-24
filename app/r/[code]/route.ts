import { NextResponse, type NextRequest } from "next/server";
import { hasSupabase } from "@/lib/supabase/env";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { REF_COOKIE, REF_DAYS, cleanCode } from "@/lib/referral";
import { safeNext } from "@/lib/safe-next";

/**
 * A partner's referral link. Remembers the partner for 90 days, unless the visitor already
 * arrived through another partner's valid link: the first valid referral wins.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  const { code: raw } = await params;
  const to = safeNext(request.nextUrl.searchParams.get("to"), "/book");
  const res = NextResponse.redirect(new URL(to, request.nextUrl.origin));
  const code = cleanCode(raw);
  if (!hasSupabase || !code) return res;
  const db = supabaseAdmin();
  const current = cleanCode(request.cookies.get(REF_COOKIE)?.value);
  if (current) {
    const { data: still } = await db.from("partners").select("id").eq("active", true).ilike("referral_code", current).maybeSingle();
    if (still) return res;
  }
  const { data: partner } = await db.from("partners").select("id").eq("active", true).ilike("referral_code", code).maybeSingle();
  if (partner) res.cookies.set(REF_COOKIE, code, { maxAge: REF_DAYS * 86400, httpOnly: true, sameSite: "lax", secure: true, path: "/" });
  return res;
}
