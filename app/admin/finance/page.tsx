import { Bar, Button, Chip, PageHead, Panel, StatStrip } from "@/components/ui";

export default function Finance() {
  return (
    <>
      <PageHead title="Finance" sub="Money in, money owed, and partner commission, in one place." actions={<><Button>Export CSV</Button><Button>Open in Stripe</Button><Button variant="primary">New invoice</Button></>} />
      <StatStrip items={[{ label: "Collected this month", value: "£18,420", sub: "+12% on November" }, { label: "Outstanding", value: "£3,150", sub: "7 invoices" }, { label: "Failed payments", value: "2", tone: "#B42318", sub: "£1,400 to retry" }, { label: "Subscriptions", value: "£2,960", sub: "37 active" }, { label: "Commission due", value: "£1,284", sub: "Pays out 1 Jan" }]} />
      <div className="grid grid-cols-1 [&>*]:min-w-0 xl:grid-cols-[2fr_1fr] gap-5 items-start">
        <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
          <h2 className="px-5 py-4 text-[15px] font-semibold">Invoices</h2>
          <ul className="md:hidden">{([["INV-1093", "Northside Community Food Bank", "Gold package", "£700.00", "Paid", "ok", "Paid 12 Nov"], ["INV-1094", "Riverside Youth Trust", "Instalment 2 of 3", "£700.00", "Failed", "bad", "Retry 23 Dec"], ["INV-1095", "Bright Futures Bradford", "Silver package", "£650.00", "Sent", "info", "30 Dec"], ["INV-1096", "Green Lanes Allotment", "Finance management", "£80.00", "Paid", "ok", "Paid 1 Dec"], ["INV-1097", "St Mark's Food Pantry", "Charity website (25% offer)", "£1,125.00", "Overdue", "warn", "4 Dec"], ["INV-1098", "Kirkstall Youth Trust", "Deposit · bank transfer", "£600.00", "Needs 2nd approval", "warn", "Today"]] as const).map(([a, b, c, d, e, k, f]) => (
            <li key={a} className="border-t border-line px-4 py-3 flex flex-col gap-1">
              <span className="flex justify-between gap-3"><span className="font-semibold leading-snug">{b}</span><span className="tabular font-semibold">{d}</span></span>
              <span className="flex justify-between gap-3 items-center"><span className="text-[13px] text-muted">{a} · {c}</span><Chip tone={k} dot>{e}</Chip></span>
              <span className="text-xs text-faint">{f}</span>
            </li>
          ))}</ul>
          <div className="hidden md:block overflow-x-auto"><table className="stack w-full text-sm"><thead className="bg-[#FAFAFC]"><tr>{["Invoice", "Client", "Item", "Amount", "Status", "Due"].map((h, i) => <th key={h} scope="col" className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[.04em] text-muted ${i === 3 ? "text-right" : "text-left"}`}>{h}</th>)}</tr></thead><tbody>
            {([["INV-1093", "Northside Community Food Bank", "Gold package", "£700.00", "Paid", "ok", "Paid 12 Nov"], ["INV-1094", "Riverside Youth Trust", "Instalment 2 of 3", "£700.00", "Failed", "bad", "Retry 23 Dec"], ["INV-1095", "Bright Futures Bradford", "Silver package", "£650.00", "Sent", "info", "30 Dec"], ["INV-1096", "Green Lanes Allotment", "Finance management", "£80.00", "Paid", "ok", "Paid 1 Dec"], ["INV-1097", "St Mark's Food Pantry", "Charity website (25% offer)", "£1,125.00", "Overdue", "warn", "4 Dec"], ["INV-1098", "Kirkstall Youth Trust", "Deposit · bank transfer", "£600.00", "Needs 2nd approval", "warn", "Today"]] as const).map(([a, b, c, d, e, k, f]) => (
              <tr key={a}><td className="px-4 py-3 border-t border-line font-semibold">{a}</td><td className="px-4 py-3 border-t border-line">{b}</td><td className="px-4 py-3 border-t border-line text-muted">{c}</td><td className="px-4 py-3 border-t border-line text-right tabular">{d}</td><td className="px-4 py-3 border-t border-line"><Chip tone={k} dot>{e}</Chip></td><td className="px-4 py-3 border-t border-line text-muted whitespace-nowrap">{f}</td></tr>
            ))}
          </tbody></table></div>
        </section>
        <div className="flex flex-col gap-5">
          <Panel title="Needs action">{[["Kirkstall Youth Trust", "Bank transfer £600 recorded by Sarah", "Approve"], ["Riverside Youth Trust", "Direct Debit failed · £700", "Retry"], ["St Mark's Food Pantry", "Invoice 8 days overdue", "Remind"], ["CVS West Yorkshire", "Commission reversal, client cancelled", "Approve"]].map(([a, b, c]) => <div key={a + c} className="flex justify-between gap-3 items-start"><span><span className="block text-sm font-semibold">{a}</span><span className="text-xs text-faint">{b}</span></span><button className="text-sm font-semibold text-navy">{c}</button></div>)}</Panel>
          <Panel title="Revenue by service">{([["Registration packages", "£11,200", 100], ["Finance management", "£2,960", 26], ["Charity websites", "£2,250", 20], ["Gift Aid set-up", "£1,210", 11], ["Donation platform", "£800", 7]] as const).map(([a, b, p]) => <div key={a} className="flex flex-col gap-1"><div className="flex justify-between text-sm"><span>{a}</span><span className="tabular">{b}</span></div><Bar value={p} h={8} /></div>)}</Panel>
        </div>
      </div>
      <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
        <h2 className="px-5 py-4 text-[15px] font-semibold">Partner commission · December</h2>
        <div className="overflow-x-auto"><table className="stack w-full text-sm"><thead className="bg-[#FAFAFC]"><tr>{["Partner", "Referrals", "Paid clients", "Rate", "Earned", "Reversed", "To pay"].map((h, i) => <th key={h} scope="col" className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[.04em] text-muted ${i ? "text-right" : "text-left"}`}>{h}</th>)}</tr></thead><tbody>
          {[["CVS West Yorkshire", "9", "6", "15%", "£1,020.00", "−£210.00", "£810.00"], ["Leeds Community Accountants", "4", "3", "15%", "£390.00", "£0.00", "£390.00"], ["Bradford Community Hub", "2", "1", "10%", "£84.00", "£0.00", "£84.00"]].map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className={`px-4 py-3 border-t border-line ${i ? "text-right tabular" : "font-semibold"}`}>{c}</td>)}</tr>)}
        </tbody></table></div>
        <div className="px-5 py-4 border-t border-line flex flex-wrap justify-between items-center gap-3"><p className="text-sm text-muted">Commission is earned as a client pays and reversed if they cancel within 14 days. Paid by bank transfer on the 1st.</p><Button variant="primary">Approve payouts · &pound;1,284.00</Button></div>
      </section>
    </>
  );
}
