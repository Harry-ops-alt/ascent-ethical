"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Sparkles, Check, Minus, Plus, Search, Info } from "lucide-react";
import { Avatar, Button, Chip, Input, PageHead, SegmentBar, Textarea, cx } from "@/components/ui";
import { ChoiceTiles, Toggle } from "@/components/choice";
import { GradientCard } from "@/components/client-bits";
import { useRole, clientCan } from "@/lib/role";
import { recommend, type IntakeAnswers, type Nation } from "@/lib/rules";

const PARTS = ["Your charity", "Purpose", "Money", "Trustees", "Review"];
const SUGGESTED = "We collect surplus food from supermarkets and give free food parcels to families and older people in north Leeds who are struggling to afford groceries.";
const SHORTER = "Free food parcels for families and older people in north Leeds who struggle to afford groceries.";

const why: Record<number, string> = {
  0: "Where you're based decides which regulator you register with. We route you to the right one automatically.",
  1: "The Commission needs to see that your charity helps the public, not a private group. Plain words are best; we'll do the legal wording.",
  2: "Rough numbers are fine. They help us pick the right structure and tell the regulator how you'll be funded.",
  3: "Trustees are the people legally responsible for the charity. Each one gets their own short checklist later.",
  4: "Check everything looks right. Sarah reviews every answer before anything goes to the regulator.",
};

function Q({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="mb-1"><span className="block text-[17px] font-semibold">{title}</span>{sub && <span className="text-sm text-muted">{sub}</span>}</legend>
      {children}
    </fieldset>
  );
}

export function PrototypeApplication() {
  const { role } = useRole();
  const readOnly = !clientCan.edit(role);
  const [part, setPart] = useState(1);
  const [name, setName] = useState("Northside Community Food Bank");
  const [nameCheck, setNameCheck] = useState<"idle" | "checking" | "ok">("ok");
  const [text, setText] = useState("We collect surplus food from supermarkets and give food parcels to families in north Leeds who are struggling to afford groceries.");
  const [help, setHelp] = useState<"" | "full" | "short">("");
  const [savedAt, setSavedAt] = useState(2);
  const [a, setA] = useState<IntakeAnswers>({ based: "England", existing: "New group", income: "£5,000 to £25,000", staff: false, property: false, grantMaking: false, members: false, trustees: 4 });
  const set = <K extends keyof IntakeAnswers>(k: K, v: IntakeAnswers[K]) => { setA((x) => ({ ...x, [k]: v })); setSavedAt(0); };
  const rec = recommend(a);

  useEffect(() => { const t = setInterval(() => setSavedAt((s) => s + 1), 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (nameCheck !== "checking") return;
    const t = setTimeout(() => setNameCheck("ok"), 900);
    return () => clearTimeout(t);
  }, [nameCheck]);

  const go = (n: number) => { setPart(n); window.scrollTo({ top: 0, behavior: "smooth" }); };

  return (
    <>
      <PageHead title="Tell us about your charity" sub={`Part ${part + 1} of 5 · about ${Math.max(1, (4 - part) * 3)} minutes left`} actions={readOnly ? <Chip tone="mute">View only</Chip> : undefined} />
      <SegmentBar steps={PARTS} current={part} />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_300px] gap-5 items-start">
        <div className="flex flex-col gap-4">
          <section className="bg-white border border-line rounded-card shadow-card p-5 sm:p-6">
            <fieldset disabled={readOnly} className="flex flex-col gap-7">
              {part === 0 && <>
                <Q title="What's your charity called?" sub="You can change it before we submit. We check it isn't already taken.">
                  <div className="relative">
                    <Input value={name} onChange={(e) => { setName(e.target.value); setNameCheck(e.target.value.trim().length > 2 ? "checking" : "idle"); }} className="h-12 text-base pr-36" />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] font-semibold">
                      {nameCheck === "checking" && <span className="text-muted inline-flex items-center gap-1.5"><Search className="size-3.5" />Checking…</span>}
                      {nameCheck === "ok" && <span className="text-ok inline-flex items-center gap-1.5"><Check className="size-3.5" strokeWidth={3} />Looks available</span>}
                    </span>
                  </div>
                  <p className="text-xs text-faint">Prototype: in the real app this checks the charity registers and Companies House.</p>
                </Q>
                <Q title="Where will your charity be based?" sub="This decides which regulator you register with.">
                  <ChoiceTiles cols={4} initial={[a.based]} onChange={([v]) => set("based", v as Nation)} options={[{ label: "England" }, { label: "Wales" }, { label: "Scotland" }, { label: "Northern Ireland" }]} />
                  <p className="text-sm text-muted flex items-start gap-2"><Info className="size-4 mt-0.5 flex-none text-faint" /><span>You&apos;ll register with the <strong className="text-ink">{rec.regulator.name}</strong>.</span></p>
                </Q>
                <Q title="Does your group already exist in some form?">
                  <ChoiceTiles initial={[a.existing]} onChange={([v]) => set("existing", v as IntakeAnswers["existing"])} options={[{ label: "New group", sub: "Starting from scratch" }, { label: "Unincorporated group or club", sub: "You have a committee or constitution" }, { label: "CIC", sub: "Community interest company" }, { label: "Company", sub: "Limited company" }]} />
                </Q>
              </>}

              {part === 1 && <>
                <Q title="What will your charity do?" sub="In your own words. We'll turn this into formal charitable objects for you.">
                  <Textarea rows={4} value={text} onChange={(e) => { setText(e.target.value); setSavedAt(0); }} />
                  <div className="flex items-center justify-between gap-3">
                    {!readOnly && <button type="button" onClick={() => setHelp("full")} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-lilac bg-[#FAFAFF] text-[13px] font-semibold text-purple"><Sparkles className="size-3.5" />Help me write this</button>}
                    <span className="text-xs text-faint">{text.split(/\s+/).filter(Boolean).length} words</span>
                  </div>
                  {help && (
                    <div className="rounded-xl border border-lilac overflow-hidden">
                      <div className="px-4 py-2.5 flex justify-between items-center" style={{ background: "linear-gradient(135deg, #F5F4FB 0%, #FFF1EC 100%)" }}><span className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple"><Sparkles className="size-3.5" />Suggested by Assist</span><button type="button" aria-label="Close" onClick={() => setHelp("")} className="text-muted">×</button></div>
                      <div className="p-4 flex flex-col gap-3 text-sm">
                        <p className="rounded-lg bg-[#FAFAFF] border border-[#ECE9F8] p-3 leading-[22px]">{help === "short" ? SHORTER : SUGGESTED}</p>
                        <div className="flex flex-wrap gap-2"><Button size="sm" variant="primary" onClick={() => { setText(help === "short" ? SHORTER : SUGGESTED); setHelp(""); }}>Use this</Button><Button size="sm" onClick={() => setHelp(help === "short" ? "full" : "short")}>{help === "short" ? "Make it fuller" : "Make it shorter"}</Button><Button size="sm" onClick={() => setHelp("full")}>Try again</Button></div>
                        <p className="text-xs text-faint">You can change it afterwards. Sarah checks every answer.</p>
                      </div>
                    </div>
                  )}
                </Q>
                <Q title="Who will benefit?" sub="Choose all that apply.">
                  <ChoiceTiles multi initial={["Families on low incomes", "Older people"]} options={[{ label: "Families on low incomes" }, { label: "Older people" }, { label: "Refugees and asylum seekers" }, { label: "Someone else", sub: "Tell us who" }]} />
                </Q>
                <Q title="Where will you work?">
                  <ChoiceTiles cols={3} initial={["Our local area"]} options={[{ label: "Our local area", sub: "Leeds and nearby" }, { label: "Across the UK" }, { label: "UK and overseas" }]} />
                </Q>
                <Q title="Will you mainly give grants to other people or groups?" sub="For example, a fund that pays for school uniforms.">
                  <label className="flex items-center gap-3 text-sm"><Toggle initial={a.grantMaking} label="Mainly giving grants" onChange={(v) => set("grantMaking", v)} />{a.grantMaking ? "Yes, mostly grants" : "No, we'll run activities ourselves"}</label>
                </Q>
              </>}

              {part === 2 && <>
                <Q title="Roughly how much money will come in during your first year?" sub="Donations, grants, fees, everything. A guess is fine.">
                  <ChoiceTiles initial={[a.income]} onChange={([v]) => set("income", v as IntakeAnswers["income"])} options={[{ label: "Under £5,000" }, { label: "£5,000 to £25,000" }, { label: "£25,000 to £100,000" }, { label: "Over £100,000" }]} />
                </Q>
                <Q title="Will you employ anyone?" sub="Paid staff or sessional workers, now or in the next year.">
                  <label className="flex items-center gap-3 text-sm"><Toggle initial={a.staff} label="Employ staff" onChange={(v) => set("staff", v)} />{a.staff ? "Yes, we'll employ people" : "No, volunteers only"}</label>
                </Q>
                <Q title="Will you own or lease a building, or sign big contracts?">
                  <label className="flex items-center gap-3 text-sm"><Toggle initial={a.property} label="Property or contracts" onChange={(v) => set("property", v)} />{a.property ? "Yes" : "No, not for now"}</label>
                </Q>
                <Q title="Where will the money come from?" sub="Choose all that apply.">
                  <ChoiceTiles multi cols={3} initial={["Donations", "Grants"]} options={[{ label: "Donations" }, { label: "Grants" }, { label: "Fees or sales" }, { label: "Events" }, { label: "Legacies" }, { label: "Not sure yet" }]} />
                </Q>
              </>}

              {part === 3 && <>
                <Q title="How many trustees will you have?" sub="These are the people who run the charity. Most small charities have 3 to 7.">
                  <div className="flex items-center gap-3">
                    <button type="button" aria-label="Fewer trustees" onClick={() => set("trustees", Math.max(1, a.trustees - 1))} className="size-11 rounded-[10px] border border-line flex items-center justify-center"><Minus className="size-4" /></button>
                    <span className="w-12 text-center text-2xl font-semibold tabular" aria-live="polite">{a.trustees}</span>
                    <button type="button" aria-label="More trustees" onClick={() => set("trustees", Math.min(15, a.trustees + 1))} className="size-11 rounded-[10px] border border-line flex items-center justify-center"><Plus className="size-4" /></button>
                  </div>
                </Q>
                <Q title="Who are they?" sub="Just names and emails for now. Each person gets their own short checklist.">
                  <div className="flex flex-col gap-2">
                    {["Amina Khan", "Daniel Okafor", "Grace Ali", "Peter Shaw", "", "", "", "", "", "", "", "", "", "", ""].slice(0, a.trustees).map((n, i) => (
                      <div key={i} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <Input defaultValue={n} placeholder={`Trustee ${i + 1} name`} aria-label={`Trustee ${i + 1} name`} />
                        <Input defaultValue={n ? `${n.split(" ")[0].toLowerCase()}@example.org` : ""} placeholder="Email" aria-label={`Trustee ${i + 1} email`} />
                      </div>
                    ))}
                  </div>
                </Q>
                <Q title="Do you want a wider membership that votes for the trustees?" sub="For example, a mosque congregation or members of a community association.">
                  <label className="flex items-center gap-3 text-sm"><Toggle initial={a.members} label="Voting membership" onChange={(v) => set("members", v)} />{a.members ? "Yes, members will vote" : "No, the trustees decide"}</label>
                </Q>
              </>}

              {part === 4 && <>
                <div className="flex flex-col gap-1"><h2 className="text-[17px] font-semibold">Check your answers</h2><p className="text-sm text-muted">Change anything by going back. Nothing is sent until you press the button below.</p></div>
                <dl className="divide-y divide-line border-y border-line">
                  {([
                    ["Name", name, 0], ["Based in", a.based, 0], ["Regulator", rec.regulator.name, 0], ["Starting point", a.existing, 0],
                    ["What you'll do", text, 1], ["Grants", a.grantMaking ? "Mostly grants" : "Running activities", 1],
                    ["First-year income", a.income, 2], ["Staff", a.staff ? "Yes" : "No", 2], ["Property or contracts", a.property ? "Yes" : "No", 2],
                    ["Trustees", String(a.trustees), 3], ["Voting members", a.members ? "Yes" : "No", 3],
                  ] as [string, string, number][]).map(([k, v, p]) => (
                    <div key={k} className="py-3 grid grid-cols-[140px_minmax(0,1fr)_auto] gap-3 text-sm">
                      <dt className="text-muted">{k}</dt><dd className="font-medium">{v}</dd>
                      {!readOnly && <button type="button" onClick={() => go(p)} className="text-[13px] font-semibold text-navy">Change</button>}
                    </div>
                  ))}
                </dl>
              </>}
            </fieldset>
          </section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-[13px] text-muted"><span className="size-4 rounded-full bg-ok flex items-center justify-center"><Check className="size-2.5 text-white" strokeWidth={3} /></span>Saved automatically{savedAt < 60 ? `, ${savedAt < 3 ? "just now" : `${savedAt} seconds ago`}` : ""}</span>
            <div className="flex gap-2">
              <Button onClick={() => go(Math.max(0, part - 1))} disabled={part === 0}>Back</Button>
              {part < 4 ? <Button variant="primary" onClick={() => go(part + 1)}>Save and continue →</Button>
                : <Button variant="primary" href="/portal/application/review">Send to Sarah →</Button>}
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <section className="bg-white border border-line rounded-card shadow-card p-4 flex flex-col gap-2.5">
            <div className="flex items-center gap-2.5"><Avatar name="Sarah Ahmed" color="#6D5BD0" size={32} /><p className="text-[13px] font-semibold">Why we ask</p></div>
            <p className="text-sm text-muted">{why[part]}</p>
          </section>
          <GradientCard>
            <span className="text-xs font-semibold uppercase tracking-[.08em] text-purple">Our recommendation so far</span>
            <p className="text-lg font-semibold">{rec.structure.name}</p>
            <p className="text-sm text-muted">{rec.structure.plain}</p>
            <ul className="flex flex-col gap-1.5 text-sm">
              {rec.reasons.map((r) => <li key={r} className="flex gap-2"><Check className="size-4 text-ok flex-none mt-0.5" strokeWidth={3} />{r}</li>)}
            </ul>
            {rec.alsoConsider && <p className="text-[13px] text-muted">Also worth considering: <strong className="text-ink">{rec.alsoConsider.name}</strong>.</p>}
            <p className={cx("text-xs text-faint")}>Regulator: {rec.regulator.short}. We&apos;ll confirm the structure with you on a call.</p>
          </GradientCard>
          {rec.flags.length > 0 && (
            <section className="rounded-card border border-warn-line bg-warn-bg p-4 text-[13px] flex flex-col gap-1.5">
              <p className="font-semibold">For Sarah to confirm</p>
              {rec.flags.map((f) => <p key={f}>{f}</p>)}
            </section>
          )}
        </div>
      </div>
    </>
  );
}
