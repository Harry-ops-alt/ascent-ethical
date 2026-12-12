"use client";
import { useState } from "react";
import { Sparkles, Check } from "lucide-react";
import { Button, Chip, PageHead, SegmentBar, Textarea } from "@/components/ui";
import { ChoiceTiles } from "@/components/choice";
import { GradientCard } from "@/components/client-bits";
import { Avatar } from "@/components/ui";
import { useRole, clientCan } from "@/lib/role";

export default function Application() {
  const { role } = useRole();
  const [text, setText] = useState("We collect surplus food from supermarkets and give food parcels to families in north Leeds who are struggling to afford groceries.");
  const [help, setHelp] = useState(false);
  const readOnly = !clientCan.edit(role);
  return (
    <>
      <PageHead title="Tell us about your charity" sub="Part 2 of 5 · about 6 minutes left" actions={readOnly ? <Chip tone="mute">View only</Chip> : undefined} />
      <SegmentBar steps={["Your charity", "Purpose", "Money", "Trustees", "Review"]} current={1} />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_300px] gap-5 items-start">
        <div className="flex flex-col gap-4">
          <section className="bg-white border border-line rounded-card shadow-card p-5 sm:p-6 flex flex-col gap-7">
            <fieldset className="flex flex-col gap-2.5" disabled={readOnly}>
              <legend className="mb-1"><span className="block text-[17px] font-semibold">What will your charity do?</span><span className="text-sm text-muted">In your own words. We&apos;ll turn this into formal charitable objects for you.</span></legend>
              <Textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} />
              <div className="flex items-center justify-between gap-3">
                {!readOnly && <button type="button" onClick={() => setHelp(true)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-lilac bg-[#FAFAFF] text-[13px] font-semibold text-purple"><Sparkles className="size-3.5" />Help me write this</button>}
                <span className="text-xs text-faint">{text.split(/\s+/).filter(Boolean).length} words</span>
              </div>
              {help && (
                <div className="rounded-xl border border-lilac overflow-hidden">
                  <div className="px-4 py-2.5 flex justify-between items-center" style={{ background: "linear-gradient(135deg, #F5F4FB 0%, #FFF1EC 100%)" }}><span className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple"><Sparkles className="size-3.5" />Suggested by Assist</span><button aria-label="Close" onClick={() => setHelp(false)} className="text-muted">×</button></div>
                  <div className="p-4 flex flex-col gap-3 text-sm">
                    <p className="rounded-lg bg-[#FAFAFF] border border-[#ECE9F8] p-3 leading-[22px]">We collect surplus food from supermarkets and give free food parcels to families and older people in north Leeds who are struggling to afford groceries.</p>
                    <div className="flex flex-wrap gap-2"><Button size="sm" variant="primary" onClick={() => { setText("We collect surplus food from supermarkets and give free food parcels to families and older people in north Leeds who are struggling to afford groceries."); setHelp(false); }}>Use this</Button><Button size="sm">Make it shorter</Button><Button size="sm">Try again</Button></div>
                    <p className="text-xs text-faint">You can change it afterwards. Sarah checks every answer.</p>
                  </div>
                </div>
              )}
            </fieldset>
            <fieldset className="flex flex-col gap-2.5" disabled={readOnly}>
              <legend className="mb-1"><span className="block text-[17px] font-semibold">Who will benefit?</span><span className="text-sm text-muted">Choose all that apply.</span></legend>
              <ChoiceTiles multi initial={["Families on low incomes", "Older people"]} options={[{ label: "Families on low incomes" }, { label: "Older people" }, { label: "Refugees and asylum seekers" }, { label: "Someone else", sub: "Tell us who" }]} />
            </fieldset>
            <fieldset className="flex flex-col gap-2.5" disabled={readOnly}>
              <legend className="mb-1 text-[17px] font-semibold">Where will you work?</legend>
              <ChoiceTiles cols={3} initial={["Our local area"]} options={[{ label: "Our local area", sub: "Leeds and nearby" }, { label: "Across the UK" }, { label: "UK and overseas" }]} />
            </fieldset>
          </section>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-[13px] text-muted"><span className="size-4 rounded-full bg-ok flex items-center justify-center"><Check className="size-2.5 text-white" strokeWidth={3} /></span>Saved automatically</span>
            <div className="flex gap-2"><Button>Back</Button><Button variant="primary" href="/portal/application/review">Save and continue →</Button></div>
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <section className="bg-white border border-line rounded-card shadow-card p-4 flex flex-col gap-2.5">
            <div className="flex items-center gap-2.5"><Avatar name="Sarah Ahmed" color="#6D5BD0" size={32} /><p className="text-[13px] font-semibold">Why we ask</p></div>
            <p className="text-sm text-muted">The Commission needs to see that your charity helps the public, not a private group. Plain words are best; we&apos;ll do the legal wording.</p>
          </section>
          <GradientCard>
            <span className="text-xs font-semibold uppercase tracking-[.08em] text-purple">Our recommendation so far</span>
            <p className="text-lg font-semibold">CIO (Foundation model)</p>
            <p className="text-sm text-muted">Simple to run, protects trustees personally, and suits a local charity with a small board. We&apos;ll confirm it with you.</p>
          </GradientCard>
        </div>
      </div>
    </>
  );
}
