import { Download } from "lucide-react";
import { Button, Chip, PageHead, Panel, StatStrip, Tick } from "@/components/ui";

export function PrototypePayments() {
  return (
    <>
      <PageHead title="Payments" sub="Fixed prices, no surprises. Every receipt in one place." />
      <StatStrip items={[{ label: "Registration", value: "Paid", tone: "#1E7A4F", sub: "£2,000 in full" }, { label: "Next payment", value: "£60", sub: "1 Jan · Finance management" }, { label: "Saved with your discount", value: "£220", sub: "25% client offer" }]} />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
        <div className="flex flex-col gap-5">
          <Panel title="Registration · £2,000 fixed">
            {[["Deposit", "£600", "2 Nov"], ["Compliance sign-off", "£700", "16 Nov"], ["Submission", "£700", "18 Nov"]].map(([a, b, d]) => <div key={a} className="flex items-center gap-3 text-sm"><Tick /><span className="flex-1">{a}</span><span className="text-faint">{d}</span><strong className="tabular">{b}</strong></div>)}
          </Panel>
          <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
            <h2 className="px-5 py-4 text-[17px] font-semibold">Receipts</h2>
            <ul>
              {[["1 Dec", "Finance management", "£60.00"], ["18 Nov", "Registration · submission", "£700.00"], ["16 Nov", "Registration · sign-off", "£700.00"], ["2 Nov", "Registration · deposit", "£600.00"], ["2 Nov", "Bank account set-up", "£150.00"]].map(([a, b, c]) => (
                <li key={a + b} className="flex items-center gap-3 px-5 py-3 border-t border-line text-sm">
                  <span className="flex-1 min-w-0"><span className="block font-medium">{b}</span><span className="text-xs text-muted">{a}</span></span>
                  <span className="font-semibold tabular">{c}</span>
                  <button aria-label={`Download receipt for ${b}`} className="size-10 -mr-2 flex items-center justify-center rounded-lg hover:bg-soft"><Download className="size-[18px] text-muted" /></button>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div className="flex flex-col gap-5">
          <Panel title="Subscriptions">
            <div className="flex items-center gap-3.5"><div className="flex-1"><p className="font-semibold">Finance management</p><p className="text-[13px] text-muted">&pound;60 a month <s className="text-faint">&pound;80</s> · renews 1 Jan</p></div><Chip tone="ok" dot>Active</Chip></div>
            <div className="flex gap-2"><Button size="sm">Manage</Button><Button size="sm">Cancel</Button></div>
          </Panel>
          <Panel title="Payment method">
            <div className="flex items-center gap-3"><span className="w-11 h-[30px] rounded-md bg-[#1A1F71] text-white text-[11px] font-extrabold flex items-center justify-center tracking-wide">VISA</span><div className="flex-1"><p className="font-semibold">Visa ending 4242</p><p className="text-[13px] text-muted">Expires 08/28</p></div><Chip>Default</Chip></div>
            <button className="self-start text-sm font-semibold text-navy">Change</button>
          </Panel>
        </div>
      </div>
    </>
  );
}
