import type { Metadata, Viewport } from "next";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "./globals.css";
import { RoleProvider } from "@/lib/role";
import { RoleSwitcher } from "@/components/role-switcher";
import { Toaster } from "@/components/toaster";
import { hasSupabase } from "@/lib/supabase/env";
import { StackTables } from "@/components/stack-tables";


export const metadata: Metadata = {
  title: { default: "Ascent Ethical · Charity registration across the UK", template: "%s · Ascent Ethical" },
  description: "Your own case manager, one fixed price, and every regulator question handled. We don't stop until your charity is registered.",
  // Staging and preview sites never appear in search results.
  robots: process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production" ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = { themeColor: "#1E1850" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className="h-full antialiased">
      <body className="min-h-full">
        <RoleProvider>
          {children}
          {!hasSupabase && <RoleSwitcher />}
          <Toaster />
          <StackTables />
        </RoleProvider>
      </body>
    </html>
  );
}
