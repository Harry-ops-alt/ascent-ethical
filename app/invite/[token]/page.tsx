import Link from "next/link";
import { hasSupabase } from "@/lib/supabase/env";
import { findInvite } from "@/lib/server/invites";
import { BrandLockup } from "@/components/public-header";
import { TickList } from "@/components/ui";
import { clientRoleInfo } from "@/lib/client-roles";
import { PrototypeInvite } from "./prototype-invite";
import { AcceptForm } from "./accept-form";

export const metadata = { title: "Join your charity's team", robots: { index: false } };

export default async function AcceptInvite({ params }: { params: Promise<{ token: string }> }) {
  if (!hasSupabase) return <PrototypeInvite />;
  const { token } = await params;
  const inv = await findInvite(token);
  const r = inv ? clientRoleInfo[inv.role] : null;
  return (
    <main className="min-h-screen bg-page">
      <header className="bg-white border-b border-line"><div className="max-w-[560px] mx-auto px-5 h-16 flex items-center"><BrandLockup small /></div></header>
      <div className="max-w-[560px] mx-auto px-5 py-9 flex flex-col gap-5">
        {inv && r ? (
          <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
            <div className="px-6 py-7 text-center flex flex-col items-center gap-3" style={{ background: "linear-gradient(180deg, #F5F4FB, #FFFFFF)" }}>
              <h1 className="text-[26px] leading-[34px] font-semibold tracking-[-0.02em]">Join {inv.orgName}</h1>
              <p className="text-muted">{inv.inviter} invited you as {r.article} <strong className="text-[#6D5BD0]">{r.label}</strong> to help register the charity.</p>
            </div>
            <div className="px-6 py-5 border-t border-line flex flex-col gap-4">
              <p className="text-sm font-semibold text-muted">As {r.article} {r.label} you can</p>
              <TickList items={r.can} />
              <AcceptForm token={token} email={inv.email} />
            </div>
          </section>
        ) : (
          <section className="bg-white border border-line rounded-card shadow-card p-7 text-center flex flex-col items-center gap-3">
            <h1 className="text-2xl font-semibold">This invite link doesn&apos;t work any more</h1>
            <p className="text-muted">Invites last 7 days, and sending one again replaces the old link. Check your email for a newer invite, or ask the person who invited you to send it again.</p>
            <Link href="/sign-in" className="text-sm font-semibold text-navy">Already joined? Sign in</Link>
          </section>
        )}
      </div>
    </main>
  );
}
