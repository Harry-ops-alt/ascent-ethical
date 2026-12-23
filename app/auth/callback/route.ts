import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";
import { audit } from "@/lib/audit";
import { supabaseAdmin } from "@/lib/supabase/admin";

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
  const user = data.user;
  const provider = (user.app_metadata?.provider as string | undefined) ?? "email";
  // Microsoft and Google can create an account for anyone. Only people we've invited may stay signed in.
  if (provider !== "email") {
    const admin = supabaseAdmin();
    const [staff, member, partner] = await Promise.all([
      admin.from("staff_members").select("user_id").eq("user_id", user.id).maybeSingle(),
      admin.from("org_members").select("user_id").eq("user_id", user.id).limit(1).maybeSingle(),
      admin.from("partner_members").select("user_id").eq("user_id", user.id).limit(1).maybeSingle(),
    ]);
    if (!staff.data && !member.data && !partner.data) {
      await db.auth.signOut();
      const brandNew = Date.now() - new Date(user.created_at).getTime() < 10 * 60 * 1000;
      const onlySso = (user.identities ?? []).every((i) => i.provider !== "email");
      if (brandNew && onlySso) await admin.auth.admin.deleteUser(user.id).catch(() => undefined);
      return NextResponse.redirect(`${origin}/sign-in?not_invited=1`);
    }
  }
  await audit(user.id, "sign_in", "auth", { method: provider });
  // Staff go on to two-step sign-in; the admin layout enforces it too.
  const { data: staff } = await db.from("staff_members").select("role").eq("user_id", user.id).maybeSingle();
  if (staff) return NextResponse.redirect(`${origin}/sign-in/two-step?next=${encodeURIComponent(next.startsWith("/portal") ? "/admin" : next)}`);
  return NextResponse.redirect(`${origin}${next}`);
}
