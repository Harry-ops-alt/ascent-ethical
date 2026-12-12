import { ChevronDown, ShieldCheck } from "lucide-react";
import { Button, Chip, PageHead, Stepper, TickList, cx } from "@/components/ui";

const pkgs = [
  { n: "Silver", tag: "Get set up properly", p: "£30", was: "£40", f: ["Gift Aid set-up and first claim", "Full policy set", "Microsoft 365 and email"] },
  { n: "Gold", tag: "Set up and kept on track", p: "£67", was: "£89", f: ["Everything in Silver", "Monthly bookkeeping", "Annual return filed for you", "Gift Aid claims every quarter"], hl: true },
  { n: "Platinum", tag: "We run the back office", p: "£134", was: "£179", f: ["Everything in Gold", "Charity website", "Online donation platform", "Independent examination"] },
];
const singles = [
  ["Charity website", "A professional site that builds trust with funders", "from £675", "Designed and built for you, with your charity number, trustees and impact stories. You can update it yourself."],
  ["Online donation platform", "Take one-off and monthly gifts, with Gift Aid built in", "from £34/mo", "Card, Apple Pay and Direct Debit donations straight to your charity bank account."],
  ["Gift Aid set-up", "Register with HMRC and make your first claim", "£221", "Get an extra 25p for every £1 donated by UK taxpayers."],
  ["Finance management", "Bookkeeping, reports for trustees and annual return", "from £60/mo", "A named bookkeeper who understands charity accounts."],
];

export default function Services() {
  return (
    <>
      <PageHead title="Services" sub="What we're doing for you, and how else we can help." />
      <section className="rounded-[14px] p-6 border border-[#F8CDBF] flex flex-wrap items-center gap-5" style={{ background: "linear-gradient(135deg, #FFF1EC 0%, #FDE3DA 100%)" }}>
        <div className="flex-1 min-w-[260px]"><span className="inline-block text-xs font-bold text-coral-ink bg-white px-2.5 py-0.5 rounded-full">Existing client offer</span><h2 className="mt-2.5 text-2xl font-semibold tracking-[-0.02em]">25% off everything below</h2><p className="text-muted">Because you registered with us. Applied automatically for 12 months.</p></div>
        <Button variant="primary" href="/book">Book a free consultation</Button>
      </section>
      <section className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-4">
        <div className="flex items-center gap-3.5"><span className="size-10 rounded-[10px] bg-tint flex items-center justify-center flex-none"><ShieldCheck className="size-5 text-navy" /></span><div className="flex-1"><p className="font-semibold">Bank account set-up</p><p className="text-[13px] text-muted">Waiting for your charity number, then we open it</p></div><Chip tone="info" dot>In progress</Chip></div>
        <Stepper steps={["Paperwork", "Trustees signed", "Charity number", "Account open"]} current={2} />
      </section>
      <h2 className="text-lg font-semibold mt-2">Packages for your first year</h2>
      <div className="grid md:grid-cols-3 gap-5">
        {pkgs.map((p) => (
          <div key={p.n} className={cx("relative bg-white rounded-card p-5 flex flex-col gap-3.5", p.hl ? "border-[1.5px] border-navy shadow-[0_8px_24px_rgba(30,24,80,.12)]" : "border border-line shadow-card")}>
            {p.hl && <span className="absolute -top-3 left-5 text-xs font-bold bg-navy text-white px-2.5 py-0.5 rounded-full">Most popular</span>}
            <div><p className="text-lg font-semibold">{p.n}</p><p className="text-sm text-muted">{p.tag}</p></div>
            <p className="tabular"><span className="text-3xl font-semibold tracking-[-0.02em]">{p.p}</span><span className="text-muted"> /month</span> <s className="text-sm text-faint">{p.was}</s></p>
            <TickList className="flex-1 text-sm" items={p.f} />
            <Button variant={p.hl ? "primary" : "secondary"} href="/book">Book a consultation</Button>
          </div>
        ))}
      </div>
      <h2 className="text-lg font-semibold mt-2">Or choose single services</h2>
      <div className="flex flex-col gap-2.5">
        {singles.map(([t, s, p, d], i) => (
          <details key={t} open={i === 0} className="bg-white border border-line rounded-card shadow-card overflow-hidden">
            <summary className="flex items-center gap-3.5 px-5 py-4"><span className="flex-1"><span className="block font-semibold">{t}</span><span className="text-[13px] text-muted">{s}</span></span><span className="text-sm font-semibold tabular">{p}</span><ChevronDown className="chev size-4 text-faint transition-transform" /></summary>
            <div className="px-5 pb-5 flex flex-col gap-3 text-sm text-muted"><p>{d}</p><div><Button size="sm" href="/book">Book a consultation</Button></div></div>
          </details>
        ))}
      </div>
      <p className="text-xs text-faint">Prices shown are samples, including your 25% discount.</p>
    </>
  );
}
