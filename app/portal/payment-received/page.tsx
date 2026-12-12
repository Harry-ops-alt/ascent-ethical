import { Check, Download } from "lucide-react";
import { Button, KeyValue, Panel } from "@/components/ui";
import { CaseManagerCard } from "@/components/client-bits";

export default function PaymentReceived() {
  return (
    <>
      <section className="bg-white border border-line rounded-card shadow-card px-6 py-8 text-center flex flex-col items-center gap-3">
        <span className="size-16 rounded-full bg-ok-bg flex items-center justify-center"><span className="size-11 rounded-full bg-ok flex items-center justify-center"><Check className="size-6 text-white" strokeWidth={3} /></span></span>
        <h1 className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em]">Payment received. You&apos;re in!</h1>
        <p className="text-muted max-w-md">Thank you, Amina. Northside Community Food Bank is officially on its way to becoming a charity. We&apos;ve emailed your receipt.</p>
        <div className="flex flex-wrap gap-2 justify-center mt-1"><Button variant="primary" href="/portal/welcome">Start your first step →</Button><Button href="/portal">Go to My desk</Button></div>
      </section>
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-2 gap-5 items-start">
        <Panel title="What happens now">
          <ol className="flex flex-col gap-3.5">
            {[["Tell us about your charity", "About 10 minutes, right now if you like"], ["Sarah calls you within a day", "To say hello and plan the next few weeks"], ["Invite your trustees", "They each get a short checklist"]].map(([a, b], i) => (
              <li key={a} className="flex gap-3"><span className={`size-[26px] rounded-full flex-none flex items-center justify-center text-[13px] font-semibold ${i === 0 ? "bg-navy text-white" : "bg-soft text-muted"}`}>{i + 1}</span><div><p className="font-semibold text-[15px]">{a}</p><p className="text-[13px] text-muted">{b}</p></div></li>
            ))}
          </ol>
        </Panel>
        <div className="flex flex-col gap-5">
          <Panel title="Receipt" action={<span className="inline-flex items-center gap-1"><Download className="size-4" />PDF</span>}>
            <KeyValue rows={[["Receipt number", "R-2026-1142"], ["Paid", "12 Dec 2026, 15:41"], ["Card", "Visa ending 4242"], ["Deposit (1 of 3)", "£750.00"]]} />
          </Panel>
          <CaseManagerCard line="Will call you within a day" />
        </div>
      </div>
    </>
  );
}
