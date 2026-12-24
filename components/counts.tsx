"use client";
import { createContext, useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

/** Live counts for menu badges, keyed by link, for example { "/admin/inbox": 3 }. Null in prototype mode. */
const Counts = createContext<Record<string, number> | null>(null);
export const useCounts = () => useContext(Counts);

/**
 * Provides the counts, and refreshes them when a new message or enquiry arrives. The database only
 * announces rows this person is allowed to see.
 */
export function CountsProvider({ counts, children }: { counts: Record<string, number> | null; children: React.ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    if (!counts) return;
    const db = supabaseBrowser();
    let t: ReturnType<typeof setTimeout> | undefined;
    const soon = () => { clearTimeout(t); t = setTimeout(() => router.refresh(), 400); };
    const ch = db.channel("menu-counts").on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, soon).subscribe();
    return () => { clearTimeout(t); db.removeChannel(ch); };
  }, [counts === null, router]); // eslint-disable-line react-hooks/exhaustive-deps
  return <Counts.Provider value={counts}>{children}</Counts.Provider>;
}

/** The number shown on a menu item: the live count when signed in, else the prototype's sample. */
export function badgeFor(counts: Record<string, number> | null, href: string, sample?: string) {
  if (!counts) return sample;
  const n = counts[href];
  return n ? (n > 99 ? "99+" : String(n)) : undefined;
}
