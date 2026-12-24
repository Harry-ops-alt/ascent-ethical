"use client";
import { useState } from "react";
import { Users } from "lucide-react";
import { Avatar, Chip, EmptyState, type Tone } from "@/components/ui";

const stages: Record<string, [string, Tone]> = {
  new: ["Enquiry received", "info"], contacted: ["Enquiry received", "info"], consultation_booked: ["Consultation booked", "navy"],
  quoted: ["Application started", "warn"], won: ["Became a client", "ok"], lost: ["Not going ahead", "mute"],
};
const colours = ["#1E1850", "#2F6FDB", "#6D5BD0", "#0F766E", "#C2410C", "#1E7A4F"];
const fmt = (d: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(d));

function CopyLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex-[1_1_260px] min-w-0 flex items-center gap-2 rounded-[10px] bg-white/10 border border-white/20 p-1.5 pl-3.5">
      <code className="flex-1 truncate font-mono text-sm">{link.replace(/^https:\/\//, "")}</code>
      <button onClick={() => { try { navigator.clipboard.writeText(link); setCopied(true); } catch {} }} className="h-[34px] px-3.5 rounded-lg bg-white text-navy text-sm font-semibold">{copied ? "Copied" : "Copy link"}</button>
    </div>
  );
}

export function LivePartner({ name, partners, referrals }: { name: string; partners: { name: string; code: string; link: string }[]; referrals: { id: string; org: string; status: string; at: string }[] }) {
  const clients = referrals.filter((r) => r.status === "won").length;
  return (
    <>
      <div>
        <p className="text-[13px] text-faint">{new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}</p>
        <h1 className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em]">Welcome back{name ? `, ${name.split(" ")[0]}` : ""}</h1>
        <p className="text-[15px] text-muted">{referrals.length ? `${referrals.length} ${referrals.length === 1 ? "charity" : "charities"} referred. ${clients} became ${clients === 1 ? "a client" : "clients"}.` : "Share your link to refer your first charity."}</p>
      </div>
      {partners.map((p) => (
        <section key={p.code} className="rounded-card bg-navy text-white p-5 flex flex-wrap items-center gap-5">
          <div className="flex-[1_1_260px]"><p className="font-semibold">Your referral link{partners.length > 1 ? ` for ${p.name}` : ""}</p><p className="text-sm text-[#CFCDE4]">Anyone who gets in touch through it is linked to you for 90 days. Or give them your code: <strong className="text-white">{p.code}</strong></p></div>
          <CopyLink link={p.link} />
        </section>
      ))}
      <section id="referrals" className="bg-white border border-line rounded-card shadow-card overflow-hidden">
        <div className="px-5 py-4"><h2 className="text-[15px] font-semibold">Referrals</h2></div>
        {referrals.length === 0 ? <div className="p-5 pt-0"><EmptyState icon={<Users className="size-6" />} title="No referrals yet" text="When someone gets in touch through your link or code, you'll see them here." /></div> : (
          <div className="overflow-x-auto"><table className="stack w-full text-sm"><thead className="bg-[#FAFAFC]"><tr>{["Charity", "Stage", "Referred"].map((h) => <th key={h} scope="col" className="px-5 py-2.5 text-xs font-semibold uppercase tracking-[.04em] text-muted text-left">{h}</th>)}</tr></thead><tbody>
            {referrals.map((r, i) => { const [label, tone] = stages[r.status] ?? [r.status, "mute" as Tone]; return (
              <tr key={r.id}><td className="px-5 py-3 border-t border-line"><div className="flex gap-2.5 items-center"><Avatar name={r.org} color={colours[i % colours.length]} size={30} /><span className="font-semibold">{r.org}</span></div></td><td className="px-5 py-3 border-t border-line"><Chip tone={tone} dot>{label}</Chip></td><td className="px-5 py-3 border-t border-line text-muted">{fmt(r.at)}</td></tr>
            ); })}
          </tbody></table></div>
        )}
      </section>
      <p className="text-xs text-faint">Commission and payouts appear here once they&apos;re switched on. You&apos;ll only ever see a referral&apos;s charity name and stage, never their personal details.</p>
    </>
  );
}
