import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { sendMail } from "./mail";
import { clientRoleInfo, type ClientRole } from "@/lib/client-roles";

export const INVITE_DAYS = 7;
export const REMIND_AFTER_DAYS = 4;
const hash = (t: string) => createHash("sha256").update(t).digest("hex");
const newToken = () => randomBytes(32).toString("base64url");

async function site() {
  const h = await headers().catch(() => null);
  const host = h?.get("host");
  return host ? `https://${host}` : process.env.NEXT_PUBLIC_SITE_URL ?? "https://ascent-ethical-staging.vercel.app";
}

const expiry = (d: string) => new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/London" }).format(new Date(d));

async function sendInviteEmail(o: { email: string; token: string; orgName: string; inviter: string; role: ClientRole; expiresAt: string; reminder?: boolean; base?: string }) {
  const r = clientRoleInfo[o.role];
  const link = `${o.base ?? (await site())}/invite/${o.token}`;
  await sendMail([{
    to: o.email,
    subject: o.reminder ? `Reminder: join ${o.orgName} on Ascent Ethical` : `${o.inviter} invited you to join ${o.orgName}`,
    parts: {
      preview: `Join as ${r.label}. No password needed.`,
      heading: o.reminder ? `Your invite to ${o.orgName} is waiting` : `Join ${o.orgName}`,
      paragraphs: [
        `${o.inviter} has invited you to help register ${o.orgName} as a charity, as ${r.article} ${r.label}.`,
        `As ${r.article} ${r.label} you can: ${r.can.join("; ").toLowerCase()}.`,
        `This link signs you straight in. No password needed. It works until ${expiry(o.expiresAt)}.`,
      ],
      button: { label: "Accept the invite", href: link },
      footer: "If you weren't expecting this, you can ignore it. Nobody joins unless they click the link.",
    },
  }]);
}

/** Creates (or refreshes) an invite and emails it. The caller has already checked permission. */
/** With send: false, nothing is emailed and the link is returned, so another email (the quote) can carry it. */
export async function issueInvite(o: { orgId: string; email: string; role: ClientRole; invitedBy: string; send?: boolean }): Promise<string> {
  const db = supabaseAdmin();
  const email = o.email.trim().toLowerCase();
  const [{ data: org }, { data: inviter }, { data: existing }] = await Promise.all([
    db.from("organisations").select("proposed_name").eq("id", o.orgId).maybeSingle(),
    db.from("profiles").select("full_name, email").eq("id", o.invitedBy).maybeSingle(),
    db.from("invites").select("id").eq("org_id", o.orgId).eq("email", email).is("accepted_at", null).is("revoked_at", null).maybeSingle(),
  ]);
  if (!org) throw new Error("Charity not found");
  const token = newToken();
  const expiresAt = new Date(Date.now() + INVITE_DAYS * 86400_000).toISOString();
  const row = { token_hash: hash(token), role: o.role, invited_by: o.invitedBy, expires_at: expiresAt, reminded_at: null };
  const { error } = existing
    ? await db.from("invites").update(row).eq("id", existing.id)
    : await db.from("invites").insert({ ...row, org_id: o.orgId, email });
  if (error) throw new Error(error.message);
  if (o.send !== false) await sendInviteEmail({ email, token, orgName: org.proposed_name, inviter: inviter?.full_name || "Your case manager", role: o.role, expiresAt });
  return `${await site()}/invite/${token}`;
}

export type InviteView = { id: string; orgId: string; orgName: string; email: string; role: ClientRole; inviter: string; expiresAt: string };

/** Finds a usable invite by its link. Anything expired, used, revoked or replaced comes back as null. */
export async function findInvite(token: string): Promise<InviteView | null> {
  if (!/^[A-Za-z0-9_-]{30,60}$/.test(token)) return null;
  const db = supabaseAdmin();
  const { data } = await db.from("invites").select("id, org_id, email, role, expires_at, accepted_at, revoked_at, invited_by, organisations(proposed_name)").eq("token_hash", hash(token)).maybeSingle();
  if (!data || data.accepted_at || data.revoked_at || new Date(data.expires_at).getTime() < Date.now()) return null;
  const { data: inviter } = data.invited_by ? await db.from("profiles").select("full_name").eq("id", data.invited_by).maybeSingle() : { data: null };
  return { id: data.id, orgId: data.org_id, orgName: (data.organisations as unknown as { proposed_name: string } | null)?.proposed_name ?? "your charity", email: data.email, role: data.role as ClientRole, inviter: inviter?.full_name || "Your case manager", expiresAt: data.expires_at };
}

/** Accepts an invite: makes the account if needed, adds them to the team, and returns a one-time sign-in. */
export async function acceptInvite(token: string, name: string): Promise<{ ok: true; signIn: string } | { ok: false; message: string }> {
  const inv = await findInvite(token);
  if (!inv) return { ok: false, message: "This invite has expired or been replaced. Ask for a new one." };
  const db = supabaseAdmin();
  const fullName = name.trim().slice(0, 120);
  let { data: profile } = await db.from("profiles").select("id, full_name").eq("email", inv.email).maybeSingle();
  if (!profile) {
    const { data: made, error } = await db.auth.admin.createUser({ email: inv.email, email_confirm: true, user_metadata: { full_name: fullName || undefined } });
    if (error || !made.user) return { ok: false, message: "We couldn't set up your account. Please try again." };
    profile = { id: made.user.id, full_name: fullName || null };
  }
  if (fullName && (!profile.full_name || profile.full_name === inv.email.split("@")[0])) await db.from("profiles").update({ full_name: fullName }).eq("id", profile.id);
  const { data: member } = await db.from("org_members").select("role").eq("org_id", inv.orgId).eq("user_id", profile.id).maybeSingle();
  if (!member) {
    // Only one Owner per charity. If there already is one, the newcomer joins as a Contributor.
    let role: ClientRole = inv.role;
    if (role === "owner") {
      const { data: owner } = await db.from("org_members").select("user_id").eq("org_id", inv.orgId).eq("role", "owner").maybeSingle();
      if (owner) role = "contributor";
    }
    const { error } = await db.from("org_members").insert({ org_id: inv.orgId, user_id: profile.id, role });
    if (error) return { ok: false, message: "We couldn't add you to the team. Please try again." };
  }
  await db.from("invites").update({ accepted_at: new Date().toISOString() }).eq("id", inv.id);
  const { data: link, error } = await db.auth.admin.generateLink({ type: "magiclink", email: inv.email });
  if (error || !link.properties?.hashed_token) return { ok: false, message: "You've joined. Sign in with your email to continue." };
  const { data: waiting } = await db.from("quotes").select("id").eq("org_id", inv.orgId).in("status", ["sent", "opened"]).limit(1).maybeSingle();
  const next = waiting && inv.role === "owner" ? "/portal/quote" : "/portal";
  return { ok: true, signIn: `/auth/confirm?token_hash=${encodeURIComponent(link.properties.hashed_token)}&type=email&next=${next}` };
}

/** Sends the one reminder each invite gets, with a fresh link. Run once a day. */
export async function sendInviteReminders(base: string) {
  const db = supabaseAdmin();
  const now = Date.now();
  const { data } = await db.from("invites").select("id, org_id, email, role, invited_by, expires_at, organisations(proposed_name)")
    .is("accepted_at", null).is("revoked_at", null).is("reminded_at", null)
    // Reminded once it has 3 days left (day 4 of 7), counted from the latest send.
    .lt("expires_at", new Date(now + (INVITE_DAYS - REMIND_AFTER_DAYS) * 86400_000).toISOString()).gt("expires_at", new Date(now).toISOString());
  let sent = 0;
  for (const i of data ?? []) {
    const token = newToken();
    await db.from("invites").update({ token_hash: hash(token), reminded_at: new Date().toISOString() }).eq("id", i.id);
    const { data: inviter } = i.invited_by ? await db.from("profiles").select("full_name").eq("id", i.invited_by).maybeSingle() : { data: null };
    await sendInviteEmail({ email: i.email, token, orgName: (i.organisations as unknown as { proposed_name: string } | null)?.proposed_name ?? "your charity", inviter: inviter?.full_name || "Your case manager", role: i.role as ClientRole, expiresAt: i.expires_at, reminder: true, base });
    sent++;
  }
  return sent;
}
