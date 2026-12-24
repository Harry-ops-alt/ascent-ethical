import { notFound } from "next/navigation";
import { ApplicationService } from "@/lib/services";
import { AppHeader, AppTabGuard } from "@/components/app-header";
import { hasSupabase } from "@/lib/supabase/env";
import { getSession } from "@/lib/session";
import { loadApplication } from "@/lib/server/applications";
import { LiveAppHeader, LiveTabGate } from "./live-header";

export default async function AppLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (hasSupabase) {
    const [app, session] = await Promise.all([loadApplication(id), getSession()]);
    if (!app) notFound();
    return (<><LiveAppHeader app={app} role={session?.staffRole ?? null} /><LiveTabGate id={app.id}>{children}</LiveTabGate></>);
  }
  const app = ApplicationService.get(id);
  if (!app) notFound();
  return (<><AppHeader app={app} /><AppTabGuard id={app.id} assignedTo={app.owner}>{children}</AppTabGuard></>);
}

// Built when opened, never ahead of time: each application needs the signed-in person's access.
export const dynamic = "force-dynamic";
