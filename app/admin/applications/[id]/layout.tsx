import { notFound } from "next/navigation";
import { ApplicationService } from "@/lib/services";
import { AppHeader, AppTabGuard } from "@/components/app-header";

export default async function AppLayout({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  const app = ApplicationService.get(id);
  if (!app) notFound();
  return (<><AppHeader app={app} /><AppTabGuard id={app.id} assignedTo={app.owner}>{children}</AppTabGuard></>);
}

export function generateStaticParams() {
  return ApplicationService.list().map((a) => ({ id: a.id }));
}
