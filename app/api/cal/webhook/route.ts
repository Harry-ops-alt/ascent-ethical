import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { hasSupabase } from "@/lib/supabase/env";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { saveEnquiry } from "@/lib/server/enquiries";
import { notifyNewEnquiry } from "@/lib/server/notify";
import { readCalBooking } from "@/lib/cal";

/**
 * Cal.com tells us here when someone books, moves or cancels a consultation.
 * Each booking becomes (or updates) an enquiry. Signed with CAL_WEBHOOK_SECRET.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.CAL_WEBHOOK_SECRET;
  if (!hasSupabase || !secret) return NextResponse.json({ error: "Not set up" }, { status: 503 });
  const raw = await request.text();
  const given = request.headers.get("x-cal-signature-256") ?? "";
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  if (given.length !== expected.length || !timingSafeEqual(Buffer.from(given), Buffer.from(expected))) {
    return NextResponse.json({ error: "Bad signature" }, { status: 401 });
  }
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: "Bad body" }, { status: 400 }); }
  const b = readCalBooking(body);
  if (!b) return NextResponse.json({ ok: true, ignored: true });
  const db = supabaseAdmin();

  if (b.event === "cancelled") {
    const { data: lead } = await db.from("leads").select("id, status, notes").eq("booking_ref", b.uid).maybeSingle();
    if (lead) {
      await db.from("leads").update({
        consultation_at: null,
        booking_ref: null,
        status: lead.status === "consultation_booked" ? "contacted" : lead.status,
        notes: [lead.notes, `Consultation cancelled${b.reason ? `: ${b.reason}` : ""}.`].filter(Boolean).join("\n"),
      }).eq("id", lead.id);
    }
    return NextResponse.json({ ok: true });
  }

  if (b.event === "rescheduled" && b.previousUid) {
    const { data: lead } = await db.from("leads").select("id").eq("booking_ref", b.previousUid).maybeSingle();
    if (lead) {
      await db.from("leads").update({ consultation_at: b.start, booking_ref: b.uid, status: "consultation_booked" }).eq("id", lead.id);
      return NextResponse.json({ ok: true });
    }
  }

  // Cal.com can send the same booking twice; the booking reference stops a duplicate.
  const { data: seen } = await db.from("leads").select("id").eq("booking_ref", b.uid).maybeSingle();
  if (seen) return NextResponse.json({ ok: true });

  const saved = await saveEnquiry({
    name: b.name, email: b.email, phone: b.phone, orgName: b.orgName, about: b.about,
    contactPreference: b.phone ? "phone" : "video", code: b.ref ?? undefined,
    source: "booking", consultationAt: b.start, bookingRef: b.uid,
  }, { useCookie: false });
  // Alert the team for every new booking, even when the person had already asked through the form.
  await notifyNewEnquiry(saved.id, request.nextUrl.origin).catch((e) => console.error("enquiry alert failed", e));
  return NextResponse.json({ ok: true });
}
