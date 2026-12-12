import { PartnerShell } from "@/components/shells";
export const metadata = { title: "Partner portal" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <PartnerShell>{children}</PartnerShell>;
}
