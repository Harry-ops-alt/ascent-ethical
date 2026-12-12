import Link from "next/link";
import { BrandLockup } from "@/components/public-header";
import { Avatar, Field, Input, TickList } from "@/components/ui";

export default function AcceptInvite() {
  return (
    <main className="min-h-screen bg-page">
      <header className="bg-white border-b border-line"><div className="max-w-[560px] mx-auto px-5 h-16 flex items-center"><BrandLockup small /></div></header>
      <div className="max-w-[560px] mx-auto px-5 py-9 flex flex-col gap-5">
        <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
          <div className="px-6 py-7 text-center flex flex-col items-center gap-3" style={{ background: "linear-gradient(180deg, #F5F4FB, #FFFFFF)" }}>
            <div className="flex items-center"><Avatar name="Amina Khan" color="#C2410C" size={52} /><span className="-ml-3 size-[52px] rounded-[14px] border-[3px] border-white text-white font-semibold flex items-center justify-center" style={{ background: "linear-gradient(135deg, #1E1850, #4B3BB0)" }}>NF</span></div>
            <h1 className="text-[26px] leading-[34px] font-semibold tracking-[-0.02em]">Join Northside Community Food Bank</h1>
            <p className="text-muted">Amina Khan invited you as a <strong className="text-[#6D5BD0]">Contributor</strong> to help register the charity.</p>
            <blockquote className="mt-1.5 w-full text-left rounded-xl border border-line bg-white px-4 py-3 text-sm">&ldquo;Hi both, this is where we&apos;re tracking the charity registration. Shout if you get stuck!&rdquo;</blockquote>
          </div>
          <div className="px-6 py-5 border-t border-line flex flex-col gap-4">
            <p className="text-sm font-semibold text-muted">As a Contributor you can</p>
            <TickList items={["Answer questions and upload documents", "Message Sarah, the case manager", "Follow progress all the way to registration"]} />
            <Field label="Your name"><Input defaultValue="Bilal Hussain" /></Field>
            <Link href="/portal" className="h-12 rounded-[10px] bg-navy text-white font-semibold flex items-center justify-center">Accept and join</Link>
            <p className="text-[13px] text-faint text-center">Joining as bilal@northsidefoodbank.org · No password needed</p>
          </div>
        </section>
        <p className="text-[13px] text-faint text-center">Don&apos;t want to join? <Link href="/" className="text-muted underline">Decline the invite</Link> and we&apos;ll let Amina know.</p>
      </div>
    </main>
  );
}
