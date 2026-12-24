import { hasSupabase } from "@/lib/supabase/env";
import { getSession } from "@/lib/session";
import { loadApplication } from "@/lib/server/applications";
import { loadQuoteForApp } from "@/lib/server/quotes";
import { loadInvoices } from "@/lib/server/payments";
import { PrototypePayments } from "./prototype-payments";
import { StaffPayments } from "./staff-payments";

export default async function Payments({ params }: { params: Promise<{ id: string }> }) {
  if (!hasSupabase) return <PrototypePayments />;
  const { id } = await params;
  const [session, app, quote, invoices] = await Promise.all([getSession(), loadApplication(id), loadQuoteForApp(id), loadInvoices({ appId: id })]);
  if (!app) return null;
  return <StaffPayments appId={id} feePence={app.feePence} packageName={app.package} partner={app.partner} quote={quote ? { ref: quote.ref, status: quote.status } : null} invoices={invoices} me={session?.userId ?? ""} canRecord={!!session?.staffRole && ["super_admin", "finance"].includes(session.staffRole)} />;
}
