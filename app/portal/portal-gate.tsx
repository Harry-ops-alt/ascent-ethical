"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Construction } from "lucide-react";

/** Portal pages that are real so far. The rest say when they arrive, rather than showing sample data. */
const live = ["/portal", "/portal/application", "/portal/messages", "/portal/team", "/portal/quote", "/portal/payments"];
const comingIn: [string, string, number][] = [
  ["/portal/application/", "This part of your application", 5], ["/portal/documents", "Documents", 5], ["/portal/payments", "Payments", 4], ["/portal/quote", "Your quote", 4],
  ["/portal/payment-received", "Payments", 4], ["/portal/services", "Services", 10], ["/portal/registered", "Registration", 8], ["/portal/assist", "Ask Assist", 6], ["/portal/account", "Your account", 4],
];

export function PortalGate({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  if (live.includes(path)) return <>{children}</>;
  const c = comingIn.find(([p]) => path.startsWith(p));
  return (
    <section className="bg-white border border-line rounded-card shadow-card p-8 text-center flex flex-col items-center gap-2 max-w-[520px] mx-auto mt-6">
      <span className="size-12 rounded-full bg-tint flex items-center justify-center"><Construction className="size-6 text-navy" /></span>
      <h1 className="text-lg font-semibold">{c ? `${c[1]} is coming soon` : "Coming soon"}</h1>
      <p className="text-sm text-muted">{c ? `We're building this in Sprint ${c[2]}. ` : ""}For anything you need now, message your case manager.</p>
      <Link href="/portal/messages" className="mt-2 h-10 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold inline-flex items-center">Message your case manager</Link>
    </section>
  );
}
