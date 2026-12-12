import { Button, Panel } from "@/components/ui";
import { CaseManagerCard, Guarantees, NavyHero } from "@/components/client-bits";

const steps = [["Tell us about your charity", "About 10 minutes · save and come back any time", "Start", "/portal/application"], ["Invite your trustees", "We email each one a link. No accounts needed.", "Invite", "/portal/team"], ["Upload photo ID", "A passport or driving licence for each trustee", "Upload", "/portal/documents"]];

export default function Welcome() {
  return (
    <>
      <NavyHero pill="Payment received · welcome aboard" title="Welcome, Amina. Let's get Northside registered.">
        <p className="text-[#CFCDE4] max-w-xl">You&apos;ve done the hard part by deciding. From here, we do the heavy lifting and tell you exactly what we need, when we need it.</p>
      </NavyHero>
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
        <div className="flex flex-col gap-5">
          <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
            <div className="flex justify-between items-center px-5 py-4"><h2 className="text-[17px] font-semibold">Your first 3 steps</h2><span className="text-[13px] text-muted">0 of 3 done</span></div>
            {steps.map(([t, s, b, h], i) => (
              <div key={t} className={`flex flex-wrap sm:flex-nowrap gap-4 items-center px-5 py-4 border-t border-line ${i === 0 ? "bg-[#FAFAFF]" : ""}`}>
                <span className={`size-8 rounded-full flex-none flex items-center justify-center font-semibold ${i === 0 ? "bg-navy text-white" : "bg-soft text-muted"}`}>{i + 1}</span>
                <div className="flex-1 min-w-[180px]"><p className="font-semibold">{t}</p><p className="text-sm text-muted">{s}</p></div>
                <Button variant={i === 0 ? "primary" : "secondary"} href={h}>{b}</Button>
              </div>
            ))}
          </section>
          <Guarantees />
        </div>
        <div className="flex flex-col gap-5">
          <CaseManagerCard line="Says hello! Message any time" />
          <Panel title="What happens next">
            <ol className="flex flex-col gap-3.5">
              {[["This week", "You answer questions, trustees sign", "#1E1850"], ["Week 2", "Sarah writes your constitution and application", "#6D5BD0"], ["Week 3", "Compliance check, then we submit", "#EE6A4C"], ["About 45 working days later", "You're a registered charity", "#1E7A4F"]].map(([a, b, c]) => (
                <li key={a} className="flex gap-3"><span className="size-2.5 rounded-full mt-[7px] flex-none" style={{ background: c }} /><div><p className="text-sm font-semibold">{a}</p><p className="text-[13px] text-muted">{b}</p></div></li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}
