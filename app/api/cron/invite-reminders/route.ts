import { NextResponse, type NextRequest } from "next/server";
import { hasSupabase } from "@/lib/supabase/env";
import { sendInviteReminders } from "@/lib/server/invites";

/** Once a day: one reminder for each invite with 3 days left. Vercel calls this with CRON_SECRET. */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!hasSupabase || !secret) return NextResponse.json({ error: "Not set up" }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Not allowed" }, { status: 401 });
  const sent = await sendInviteReminders(request.nextUrl.origin);
  return NextResponse.json({ ok: true, sent });
}
