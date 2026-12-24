import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { sendMail, type Mail } from "./mail";
import { sourceLabels } from "@/lib/referral";

const nations: Record<string, string> = { england_wales: "England or Wales", scotland: "Scotland", northern_ireland: "Northern Ireland" };
const when = (d: string) => new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" }).format(new Date(d));

/** Everyone whose role can open Enquiries (set in Users and roles), who is active. */
async function enquiryTeam() {
  const db = supabaseAdmin();
  const { data: perms } = await db.from("role_permissions").select("role").eq("area", "enquiries").eq("allowed", true);
  const roles = (perms ?? []).map((p) => p.role);
  if (!roles.length) return [];
  const { data } = await db.from("staff_members").select("user_id, profiles(email, full_name)").eq("active", true).in("role", roles);
  return (data ?? []).map((s) => s.profiles as unknown as { email: string; full_name: string | null } | null).filter((p): p is { email: string; full_name: string | null } => !!p?.email);
}

/** Emails the team about a new enquiry, and thanks the person who asked (Cal.com confirms bookings itself). */
export async function notifyNewEnquiry(leadId: string, siteUrl: string): Promise<void> {
  const db = supabaseAdmin();
  const { data: l } = await db.from("leads").select("*, partners(name)").eq("id", leadId).maybeSingle();
  if (!l) return;
  const partner = (l.partners as unknown as { name: string } | null)?.name;
  const who = l.org_name ? `${l.org_name} (${l.contact_name})` : l.contact_name;
  const team = await enquiryTeam();
  const mails: Mail[] = team.map((t) => ({
    to: t.email,
    replyTo: l.email ?? undefined,
    subject: l.consultation_at ? `Consultation booked: ${who}` : `New enquiry: ${who}`,
    parts: {
      preview: l.consultation_at ? `${when(l.consultation_at)}. Reply within one working day.` : "Reply within one working day.",
      heading: l.consultation_at ? "A consultation has been booked" : "Someone wants to register a charity",
      paragraphs: [`${t.full_name ? `Hi ${t.full_name.split(" ")[0]}, ` : ""}${l.consultation_at ? "a new consultation is in the calendar." : "a new enquiry has come in. We promise a reply within one working day."}`],
      rows: [
        ["Name", l.contact_name], ["Group", l.org_name ?? ""], ["Email", l.email ?? ""], ["Phone", l.phone ?? ""],
        ["Consultation", l.consultation_at ? `${when(l.consultation_at)}, ${l.contact_preference === "phone" ? "phone call" : "video call"}` : ""],
        ["Based in", l.jurisdiction ? nations[l.jurisdiction] : ""], ["Came from", partner ? `${partner} (partner)` : sourceLabels[l.source] ?? l.source],
        ["What they do", l.about ?? ""],
      ],
      button: { label: "Open in Enquiries", href: `${siteUrl}/admin/enquiries?id=${l.id}` },
      footer: "You get these because your role can see Enquiries. Reply to this email to write to them directly.",
    },
  }));
  if (l.email && !l.consultation_at) {
    const first = l.contact_name.split(" ")[0];
    mails.push({
      to: l.email,
      subject: "We've got your request",
      parts: {
        preview: "We'll email you within one working day with times for your free consultation.",
        heading: `Thanks for getting in touch, ${first}`,
        paragraphs: [
          l.contact_preference === "phone"
            ? "We've got your request. Someone from our team will call you within one working day to arrange your free consultation."
            : "We've got your request for a free consultation. Someone from our team will email you within one working day with some times to talk.",
          "It helps to have to hand: what your group does, roughly what money comes in, and who might be a trustee. Don't worry if you're not sure. That's what the call is for.",
        ],
        button: { label: "Pick a time now", href: `${siteUrl}/book` },
        footer: "You're getting this because you asked for a consultation on our website. If that wasn't you, you can ignore this email.",
      },
    });
  }
  await sendMail(mails);
}
