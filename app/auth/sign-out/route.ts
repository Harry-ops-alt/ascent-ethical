import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { audit } from "@/lib/audit";

export async function POST(request: NextRequest) {
  const db = await supabaseServer();
  const { data: { user } } = await db.auth.getUser();
  if (user) await audit(user.id, "sign_out", "auth");
  await db.auth.signOut();
  return NextResponse.redirect(`${request.nextUrl.origin}/sign-in?signed_out=1`, { status: 303 });
}
