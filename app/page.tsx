import Image from "next/image";
import Link from "next/link";
import { ChevronDown, UserRound, PoundSterling, MessagesSquare, RefreshCcw, LayoutDashboard, BookOpen, ShieldCheck, Rocket } from "lucide-react";
import { PublicFooter, PublicHeader } from "@/components/public-header";
import { Tick, TickList } from "@/components/ui";
import { CallbackForm } from "@/components/callback-form";

/** Placeholder text waiting for the real thing. Highlighted everywhere except the live site, so nobody forgets it. */
const marked = process.env.VERCEL_ENV !== "production";
const Ph = ({ children }: { children: React.ReactNode }) => <span className={marked ? "bg-[#FEF3C7] outline-1 outline-dashed outline-[#D97706] rounded-sm px-0.5" : undefined} title={marked ? "Placeholder: replace before launch" : undefined}>{children}</span>;

const Eyebrow = ({ children }: { children: React.ReactNode }) => <p className="text-xs font-semibold uppercase tracking-[.14em] text-coral-ink">{children}</p>;
const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="text-[28px] leading-[36px] sm:text-[38px] sm:leading-[46px] font-semibold tracking-[-0.02em] text-navy">{children}</h2>;
const Section = ({ id, children, tint, className = "" }: { id?: string; children: React.ReactNode; tint?: boolean; className?: string }) => (
  <section id={id} className={`${tint ? "bg-[#F4F5F8]" : "bg-white"} scroll-mt-16`}><div className={`max-w-[1200px] mx-auto px-5 sm:px-8 py-14 sm:py-24 flex flex-col gap-8 sm:gap-10 ${className}`}>{children}</div></section>
);
const CTA = ({ children, href = "/book", light }: { children: React.ReactNode; href?: string; light?: boolean }) => (
  <Link href={href} className={`inline-flex items-center justify-center h-[52px] px-6 rounded font-semibold text-base ${light ? "bg-white text-navy hover:bg-tint" : "bg-navy text-white hover:bg-[#120E33]"}`}>{children}</Link>
);

const guarantees = [
  { icon: UserRound, t: "Your own case manager", d: "One named person who knows your charity inside out. No call centres, no starting again with someone new." },
  { icon: PoundSterling, t: "A fixed price, no surprises", d: "We agree your fee upfront. However long it takes, your registration fee won't go up." },
  { icon: MessagesSquare, t: "Regulator questions, included", d: "If the regulator comes back with questions, we handle every one of them, at no extra cost to you." },
  { icon: RefreshCcw, t: "Refused? We go again, free", d: "If an application we submit is refused, we revise it and resubmit it at no further charge. We don't give up on you." },
];
const feels = [
  { icon: LayoutDashboard, t: "You always know where you stand", d: "Your private portal shows every step: what's done, what's next and who's on it. No chasing, no guessing." },
  { icon: BookOpen, t: "Plain English, every time", d: "We explain charity law in words that make sense, so your trustees feel confident about what they're signing." },
  { icon: ShieldCheck, t: "Checked before it's sent", d: "Our compliance team reviews every application against the regulator's requirements before it's submitted." },
  { icon: Rocket, t: "Ready for what comes next", d: "Once you're registered, we can set up Gift Aid, banking and finance, so you can get on with the work that matters." },
];
const steps = [
  ["A free consultation", "Tell us about your cause. We'll tell you honestly which structure and regulator fits."],
  ["Your fixed quote", "A clear price, agreed upfront. Pay a deposit and spread the rest."],
  ["We prepare it with you", "We draft your governing document; your trustees sign online in minutes."],
  ["Checked, then submitted", "Our compliance team reviews everything before we send it to the regulator."],
  ["We see it through", "Questions, revisions, resubmissions: we stay with you until you're registered."],
];
const faqs = [
  ["What happens if the regulator refuses our application?", "We don't give up. We'll work through the regulator's reasons with you, revise your application and resubmit it at no further charge."],
  ["Can you guarantee approval?", "No one honestly can. The regulator makes the decision. What we guarantee is that we'll prepare it properly, answer every question at no extra cost, and keep going with you until you're registered."],
  ["Will the price go up if it takes longer?", "No. Your registration fee is fixed when you accept your quote. Regulator questions and resubmissions are included."],
  ["Do we need to register as a charity?", "It depends where you are and your structure. In England and Wales, a CIO must register whatever its income, and most other charities register once income is over £5,000. In Scotland, organisations apply to OSCR, and in Northern Ireland all charities must register with CCNI. We'll confirm what applies to you in your free consultation."],
  ["How long does it take?", "Preparation moves as fast as your trustees can complete their steps, and we'll keep things moving. Decision times are set by each regulator, and we'll give you an expected timeline once you're ready to submit."],
  ["Do you help with fundraising?", "No. We focus on registration, finance, operations and compliance, and leave fundraising and marketing to the specialists."],
];

export default function Landing() {
  return (
    <>
      <PublicHeader />
      <main>
        {/* Hero */}
        <section className="bg-white">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-10 pb-14 sm:pt-20 sm:pb-24 grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-14 items-center">
            <div className="flex flex-col gap-6">
              <Eyebrow>Charity registration, done with you</Eyebrow>
              <h1 className="text-[36px] leading-[43px] sm:text-[54px] sm:leading-[62px] font-semibold tracking-[-0.025em] text-navy">We don&apos;t stop until your charity is registered.</h1>
              <p className="text-lg leading-[29px] text-muted max-w-[560px]">However many questions the regulator asks, however many rounds it takes, your own case manager stays by your side until you&apos;re over the line. One fixed price. No surprises. Just your charity, registered properly.</p>
              <div className="flex flex-col sm:flex-row gap-3"><CTA>Book your free consultation</CTA><Link href="#promise" className="inline-flex items-center justify-center h-[52px] px-6 rounded border border-navy text-navy font-semibold">Read our promise</Link></div>
              <p className="text-sm text-muted">For charities in England &amp; Wales, Scotland and Northern Ireland.</p>
            </div>
            <div className="relative">
              <Image src="/img/hero-team.jpg" alt="A diverse group of people smiling and talking around a table" width={1400} height={788} priority className="w-full h-[260px] sm:h-[420px] object-cover rounded" style={{ objectPosition: "center 35%" }} />
              <div className="absolute -bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:w-[300px] bg-white rounded-lg shadow-[0_12px_32px_rgba(16,24,40,.16)] p-4 flex gap-3 items-center">
                <Image src="/img/case-manager.jpg" alt="" width={56} height={56} className="size-12 rounded-full object-cover" />
                <p className="text-sm leading-5"><strong className="block">Meet your case manager</strong><span className="text-muted">One person, from first consultation to charity number.</span></p>
              </div>
            </div>
          </div>
        </section>

        {/* Promise strip */}
        <section className="bg-navy text-white">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[["A case manager who knows you by name", "One person, from first consultation to charity number."], ["One fixed price", "The fee we quote is the fee you pay."], ["Every regulator question, included", "We answer them all at no extra cost."], ["Refused? We go again, free", "We revise and resubmit at no further charge."]].map(([t, d]) => (
              <div key={t} className="flex gap-3"><Tick size={22} /><div><p className="font-semibold">{t}</p><p className="text-sm text-[#CFCDE4]">{d}</p></div></div>
            ))}
          </div>
        </section>

        {/* Trust */}
        <section className="bg-white border-b border-line">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-7 flex flex-wrap items-center gap-x-10 gap-y-3 text-sm text-muted">
            <span className="text-xs font-semibold uppercase tracking-[.14em] text-faint">Trusted by</span>
            <span><strong className="text-ink"><Ph>[X]</Ph></strong> years supporting charities</span><span><strong className="text-ink"><Ph>[X]</Ph></strong> organisations helped</span><span><Ph>[Accreditation logo]</Ph></span><span><Ph>[Membership logo]</Ph></span>
          </div>
        </section>

        {/* Not alone */}
        <Section className="lg:grid lg:grid-cols-2 lg:items-center lg:gap-14">
          <Image src="/img/volunteers.jpg" alt="Two smiling volunteers holding shovels at a community project" width={1050} height={1400} className="w-full h-[280px] sm:h-[460px] object-cover rounded" style={{ objectPosition: "center 30%" }} />
          <div className="flex flex-col gap-5">
            <Eyebrow>You&apos;re not alone in this</Eyebrow>
            <H2>Starting a charity is hard enough. The paperwork shouldn&apos;t stop you.</H2>
            <p className="text-[17px] leading-7 text-muted">You&apos;ve got a cause you care about and people ready to help. Then come the forms, the governing documents, the trustee declarations, and the worry of getting it wrong.</p>
            <p className="text-[17px] leading-7 text-muted">You&apos;re right to be careful: only just over half of applications to the Charity Commission are approved. Unclear purposes, weak public benefit statements and missing trustee details hold many back.</p>
            <p className="text-[17px] leading-7 font-semibold text-ink">That&apos;s why we work alongside you, step by step, and we don&apos;t walk away until the job is done.</p>
            <p className="rounded border-l-4 border-coral bg-coral-bg px-4 py-3 text-sm text-body"><strong>53%</strong> of applications received in 2024-25 were approved (Charity Commission figures, reported by ICAEW).</p>
          </div>
        </Section>

        {/* Guarantees */}
        <Section id="promise" tint>
          <div className="max-w-[760px] flex flex-col gap-4"><Eyebrow>Our promise</Eyebrow><H2>Four guarantees. One goal: your charity, registered.</H2><p className="text-[17px] text-muted">No one can promise what a regulator will decide. What we can promise is that we&apos;ll be with you every step of the way, and that it won&apos;t cost you more.</p></div>
          <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
            {guarantees.map((g, i) => (
              <div key={g.t} className="bg-white border border-[#D9DCE5] rounded p-6 sm:p-8 flex flex-col gap-3">
                <div className="flex items-center gap-3"><span className="size-11 rounded bg-tint flex items-center justify-center"><g.icon className="size-5 text-navy" /></span><span className="text-xs font-semibold uppercase tracking-[.14em] text-faint">Guarantee 0{i + 1}</span></div>
                <h3 className="text-xl font-semibold text-navy">{g.t}</h3><p className="text-[15px] leading-6 text-muted">{g.d}</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-muted">Guarantees apply to registration work we&apos;ve quoted for and submitted. Full details in our <Ph>[terms of service]</Ph>.</p>
        </Section>

        {/* Working with us */}
        <Section className="lg:grid lg:grid-cols-[1fr_1.1fr] lg:gap-14 lg:items-start">
          <div className="flex flex-col gap-5"><Eyebrow>Working with us</Eyebrow><H2>What it feels like to have us on your side</H2>
            <Image src="/img/case-manager.jpg" alt="A smiling woman waving hello on a video call at her desk" width={1400} height={788} className="w-full h-[240px] object-cover rounded mt-2" style={{ objectPosition: "center 40%" }} /></div>
          <div className="grid sm:grid-cols-2 gap-6">
            {feels.map((f) => <div key={f.t} className="flex flex-col gap-2"><f.icon className="size-6 text-coral" /><h3 className="text-lg font-semibold text-navy">{f.t}</h3><p className="text-[15px] leading-6 text-muted">{f.d}</p></div>)}
          </div>
        </Section>

        {/* Testimonials */}
        <Section tint>
          <div className="flex flex-col gap-3"><Eyebrow>In their words</Eyebrow><H2>Charities we&apos;ve helped across the line</H2></div>
          <div className="flex lg:grid lg:grid-cols-3 gap-4 overflow-x-auto snap-x snap-mandatory -mx-5 px-5 sm:mx-0 sm:px-0 pb-2">
            {["[Client testimonial: what it was like to work with you and the result.]", "[Client testimonial: ideally a faith or community group.]", "[Client testimonial: ideally one where the regulator had questions and you saw it through.]"].map((q) => (
              <figure key={q} className="flex-[0_0_84%] lg:flex-auto snap-start bg-white border border-[#D9DCE5] rounded p-6 flex flex-col gap-4">
                <blockquote className="text-[17px] leading-7"><Ph>&ldquo;{q}&rdquo;</Ph></blockquote><figcaption className="text-sm text-muted"><Ph><strong className="text-ink">[Name]</strong>, [Role], [Organisation]</Ph></figcaption>
              </figure>
            ))}
          </div>
        </Section>

        {/* How we work */}
        <Section id="how">
          <div className="flex flex-col gap-3"><Eyebrow>How we work</Eyebrow><H2>From first consultation to charity number, together</H2></div>
          <ol className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-5 gap-6">
            {steps.map(([t, d], i) => (
              <li key={t} className="flex lg:flex-col gap-4">
                <span className={`size-11 flex-none rounded-full flex items-center justify-center font-semibold text-white ${i === 4 ? "bg-ok" : "bg-navy"}`}>0{i + 1}</span>
                <div><h3 className="text-lg font-semibold text-navy">{t}</h3><p className="text-[15px] leading-6 text-muted">{d}</p></div>
              </li>
            ))}
          </ol>
        </Section>

        {/* Who we help */}
        <Section tint>
          <div className="flex flex-col gap-3"><Eyebrow>Who we help</Eyebrow><H2>Whatever your cause, we&apos;ll get you there</H2></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[["Faith organisations", "Mosques, churches, gurdwaras and temples ready to make it official, with Gift Aid and banking sorted too."], ["Community and diaspora groups", "Volunteers supporting people at home or abroad, who want to do things properly."], ["Individual founders", "You have the passion. We'll bring the know-how on structure, trustees and the process."], ["Organisations converting", "CICs, clubs and community groups taking the step to charitable status."]].map(([t, d]) => (
              <div key={t} className="bg-white border border-[#D9DCE5] rounded p-6 flex flex-col gap-2"><h3 className="text-lg font-semibold text-navy">{t}</h3><p className="text-[15px] leading-6 text-muted">{d}</p></div>
            ))}
          </div>
        </Section>

        {/* Services */}
        <Section id="services">
          <div className="max-w-[760px] flex flex-col gap-4"><Eyebrow>Beyond registration</Eyebrow><H2>Registered and ready to make a difference</H2><p className="text-[17px] text-muted">Registration is just the beginning. When you&apos;re ready, we&apos;ll take the admin off your plate so you can focus on the people you serve.</p></div>
          <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-3 gap-4">
            {[["Get registered", "Charity registration", ["CIO, SCIO, charitable company, trust or association", "Charity Commission, OSCR or CCNI", "Governing document drafted for you", "Trustee checks and online signing", "Companies House where needed"]], ["Get set up", "Ready to operate", ["Gift Aid set-up and your first claim", "Bank accounts opened", "Microsoft 365, SharePoint and email", "Expense Plus finance tool", "Your full set of policies"]], ["Stay on track", "Ongoing support", ["Finance management", "Programmes Officer services", "Compliance checks on activities", "Regulator correspondence and returns", "Day-to-day operations"]]].map(([e, t, items]) => (
              <div key={t as string} className="border border-[#D9DCE5] rounded p-6 flex flex-col gap-4"><div><p className="text-xs font-semibold uppercase tracking-[.14em] text-coral-ink">{e as string}</p><h3 className="text-xl font-semibold text-navy mt-1">{t as string}</h3></div><TickList items={items as string[]} /></div>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <p className="rounded bg-[#F4F5F8] p-5 text-[15px]"><span className="inline-block mr-2 rounded px-2 py-0.5 bg-coral-bg text-coral-ink text-xs font-semibold">Coming soon</span>HR support for charities</p>
            <p className="rounded bg-[#F4F5F8] p-5 text-[15px]"><strong>What we don&apos;t do:</strong> fundraising and marketing, so we can give you our full attention on everything else.</p>
          </div>
        </Section>

        {/* Pricing */}
        <Section tint className="lg:grid lg:grid-cols-2 lg:gap-14 lg:items-center">
          <div className="flex flex-col gap-5"><Eyebrow>Pricing</Eyebrow><H2>One fixed price. Tailored to you.</H2><p className="text-[17px] leading-7 text-muted">Every charity is different, so we price after a free consultation, and once we agree your fee, it doesn&apos;t change. Pay a deposit to start and spread the rest as we go, by card or Direct Debit.</p><div><CTA>Get your fixed quote</CTA></div></div>
          <div className="bg-white border border-[#D9DCE5] rounded p-6 sm:p-8 flex flex-col gap-4"><p className="font-semibold text-navy">Included in your registration fee</p><TickList items={["Your dedicated case manager", "Governing document and application preparation", "Compliance review before submission", "Answers to every regulator question", "Revision and resubmission if refused"]} /></div>
        </Section>

        {/* Partners */}
        <section className="bg-navy text-white">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 flex flex-col lg:flex-row lg:items-center gap-6 justify-between">
            <div className="max-w-[640px] flex flex-col gap-3"><p className="text-xs font-semibold uppercase tracking-[.14em] text-[#F5B5A5]">Partner programme</p><h2 className="text-[26px] leading-[34px] sm:text-[32px] sm:leading-[40px] font-semibold">Know a group that needs us? Refer them and earn commission.</h2><p className="text-[#CFCDE4]">For accountants, solicitors, consultants, umbrella bodies and community leaders. Track every referral in your own partner portal.</p></div>
            <div className="flex flex-col sm:flex-row gap-3"><CTA href="/partners/join" light>Become a partner</CTA><Link href="/partner" className="inline-flex items-center justify-center h-[52px] px-6 rounded border border-white/50 font-semibold">Partner login</Link></div>
          </div>
        </section>

        {/* FAQs */}
        <Section id="faqs">
          <div className="flex flex-col gap-3"><Eyebrow>FAQs</Eyebrow><H2>Your questions, answered honestly</H2></div>
          <div className="max-w-[860px] border-b border-line">
            {faqs.map(([q, a], i) => (
              <details key={q} open={i === 0} className="border-t border-line">
                <summary className="flex justify-between items-center gap-4 py-5 text-lg font-semibold text-navy">{q}<ChevronDown className="chev size-5 flex-none transition-transform" /></summary>
                <p className="pb-5 text-[16px] leading-7 text-muted">{a}</p>
              </details>
            ))}
          </div>
        </Section>

        {/* Contact */}
        <section id="contact" className="bg-[#F4F5F8] scroll-mt-16">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14 sm:py-24 grid lg:grid-cols-2 gap-10">
            <div className="flex flex-col gap-5"><Eyebrow>Let&apos;s talk</Eyebrow><H2>Let&apos;s get your charity registered, together.</H2><p className="text-[17px] leading-7 text-muted">Book a free, no-pressure consultation. We&apos;ll listen, answer your questions and tell you honestly how we can help.</p>
              <div className="rounded border border-[#D9DCE5] bg-white p-6 flex flex-col gap-3"><p className="font-semibold">Pick a time that suits you</p><p className="text-sm text-muted">30 minutes by video or phone, with a case manager.</p><div><CTA>Choose a time</CTA></div></div>
            </div>
            <CallbackForm />
          </div>
        </section>
      </main>
      <PublicFooter />
      <div className="sm:hidden fixed inset-x-0 bottom-0 z-30 bg-white/95 backdrop-blur border-t border-line px-4 pt-2.5 pb-3.5 flex items-center gap-3 shadow-[0_-6px_18px_rgba(16,24,40,.08)]">
        <span className="flex-1 text-[13px] leading-[18px] text-muted"><strong className="block text-ink">Free, no obligation</strong>30 minutes, video or phone</span>
        <Link href="/book" className="h-[46px] px-4 rounded-xl bg-navy text-white font-semibold text-[15px] inline-flex items-center">Book a consultation</Link>
      </div>
    </>
  );
}
