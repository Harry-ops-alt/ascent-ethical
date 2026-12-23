import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";
import { audit } from "@/lib/audit";

/** Where sign-in links and Microsoft or Google sign-in land. Swaps the one-time code for a session. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNext(searchParams.get("next"));
  const code = searchParams.get("code");
  const err = searchParams.get("error_code") ?? searchParams.get("error");
  if (err || !code) {
    const expired = err === "otp_expired" || err === "access_denied";
    return NextResponse.redirect(`${origin}/sign-in?${expired ? "expired=1" : "failed=1"}&next=${encodeURIComponent(next)}`);
  }
  const db = await supabaseServer();
  const { data, error } = await db.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(`${origin}/sign-in?expired=1&next=${encodeURIComponent(next)}`);
  await audit(data.user.id, "sign_in", "auth", { method: data.user.app_metadata?.provider ?? "email" });
  // Staff go on to two-step sign-in; the admin layout enforces it too.
  const { data: staff } = await db.from("staff_members").select("role").eq("user_id", data.user.id).maybeSingle();
  if (staff) return NextResponse.redirect(`${origin}/sign-in/two-step?next=${encodeURIComponent(next.startsWith("/portal") ? "/admin" : next)}`);
  return NextResponse.redirect(`${origin}${next}`);
}
