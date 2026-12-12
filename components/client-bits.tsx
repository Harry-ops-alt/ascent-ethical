import { Avatar, Button, Tick } from "./ui";

export function CaseManagerCard({ line = "Replies within a working day" }: { line?: string }) {
  return (
    <section className="bg-white border border-line rounded-card shadow-card p-4 flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="relative"><Avatar name="Sarah Ahmed" color="#6D5BD0" size={44} /><span className="absolute right-0 bottom-0 size-[11px] rounded-full bg-ok border-2 border-white" /></span>
        <div><p className="font-semibold">Sarah Ahmed</p><p className="text-[13px] text-muted">Your case manager · {line}</p></div>
      </div>
      <div className="flex gap-2"><Button variant="primary" href="/portal/messages">Message</Button><Button>Book a call</Button></div>
    </section>
  );
}


export function Guarantees() {
  return (
    <section className="bg-white border border-line rounded-card shadow-card px-4 py-3.5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
      {["Fixed fee, never goes up", "Free resubmission if needed", "We don\u2019t stop until you\u2019re registered"].map((t) => <span key={t} className="inline-flex items-center gap-2"><Tick />{t}</span>)}
    </section>
  );
}

export function GradientCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-[14px] p-4 border border-[#E4E0F5] flex flex-col gap-2.5 ${className}`} style={{ background: "linear-gradient(135deg, #F5F4FB 0%, #FFF1EC 100%)" }}>{children}</section>;
}

export function NavyHero({ pill, title, children }: { pill: string; title: string; children?: React.ReactNode }) {
  return (
    <section className="rounded-[14px] p-6 text-white flex flex-col gap-3 shadow-[0_8px_24px_rgba(30,24,80,.18)]" style={{ background: "linear-gradient(160deg, #1E1850 0%, #2E2475 100%)" }}>
      <span className="self-start inline-flex items-center gap-2 text-[13px] font-semibold bg-white/10 px-2.5 py-1 rounded-full"><span className="size-2 rounded-full bg-[#F5B5A5]" />{pill}</span>
      <h2 className="text-[22px] leading-[30px] sm:text-[26px] sm:leading-[34px] font-semibold tracking-[-0.02em]">{title}</h2>
      {children}
    </section>
  );
}
