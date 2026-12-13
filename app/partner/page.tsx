"use client";
import { useState } from "react";
import { Avatar, Bar, Button, Chip, Panel } from "@/components/ui";
import { Brief } from "@/components/desk";

const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], vals = [120, 210, 180, 300, 390, 510];

export default function PartnerDesk() {
  const [copied, setCopied] = useState(false);
  const W = 560, H = 150, mx = 600;
  const pts = vals.map((v, i) => [(i * W) / (vals.length - 1), H - (v / mx) * H]);
  const line = pts.map(([x, y]) => `${x.toFixed(0)},${y.toFixed(0)}`).join(" ");
  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div><p className="text-[13px] text-faint">Saturday 12 December</p><h1 className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em]">Welcome back, Joseph</h1><p className="text-[15px] text-muted">7 charities referred this year. 4 are now paying clients.</p></div>
        <Button variant="primary">Refer a charity</Button>
      </div>
      <Brief links={[{ label: "Hope Street Youth Club", href: "#referrals" }]}>
        <strong>Hope Street Youth Club</strong> opened their quote 9 days ago but haven&apos;t paid. A friendly word from you often helps. Your next payout is <strong>&pound;390 on 1 January</strong>.
      </Brief>
      <section className="rounded-card bg-navy text-white p-5 flex flex-wrap items-center gap-5">
        <div className="flex-[1_1_260px]"><p className="font-semibold">Your referral link</p><p className="text-sm text-[#CFCDE4]">Anyone who books through it is linked to you for 90 days.</p></div>
        <div className="flex-[1_1_260px] min-w-0 flex items-center gap-2 rounded-[10px] bg-white/10 border border-white/20 p-1.5 pl-3.5">
          <code className="flex-1 truncate font-mono text-sm">ascentethical.co.uk/?ref=LCA-2291</code>
          <button onClick={() => { setCopied(true); try { navigator.clipboard.writeText("https://ascentethical.co.uk/?ref=LCA-2291"); } catch {} }} className="h-[34px] px-3.5 rounded-lg bg-white text-navy text-sm font-semibold">{copied ? "Copied" : "Copy link"}</button>
        </div>
      </section>
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[2fr_1fr] gap-5">
        <section className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-1.5">
          <div className="flex flex-wrap justify-between items-start gap-3"><div><p className="text-[13px] text-muted">Earned this year</p><p className="text-4xl font-semibold tracking-[-0.02em] tabular">&pound;2,100</p><Chip tone="ok">+31% vs last 6 months</Chip></div></div>
          <svg viewBox={`0 -10 ${W} ${H + 30}`} width="100%" height="180" preserveAspectRatio="none" role="img" aria-label="Commission earned per month, July £120 to December £510">
            <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#EE6A4C" stopOpacity=".22" /><stop offset="1" stopColor="#EE6A4C" stopOpacity="0" /></linearGradient></defs>
            {[200, 400].map((g) => <line key={g} x1="0" x2={W} y1={H - (g / mx) * H} y2={H - (g / mx) * H} stroke="#EEF0F4" />)}
            <polygon points={`0,${H} ${line} ${W},${H}`} fill="url(#g)" />
            <polyline points={line} fill="none" stroke="#EE6A4C" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            {pts.map(([x], i) => <text key={i} x={x} y={H + 18} fontSize="11" fill="#8A8FA3" textAnchor={i === 0 ? "start" : i === 5 ? "end" : "middle"}>{months[i]}</text>)}
          </svg>
        </section>
        <section id="payouts" className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-4">
          <div><p className="text-[13px] text-muted">Next payout · 1 January</p><p className="text-3xl font-semibold tracking-[-0.02em] tabular">&pound;390</p><p className="text-[13px] text-faint">To Barclays ••4410</p></div>
          <div className="flex flex-col gap-2.5 text-sm border-t border-line pt-3.5"><div className="flex justify-between"><span className="text-muted">Pending (client not yet paid)</span><strong className="tabular">&pound;510</strong></div><div className="flex justify-between"><span className="text-muted">Paid to date</span><strong className="tabular">&pound;1,200</strong></div></div>
        </section>
      </div>
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[2fr_1fr] gap-5 items-start">
        <section id="referrals" className="bg-white border border-line rounded-card shadow-card overflow-hidden">
          <div className="flex justify-between items-center px-5 py-4"><h2 className="text-[15px] font-semibold">Referrals</h2><button className="text-[13px] font-semibold text-navy">Export</button></div>
          <div className="overflow-x-auto"><table className="stack w-full text-sm"><thead className="bg-[#FAFAFC]"><tr>{["Charity", "Stage", "Commission", "Earned so far"].map((h, i) => <th key={h} scope="col" className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-[.04em] text-muted ${i > 1 ? "text-right" : "text-left"}`}>{h}</th>)}</tr></thead><tbody>
            {([["Northside Community Food Bank", "#1E1850", "3 Nov", "Compliance review", "info", 300, 90], ["Riverside Gurdwara", "#C2410C", "28 Oct", "Trustees", "warn", 270, 81], ["Hope Street Youth Club", "#0F766E", "19 Oct", "Quote sent", "mute", 240, 0], ["St Mark's Food Pantry", "#1E7A4F", "2 Sep", "Registered", "ok", 300, 300]] as const).map(([o, c, d, s, k, t, e]) => (
              <tr key={o}><td className="px-5 py-3 border-t border-line"><div className="flex gap-2.5 items-center"><Avatar name={o} color={c} size={30} /><span><span className="block font-semibold">{o}</span><span className="text-xs text-faint">Referred {d}</span></span></div></td><td className="px-5 py-3 border-t border-line"><Chip tone={k} dot>{s}</Chip></td><td className="px-5 py-3 border-t border-line text-right text-muted tabular">&pound;{t}</td><td className="px-5 py-3 border-t border-line text-right font-semibold tabular">&pound;{e}</td></tr>
            ))}
          </tbody></table></div>
        </section>
        <div className="flex flex-col gap-5">
          <Panel title="Your referrals, start to finish">{([["Referred", 7, 100], ["Quote sent", 5, 71], ["Paying client", 4, 57], ["Registered", 1, 14]] as const).map(([a, n, p]) => <div key={a} className="grid grid-cols-[110px_1fr_30px] gap-3 items-center text-sm"><span className="text-muted">{a}</span><Bar value={p} h={10} /><strong className="text-right tabular">{n}</strong></div>)}</Panel>
          <Panel title="Commission activity" action="All">{([["Northside paid its deposit", "18 Nov", "+£90", "#1E7A4F"], ["Payout to your bank", "12 Nov", "£600", "#1B1D2A"], ["Cancelled registration, commission reversed", "4 Nov", "−£72", "#B42318"]] as const).map(([t, d, a, c]) => <div key={t} className="flex gap-3 items-center text-sm"><div className="flex-1"><p>{t}</p><p className="text-xs text-faint">{d}</p></div><strong className="tabular" style={{ color: c }}>{a}</strong></div>)}</Panel>
        </div>
      </div>
      <p id="resources" className="text-xs text-faint">Sample data. Commission is earned as each client payment clears and reversed if that payment is refunded.</p>
    </>
  );
}
