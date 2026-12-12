import { ClientShell } from "@/components/shells";
export const metadata = { title: "Client portal" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <ClientShell>{children}</ClientShell>;
}
