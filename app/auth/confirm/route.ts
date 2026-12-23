import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";
import { audit } from "@/lib/audit";

/**
 * Where sign-in and invitation emails link to. Unlike /auth/callback, this works even when the link
 * is opened on a different device from the one that asked for it (for example, asked on a laptop, opened on a phone).
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = (searchParams.get("type") ?? "email") as EmailOtpType;
  const next = safeNext(searchParams.get("next"));
  if (!tokenHash) return NextResponse.redirect(`${origin}/sign-in?failed=1`);
  const db = await supabaseServer();
  const { data, error } = await db.auth.verifyOtp({ token_hash: tokenHash, type });
  if (error || !data.user) return NextResponse.redirect(`${origin}/sign-in?expired=1`);
  await audit(data.user.id, type === "invite" ? "invite_accepted" : "sign_in", "auth", { method: "email_link" });
  const { data: staff } = await db.from("staff_members").select("role").eq("user_id", data.user.id).maybeSingle();
  if (staff) return NextResponse.redirect(`${origin}/sign-in/two-step?next=${encodeURIComponent(next.startsWith("/portal") ? "/admin" : next)}`);
  return NextResponse.redirect(`${origin}${next}`);
}
