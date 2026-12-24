"use server";
import { acceptInvite } from "@/lib/server/invites";

export async function acceptInviteAction(token: string, name: string) {
  return acceptInvite(token, name);
}
