import { notFound } from "next/navigation";
import { hasSupabase } from "@/lib/supabase/env";
import { getSession } from "@/lib/session";
import { supabaseServer } from "@/lib/supabase/server";
import { loadApplication } from "@/lib/server/applications";
import { loadQuoteForApp, quoteDefaults } from "@/lib/server/quotes";
import { loadTeam } from "@/lib/server/team";
import { PrototypeSendQuote } from "./prototype-send-quote";
import { QuoteBuilder, type CatalogueOption } from "./quote-builder";

export default async function SendQuote({ params }: { params: Promise<{ id: string }> }) {
  if (!hasSupabase) return <PrototypeSendQuote />;
  const { id } = await params;
  const [app, session, quote, defaults] = await Promise.all([loadApplication(id), getSession(), loadQuoteForApp(id), quoteDefaults()]);
  if (!app) notFound();
  const db = await supabaseServer();
  const [{ data: items }, { data: org }, team] = await Promise.all([
    db.from("catalogue_items").select("id, name, kind, default_price_pence, price_note").in("kind", ["registration", "setup"]).eq("status", "live").order("kind").order("name"),
    db.from("organisations").select("contact_name, contact_email").eq("id", app.orgId).maybeSingle(),
    loadTeam(app.orgId),
  ]);
  const catalogue: CatalogueOption[] = (items ?? []).map((c) => ({ id: c.id, name: c.name, kind: c.kind as "registration" | "setup", pence: c.default_price_pence, note: c.price_note }));
  const owner = team.members.find((m) => m.role === "owner");
  return (
    <QuoteBuilder
      app={{ id: app.id, org: app.org, structure: app.structure, regulator: app.regulator, isCompany: app.structure === "Charitable company", package: app.package }}
      quote={quote}
      catalogue={catalogue}
      defaults={defaults}
      recipient={owner ? `${owner.name} <${owner.email}>` : org?.contact_email ? `${org.contact_name ?? ""} <${org.contact_email}>` : null}
      joined={!!owner}
      role={session?.staffRole ?? null}
    />
  );
}
