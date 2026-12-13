import { Avatar, Button, Chip, PageHead, Panel, StatStrip, TickList, KeyValue } from "@/components/ui";

export default function Partners() {
  return (
    <>
      <PageHead title="Partners" sub="The people who send charities our way, and what they've earned." actions={<><Button>Copy sign-up link</Button><Button variant="primary">Invite a partner</Button></>} />
      <StatStrip items={[{ label: "Active partners", value: "14", sub: "2 waiting approval" }, { label: "Referrals this month", value: "31", sub: "+8 on November" }, { label: "Referral to paid", value: "42%", tone: "#1E7A4F", sub: "Site average 28%" }, { label: "Commission this year", value: "£9,840", sub: "Paid £8,556" }]} />
      <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
        <h2 className="px-5 py-4 text-[15px] font-semibold">All partners</h2>
        <div className="overflow-x-auto"><table className="stack w-full text-sm"><thead className="bg-[#FAFAFC]"><tr>{["Partner", "Type", "Code", "Referrals", "Paid", "Rate", "Earned (YTD)", "Status"].map((h, i) => <th key={h} scope="col" className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[.04em] text-muted ${i >= 3 && i <= 6 ? "text-right" : "text-left"}`}>{h}</th>)}</tr></thead><tbody>
          {([["CVS West Yorkshire", "Rachel Moore", "Council for Voluntary Service", "CVSWY", "64", "29", "15%", "£4,350", "Active", "ok"], ["Leeds Community Accountants", "Joseph Kerr", "Accountant", "LCA", "22", "11", "15%", "£1,980", "Active", "ok"], ["Bradford Community Hub", "Kelly Price", "Community group", "BCH", "9", "3", "10%", "£252", "Active", "ok"], ["Ahmed & Co Accountants", "Yusuf Ahmed", "Accountant", "AHCO", "0", "0", "15%", "£0", "Pending approval", "warn"], ["Hull Youth Forum", "Tom Barker", "Youth network", "HYF", "5", "1", "10%", "£96", "Paused", "mute"]] as const).map(([a, b, c, d, e, f, g, h, s, k]) => (
            <tr key={a}><td className="px-4 py-3 border-t border-line"><div className="flex items-center gap-2.5"><Avatar name={a} color="#4B5065" size={28} /><span><span className="block font-semibold">{a}</span><span className="text-xs text-faint">{b}</span></span></div></td><td className="px-4 py-3 border-t border-line text-muted">{c}</td><td className="px-4 py-3 border-t border-line font-mono text-xs">{d}</td>{[e, f, g, h].map((x, i) => <td key={i} className="px-4 py-3 border-t border-line text-right tabular">{x}</td>)}<td className="px-4 py-3 border-t border-line"><Chip tone={k} dot>{s}</Chip></td></tr>
          ))}
        </tbody></table></div>
      </section>
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-2 gap-5">
        <Panel title="Pending approval · Ahmed & Co Accountants"><KeyValue rows={[["Contact", "Yusuf Ahmed, Partner"], ["How they help", "Advise around 40 small charities"], ["Bank details", "Received, verified by Stripe"], ["Agreement", "Signed 24 Nov"]]} /><div className="flex flex-wrap gap-2"><Button variant="primary">Approve at 15%</Button><Button>Change rate</Button><Button>Decline</Button></div></Panel>
        <Panel title="Commission rules" action="Edit in Settings" actionHref="/admin/settings"><TickList className="text-sm" items={["Standard rate 15% of the registration fee", "Referral link lasts 90 days", "Reversed if the client cancels within 14 days", "Paid on the 1st of each month, minimum £50", "No commission on the 25% existing-client offers"]} /></Panel>
      </div>
    </>
  );
}
