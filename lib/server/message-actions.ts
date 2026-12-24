"use server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { sendMail } from "./mail";

type Result = { ok: boolean; message: string };

/**
 * Posts a message on an application. Row-level security decides who may post and who may write internal notes.
 * Then emails the other side, unless this author already wrote in the last 5 minutes (one email per burst).
 */
export async function postMessage(appId: string, body: string, internal: boolean): Promise<Result> {
  const s = await getSession();
  if (!s) return { ok: false, message: "Please sign in again." };
  const text = body.trim();
  if (!text) return { ok: false, message: "Write a message first." };
  if (text.length > 5000) return { ok: false, message: "Keep messages under 5,000 characters." };
  const staffSide = !!s.staffRole;
  if (internal && !staffSide) return { ok: false, message: "Only staff can write internal notes." };
  if (staffSide && !s.twoStep) return { ok: false, message: "Finish two-step sign-in first." };
  const db = await supabaseServer();
  const since = new Date(Date.now() - 5 * 60_000).toISOString();
  const { count: recent } = await db.from("messages").select("id", { count: "exact", head: true }).eq("application_id", appId).eq("author_id", s.userId).eq("internal", false).gte("created_at", since);
  const { error } = await db.from("messages").insert({ application_id: appId, author_id: s.userId, body: text, internal });
  if (error) return { ok: false, message: error.message.includes("row-level security") ? "You can't post on this application." : error.message };
  revalidatePath(`/admin/applications/${appId}/messages`);
  revalidatePath("/portal/messages");
  if (!internal && !recent) await notify(appId, s.userId, s.name, staffSide, text).catch((e) => console.error("message email failed", e));
  return { ok: true, message: internal ? "Note added. Only staff can see it." : "Sent." };
}

async function notify(appId: string, authorId: string, authorName: string, fromStaff: boolean, text: string) {
  const admin = supabaseAdmin();
  const { data: app } = await admin.from("applications").select("ref, org_id, case_manager_id, organisations(proposed_name, contact_email, contact_name)").eq("id", appId).maybeSingle();
  if (!app) return;
  const org = app.organisations as unknown as { proposed_name: string; contact_email: string | null; contact_name: string | null } | null;
  const host = (await headers()).get("host");
  const site = `https://${host}`;
  const preview = text.length > 400 ? `${text.slice(0, 400)}…` : text;
  let to: { email: string; first: string; link: string }[] = [];
  let replyTo: string | undefined;
  if (fromStaff) {
    // Clients on the team who can message (not viewers); before anyone has joined, the main contact.
    const { data: members } = await admin.from("org_members").select("role, profiles(email, full_name)").eq("org_id", app.org_id).in("role", ["owner", "contributor"]);
    to = (members ?? []).map((m) => m.profiles as unknown as { email: string; full_name: string | null }).filter((p) => p?.email).map((p) => ({ email: p.email, first: (p.full_name ?? "").split(" ")[0] || "there", link: `${site}/portal/messages` }));
    if (!to.length && org?.contact_email) to = [{ email: org.contact_email, first: (org.contact_name ?? "").split(" ")[0] || "there", link: `${site}/sign-in?next=/portal/messages` }];
    const { data: me } = await admin.from("profiles").select("email").eq("id", authorId).maybeSingle();
    replyTo = me?.email;
  } else if (app.case_manager_id) {
    const { data: cm } = await admin.from("profiles").select("email, full_name").eq("id", app.case_manager_id).maybeSingle();
    if (cm) to = [{ email: cm.email, first: (cm.full_name ?? "").split(" ")[0] || "there", link: `${site}/admin/applications/${appId}/messages` }];
  }
  await sendMail(to.map((r) => ({
    to: r.email,
    replyTo,
    subject: fromStaff ? `${authorName} sent you a message` : `${org?.proposed_name ?? app.ref}: new message from ${authorName}`,
    parts: {
      preview: preview.slice(0, 120),
      heading: fromStaff ? `A message from ${authorName}` : `${authorName} sent a message`,
      paragraphs: [`Hi ${r.first},`, preview],
      button: { label: fromStaff ? "Read and reply" : "Open the conversation", href: r.link },
      footer: fromStaff ? `About ${org?.proposed_name ?? "your application"} (${app.ref}). You can also reply to this email.` : `${app.ref} · You get these because you're the case manager.`,
    },
  })));
}

/** Marks a conversation as read up to now, for this person. */
export async function markRead(appId: string): Promise<void> {
  const s = await getSession();
  if (!s || !/^[0-9a-f-]{36}$/i.test(appId)) return;
  const db = await supabaseServer();
  await db.from("message_reads").upsert({ user_id: s.userId, application_id: appId, last_read_at: new Date().toISOString() });
}
