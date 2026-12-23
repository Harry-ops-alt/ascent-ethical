"use client";
import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.types";
import { supabasePublishableKey, supabaseUrl } from "./env";

/** Browser client. Acts as the signed-in person, so row-level security always applies. */
export function supabaseBrowser() {
  return createBrowserClient<Database>(supabaseUrl, supabasePublishableKey);
}
