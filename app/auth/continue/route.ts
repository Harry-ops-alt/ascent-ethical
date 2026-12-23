import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { safeNext } from "@/lib/safe-next";
import { audit } from "@/lib/audit";

/** After a sign-in code is accepted in the browser: log it and send staff on to two-step sign-in. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNext(searchParams.get("next"));
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return NextResponse.redirect(`${origin}/sign-in?failed=1`);
  await audit(user.id, "sign_in", "auth", { method: "email_code" });
  const { data: staff } = await db.from("staff_members").select("role").eq("user_id", user.id).maybeSingle();
  if (staff) return NextResponse.redirect(`${origin}/sign-in/two-step?next=${encodeURIComponent(next.startsWith("/portal") ? "/admin" : next)}`);
  return NextResponse.redirect(`${origin}${next}`);
}
