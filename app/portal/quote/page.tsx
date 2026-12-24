import { hasSupabase } from "@/lib/supabase/env";
import { getPortal } from "@/lib/server/portal";
import { loadAddons, loadQuoteForClient } from "@/lib/server/quotes";
import { PageHead } from "@/components/ui";
import { PrototypeQuote } from "./prototype-quote";
import { ClientQuote } from "./client-quote";

export const dynamic = "force-dynamic";

export default async function Quote() {
  if (!hasSupabase) return <PrototypeQuote />;
  const portal = await getPortal();
  if (!portal) return null;
  if (portal.role !== "owner") return <PageHead title="Your quote" sub="Only the Owner can see and accept the quote. They'll let you know when it's done." />;
  const quote = await loadQuoteForClient(portal.orgId);
  if (!quote) return <PageHead title="Your quote" sub={`${portal.manager?.first ?? "Your case manager"} is preparing your fixed-price quote. You'll get an email when it's ready.`} />;
  const addons = await loadAddons(quote.lines.map((l) => l.catalogueId).filter(Boolean) as string[]);
  return <ClientQuote quote={quote} addons={quote.status === "accepted" ? [] : addons} manager={portal.manager?.name ?? null} />;
}
