"use client";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check, Search } from "lucide-react";
import { Crumbs, Field, Input, KeyValue, PageHead, Select, Textarea, cx } from "@/components/ui";
import { toast } from "@/components/toaster";
import { contactRoles, defaultStructure, incomeBands, jurisdictions, packages, structureNames, structuresFor, type Jur } from "@/lib/application-options";
import { createApplication, findDuplicates, type Duplicate, type NewApplication } from "./actions";

export type WizardStart = {
  leadId: string | null; leadLabel: string | null;
  firstName: string; lastName: string; email: string; phone: string;
  charityName: string; jurisdiction: string; about: string; partnerId: string | null; notes: string; caseManagerId: string;
};
type Manager = { id: string; name: string; role: string; active: number };
type Partner = { id: string; name: string; rate: number };

const W = ["Client", "Charity", "Package", "Team"];

function Tiles<T extends string>({ value, onChange, options, cols = 2 }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; sub?: string }[]; cols?: 2 | 3 }) {
  return (
    <div role="radiogroup" className={cx("grid gap-2.5", cols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
      {options.map((o) => (
        <button type="button" role="radio" aria-checked={value === o.value} key={o.value} onClick={() => onChange(o.value)} className={cx("text-left rounded-xl p-3.5 flex gap-3 items-start", value === o.value ? "border-[1.5px] border-navy bg-tint-2" : "border border-line")}>
          <span className={cx("mt-0.5 size-[18px] rounded-full flex-none", value === o.value ? "border-[5px] border-navy" : "border-[1.5px] border-[#C3C7D4]")} />
          <span><span className="block font-semibold text-[15px]">{o.label}</span>{o.sub && <span className="block text-[13px] text-muted">{o.sub}</span>}</span>
        </button>
      ))}
    </div>
  );
}

export function LiveWizard({ start, managers, partners }: { start: WizardStart; managers: Manager[]; partners: Partner[] }) {
  const router = useRouter();
  const [s, setS] = useState(0);
  const [pending, run] = useTransition();
  const [error, setError] = useState("");
  const [dupes, setDupes] = useState<Duplicate[] | null>(null);
  const jur0 = (jurisdictions.some((j) => j.value === start.jurisdiction) ? start.jurisdiction : "england_wales") as Jur;
  const [a, setA] = useState<NewApplication>({
    leadId: start.leadId, firstName: start.firstName, lastName: start.lastName, email: start.email, phone: start.phone, contactRole: "chair",
    partnerId: start.partnerId, charityName: start.charityName, jurisdiction: jur0, structure: defaultStructure(jur0), incomeBand: "", purpose: start.about,
    package: "Registration only", caseManagerId: start.caseManagerId, priority: "normal", deadlineNote: "", note: start.notes,
  });
  const set = <K extends keyof NewApplication>(k: K, v: NewApplication[K]) => setA((x) => ({ ...x, [k]: v }));
  const jur = a.jurisdiction as Jur;

  // Check for duplicates once the email and charity name have settled.
  useEffect(() => {
    if (!a.email.includes("@") && a.charityName.trim().length < 3) return;
    const t = setTimeout(() => { findDuplicates(a.email, a.charityName).then(setDupes).catch(() => setDupes(null)); }, 500);
    return () => clearTimeout(t);
  }, [a.email, a.charityName]);

  const manager = managers.find((m) => m.id === a.caseManagerId);
  const partner = partners.find((p) => p.id === a.partnerId);
  const summary = useMemo(() => [
    ["Client", `${a.firstName} ${a.lastName}`.trim() || "Not yet"], ["Charity", a.charityName || "Not yet"],
    ["Regulator", jurisdictions.find((j) => j.value === jur)?.label ?? ""], ["Structure", structureNames[a.structure as keyof typeof structureNames]?.label ?? ""],
    ["Package", a.package], ["Case manager", manager?.name ?? "Not yet"], ["Referred by", partner?.name ?? "Nobody"],
  ] as [string, string][], [a, jur, manager, partner]);

  const create = () => run(async () => {
    setError("");
    const r = await createApplication(a);
    if (!r.ok) { setError(r.message); if (r.step !== undefined) setS(r.step); return; }
    toast(`${r.ref ?? "Application"} created.`, "ok");
    router.push(r.visible ? `/admin/applications/${r.id}` : "/admin/applications");
  });

  return (
    <>
      <Crumbs items={[{ label: "Applications", href: "/admin/applications" }, { label: "New application" }]} />
      <PageHead title="New application" sub="Set up the client, the charity and who looks after them. Takes about 3 minutes." />
      <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[220px_minmax(0,1fr)_280px] gap-5 items-start">
        <nav aria-label="Steps" className="hidden lg:flex flex-col gap-1 bg-white border border-line rounded-card shadow-card p-2">
          {W.map((t, i) => <button key={t} onClick={() => setS(i)} aria-current={s === i ? "step" : undefined} className={cx("flex gap-3 items-center px-3 py-2.5 rounded-[10px] text-left", s === i && "bg-tint")}><span className={cx("size-[26px] rounded-full flex items-center justify-center text-[13px] font-semibold flex-none", s > i ? "bg-ok text-white" : s === i ? "bg-navy text-white" : "bg-soft text-muted")}>{s > i ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}</span><span className="text-sm font-semibold">{t}</span></button>)}
        </nav>
        <section className="bg-white border border-line rounded-card shadow-card p-5 sm:p-6 flex flex-col gap-5">
          <p className="lg:hidden text-[13px] text-muted">Step {s + 1} of 4 · {W[s]}</p>
          {error && <p role="alert" className="flex gap-2.5 items-center px-3.5 py-3 rounded-[10px] bg-bad-bg text-sm text-bad"><AlertTriangle className="size-4" />{error}</p>}
          {s === 0 && <>
            <h2 className="text-xl font-semibold">Who is the client?</h2>
            {start.leadLabel && <p className="flex gap-2.5 items-center px-3.5 py-3 rounded-[10px] bg-ok-bg text-sm text-[#1E5E3F]"><Check className="size-4 text-ok" strokeWidth={2.6} />Filled in from enquiry: {start.leadLabel}</p>}
            <div className="grid sm:grid-cols-2 gap-3.5">
              <Field label="First name"><Input value={a.firstName} onChange={(e) => set("firstName", e.target.value)} autoComplete="off" /></Field>
              <Field label="Last name"><Input value={a.lastName} onChange={(e) => set("lastName", e.target.value)} autoComplete="off" /></Field>
              <Field label="Email" help="We'll send the portal invite here"><Input type="email" value={a.email} onChange={(e) => set("email", e.target.value)} autoComplete="off" /></Field>
              <Field label="Mobile" help="For calls and text reminders"><Input type="tel" value={a.phone} onChange={(e) => set("phone", e.target.value)} autoComplete="off" /></Field>
            </div>
            <Field label="Their role"><Select value={a.contactRole} onChange={(e) => set("contactRole", e.target.value)} options={contactRoles} /></Field>
            <Field label="Referred by a partner?" help={partner ? `Commission of ${partner.rate}% will be tracked for this partner` : "Partner commission only applies to registration work"}>
              <Select value={a.partnerId ?? ""} onChange={(e) => set("partnerId", e.target.value || null)} options={[{ value: "", label: "No partner" }, ...partners.map((p) => ({ value: p.id, label: p.name }))]} />
            </Field>
          </>}
          {s === 1 && <>
            <h2 className="text-xl font-semibold">About the charity</h2>
            <Field label="Proposed charity name" help="The regulator name check comes later. Companies House checks arrive in Sprint 9."><Input value={a.charityName} onChange={(e) => set("charityName", e.target.value)} autoComplete="off" /></Field>
            <div><p className="text-sm font-semibold mb-2">Where will it be registered?</p><Tiles cols={3} value={jur} onChange={(v) => setA((x) => ({ ...x, jurisdiction: v, structure: structuresFor[v].includes(x.structure as never) ? x.structure : defaultStructure(v) }))} options={jurisdictions} /></div>
            <div><p className="text-sm font-semibold mb-2">Structure</p><Tiles value={a.structure} onChange={(v) => set("structure", v)} options={structuresFor[jur].map((k, i) => ({ value: k, label: structureNames[k].label, sub: `${structureNames[k].sub}${i === 0 ? ". Usual choice" : ""}` }))} />
              {jur === "northern_ireland" && <p className="mt-2 text-[13px] text-muted">CIOs aren&apos;t offered in Northern Ireland until Compliance confirms they&apos;re available.</p>}
            </div>
            <div className="grid sm:grid-cols-2 gap-3.5">
              <Field label="Expected yearly income"><Select value={a.incomeBand} onChange={(e) => set("incomeBand", e.target.value)} options={[{ value: "", label: "Choose one" }, ...incomeBands]} /></Field>
            </div>
            <Field label="What the charity will do" help="Rough is fine. The client fills in the detail later."><Textarea rows={3} value={a.purpose} onChange={(e) => set("purpose", e.target.value)} /></Field>
          </>}
          {s === 2 && <>
            <h2 className="text-xl font-semibold">Package</h2>
            <Tiles value={a.package} onChange={(v) => set("package", v)} options={packages.map((p) => ({ value: p.value, label: p.value, sub: p.sub }))} />
            <p className="text-[13px] text-muted">The quote with prices and a payment plan is built in the next step, once this application exists. Nothing is sent to the client yet.</p>
          </>}
          {s === 3 && <>
            <h2 className="text-xl font-semibold">Who&apos;s looking after them?</h2>
            <Field label="Case manager" help="Their named contact from now until registration">
              <Select value={a.caseManagerId} onChange={(e) => set("caseManagerId", e.target.value)} options={managers.map((m) => ({ value: m.id, label: `${m.name} (${m.role}, ${m.active} active)` }))} />
            </Field>
            <div><p className="text-sm font-semibold mb-2">Priority</p><Tiles value={a.priority} onChange={(v) => set("priority", v)} options={[{ value: "normal", label: "Normal", sub: "Standard service levels" }, { value: "deadline", label: "Deadline", sub: "They need a charity number by a date" }]} /></div>
            {a.priority === "deadline" && <Field label="What's the deadline?"><Input value={a.deadlineNote} onChange={(e) => set("deadlineNote", e.target.value)} placeholder="For example funder needs a number by April" /></Field>}
            <Field label="Internal note" help="Only staff see this"><Textarea rows={4} value={a.note} onChange={(e) => set("note", e.target.value)} placeholder="For example youth work: check the safeguarding policy early." /></Field>
          </>}
          {dupes && dupes.length > 0 && (s === 0 || s === 1) && (
            <div role="status" className="flex gap-2.5 items-start px-3.5 py-3 rounded-[10px] bg-warn-bg text-sm text-[#6B4A00]"><AlertTriangle className="size-4 mt-0.5 flex-none" />
              <div><p className="font-semibold">This might already be a client</p><ul className="mt-1 list-disc pl-4">{dupes.map((d) => <li key={d.name + d.why}>{d.name}{d.ref ? ` (${d.ref})` : ""}: {d.why}</li>)}</ul><p className="mt-1">Check before carrying on. You can still create it if it&apos;s different.</p></div>
            </div>
          )}
          {dupes && dupes.length === 0 && (s === 0 || s === 1) && <p className="flex gap-2.5 items-center px-3.5 py-3 rounded-[10px] bg-ok-bg text-sm text-[#1E5E3F]"><Search className="size-4" />No existing client with this email or charity name.</p>}
          <div className="flex justify-between items-center gap-3 pt-4 border-t border-line">
            <button onClick={() => setS(Math.max(0, s - 1))} disabled={s === 0} className="h-10 px-4 rounded-[10px] border border-line shadow-card text-sm font-semibold disabled:opacity-40">Back</button>
            <span className="hidden sm:inline text-[13px] text-faint">Step {s + 1} of 4</span>
            {s < 3 ? <button onClick={() => setS(s + 1)} className="h-10 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold">Continue</button>
              : <button onClick={create} disabled={pending} className="h-10 px-4 rounded-[10px] bg-navy text-white text-sm font-semibold disabled:opacity-50">{pending ? "Creating…" : "Create application"}</button>}
          </div>
        </section>
        <section className="hidden lg:flex bg-white border border-line rounded-card shadow-card p-4 flex-col gap-3 sticky top-6">
          <h3 className="text-[15px] font-semibold">Summary</h3>
          <KeyValue rows={summary} />
          <p className="text-xs text-faint">Nothing is sent to the client until you send the quote and invite.</p>
        </section>
      </div>
    </>
  );
}
