"use client";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check, Plus, Send, Trash2 } from "lucide-react";
import { Chip, Field, Input, Select, Textarea, cx } from "@/components/ui";
import { toast } from "@/components/toaster";
import { dueWords, pounds, scheduleAmounts, standardPlan, toPence, totals } from "@/lib/quote-math";
import type { Quote, QuoteDefaults } from "@/lib/server/quotes";
import { approveDiscount, saveQuote, sendQuote, withdrawQuote, type DraftInput } from "@/lib/server/quote-actions";

export type CatalogueOption = { id: string; name: string; kind: "registration" | "setup"; pence: number | null; note: string | null };
type Line = { key: string; description: string; quantity: string; price: string; catalogueId: string | null; registration: boolean };

const statusWords: Record<string, [string, "mute" | "info" | "warn" | "ok" | "bad"]> = { draft: ["Draft, not sent", "mute"], sent: ["Sent, not opened yet", "info"], opened: ["Opened by the client", "warn"], accepted: ["Accepted", "ok"], expired: ["Expired", "bad"] };
let n = 0;
const key = () => `l${++n}`;
const fromPence = (p: number | null | undefined) => (p == null ? "" : (p / 100).toFixed(p % 100 ? 2 : 0));
const date = (d: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" }).format(new Date(d));

export function QuoteBuilder({ app, quote, catalogue, defaults, recipient, joined, role }: {
  app: { id: string; org: string; structure: string; regulator: string; isCompany: boolean; package: string | null };
  quote: Quote | null; catalogue: CatalogueOption[]; defaults: QuoteDefaults; recipient: string | null; joined: boolean; role: string | null;
}) {
  const router = useRouter();
  const [pending, run] = useTransition();
  const reg = catalogue.find((c) => c.kind === "registration" && /registration/i.test(c.name));
  const ch = catalogue.find((c) => /companies house/i.test(c.name));
  const startLines: Line[] = quote
    ? quote.lines.map((l) => ({ key: key(), description: l.description, quantity: String(l.quantity), price: fromPence(l.unitPence), catalogueId: l.catalogueId ?? null, registration: !!l.registration }))
    : [
        { key: key(), description: `${app.structure} registration with the ${app.regulator}`, quantity: "1", price: fromPence(reg?.pence), catalogueId: reg?.id ?? null, registration: true },
        ...(app.isCompany && ch ? [{ key: key(), description: ch.name, quantity: "1", price: fromPence(ch.pence), catalogueId: ch.id, registration: true }] : []),
      ];
  const plan0 = quote?.plan ?? [];
  const deposit0 = plan0.find((p) => p.due === "on_accept")?.percent ?? defaults.depositPercent;
  const after0 = plan0.some((p) => p.due === "monthly") ? "monthly" : plan0.some((p) => p.due === "compliance_signoff") ? "signoff_submission" : plan0.length ? "submission" : defaults.after;
  const [lines, setLines] = useState<Line[]>(startLines);
  const [discount, setDiscount] = useState(fromPence(quote?.discountPence ?? 0));
  const [deposit, setDeposit] = useState(String(deposit0));
  const [after, setAfter] = useState<DraftInput["after"]>(after0);
  const [months, setMonths] = useState(String(plan0.filter((p) => p.due === "monthly").length || 3));
  const [validDays, setValidDays] = useState(String(defaults.validDays));
  const [note, setNote] = useState(quote?.note ?? `Thanks for talking to us. As promised, here's your fixed price to register ${app.org}.`);
  const [dirty, setDirty] = useState(!quote);
  const edit = <T,>(fn: (v: T) => void) => (v: T) => { fn(v); setDirty(true); };

  const parsed = lines.map((l) => ({ description: l.description, quantity: Math.max(1, Number(l.quantity) || 1), unitPence: toPence(l.price) ?? 0, registration: l.registration }));
  const t = totals(parsed, toPence(discount || "0") ?? 0);
  const schedule = useMemo(() => scheduleAmounts(t.total, standardPlan(Number(deposit) || 0, after, Number(months) || 3)), [t.total, deposit, after, months]);
  const accepted = quote?.status === "accepted";
  const needsApproval = t.discountPercent > 10 && !quote?.discountApprovedBy && role !== "super_admin";
  const addable = catalogue.filter((c) => !lines.some((l) => l.catalogueId === c.id) && c.kind === "setup");

  const draft = (): DraftInput => ({
    lines: lines.map((l) => ({ description: l.description, quantity: Math.max(1, Math.round(Number(l.quantity) || 1)), unitPence: toPence(l.price) ?? -1, catalogueId: l.catalogueId, registration: l.registration })),
    discountPence: toPence(discount || "0") ?? 0, depositPercent: Number(deposit) || 0, after, months: Number(months) || 3, validDays: Number(validDays) || defaults.validDays, note,
  });
  const save = () => run(async () => { const r = await saveQuote(app.id, draft()); toast(r.message, r.ok ? "ok" : "info"); if (r.ok) { setDirty(false); router.refresh(); } });
  const send = () => run(async () => {
    if (dirty || !quote || quote.status !== "draft") { const r = await saveQuote(app.id, draft()); if (!r.ok) { toast(r.message, "info"); return; } setDirty(false); const s = await sendQuote(app.id, r.id!); toast(s.message, s.ok ? "ok" : "info"); router.refresh(); return; }
    const s = await sendQuote(app.id, quote.id); toast(s.message, s.ok ? "ok" : "info"); router.refresh();
  });

  return (
    <div className="grid grid-cols-1 [&>*]:min-w-0 lg:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
      <div className="flex flex-col gap-5">
        {quote && (
          <section className="bg-white border border-line rounded-card shadow-card p-4 flex flex-wrap items-center gap-3">
            <span className="font-semibold">{quote.ref}</span><Chip tone={statusWords[quote.status]?.[1] ?? "mute"} dot>{statusWords[quote.status]?.[0] ?? quote.status}</Chip>
            <span className="text-[13px] text-muted">{[quote.sentAt && `Sent ${date(quote.sentAt)}`, quote.openedAt && `opened ${date(quote.openedAt)}`, joined ? "client has joined the portal" : "client not in the portal yet", quote.acceptedAt && `accepted ${date(quote.acceptedAt)}`].filter(Boolean).join(" · ")}</span>
            {["sent", "opened", "expired"].includes(quote.status) && <button disabled={pending} onClick={() => run(async () => { const r = await withdrawQuote(app.id, quote.id); toast(r.message, r.ok ? "ok" : "info"); router.refresh(); })} className="ml-auto text-[13px] font-semibold text-navy">Edit and resend</button>}
          </section>
        )}
        {accepted && <p className="rounded-card bg-ok-bg text-ok px-4 py-3 text-sm font-semibold flex gap-2 items-center"><Check className="size-4" />Accepted. The registration fee is fixed and can&apos;t go up. Invoices are on the Payments tab.</p>}
        <fieldset disabled={accepted || (quote ? quote.status !== "draft" : false)} className="contents">
          <section className="bg-white border border-line rounded-card shadow-card overflow-hidden">
            <div className="px-5 py-4 border-b border-line flex justify-between items-center"><h2 className="text-[15px] font-semibold">What&apos;s included</h2><span className="text-xs text-faint">Placeholder prices until the partners agree them</span></div>
            {lines.map((l, i) => (
              <div key={l.key} className="px-5 py-3.5 border-t first:border-t-0 border-line grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_70px_130px_auto] gap-2.5 items-end">
                <Field label={i === 0 ? "Description" : ""}><Input value={l.description} onChange={(e) => edit(setLines)(lines.map((x) => (x.key === l.key ? { ...x, description: e.target.value } : x)))} aria-label="Description" /></Field>
                <div className="max-sm:hidden"><Field label={i === 0 ? "Qty" : ""}><Input value={l.quantity} inputMode="numeric" onChange={(e) => edit(setLines)(lines.map((x) => (x.key === l.key ? { ...x, quantity: e.target.value } : x)))} aria-label="Quantity" /></Field></div>
                <Field label={i === 0 ? "Price (£)" : ""} error={l.price && toPence(l.price) === null ? "Check" : undefined}><Input value={l.price} inputMode="decimal" placeholder={l.registration ? "1,500 to 3,000" : ""} onChange={(e) => edit(setLines)(lines.map((x) => (x.key === l.key ? { ...x, price: e.target.value } : x)))} aria-label="Price in pounds" /></Field>
                <button type="button" aria-label={`Remove ${l.description}`} onClick={() => edit(setLines)(lines.filter((x) => x.key !== l.key))} className="h-11 w-10 flex items-center justify-center text-faint hover:text-bad"><Trash2 className="size-4" /></button>
                {l.registration && <p className="col-span-full text-xs text-muted -mt-1">Registration fee: fixed once accepted, and the part partner commission is paid on.</p>}
              </div>
            ))}
            <div className="px-5 py-3.5 border-t border-line flex flex-wrap gap-2 items-center">
              <Select aria-label="Add a set-up service" value="" onChange={(e) => { const c = catalogue.find((x) => x.id === e.target.value); if (c) edit(setLines)([...lines, { key: key(), description: c.name, quantity: "1", price: fromPence(c.pence), catalogueId: c.id, registration: false }]); }}
                options={[{ value: "", label: "+ Add a set-up service" }, ...addable.map((c) => ({ value: c.id, label: `${c.name}${c.pence ? ` (${pounds(c.pence)})` : ""}` }))]} className="!w-auto !h-9" />
              <button type="button" onClick={() => edit(setLines)([...lines, { key: key(), description: "", quantity: "1", price: "", catalogueId: null, registration: false }])} className="h-9 px-3 rounded-lg border border-line text-sm font-semibold inline-flex items-center gap-1.5"><Plus className="size-4" />Custom line</button>
              {!lines.some((l) => l.registration) && reg && <button type="button" onClick={() => edit(setLines)([{ key: key(), description: `${app.structure} registration with the ${app.regulator}`, quantity: "1", price: "", catalogueId: reg.id, registration: true }, ...lines])} className="h-9 px-3 rounded-lg border border-line text-sm font-semibold">Add registration fee</button>}
            </div>
          </section>
          <section className="bg-white border border-line rounded-card shadow-card p-5 grid sm:grid-cols-2 gap-4">
            <Field label="Discount (£)" help={t.discount ? `${t.discountPercent.toFixed(1)}% off${t.discountPercent > 10 ? ". Over 10% needs a Super Admin" : ""}` : "Optional"}><Input value={discount} inputMode="decimal" onChange={(e) => edit(setDiscount)(e.target.value)} /></Field>
            <Field label="Valid for (days)"><Input value={validDays} inputMode="numeric" onChange={(e) => edit(setValidDays)(e.target.value)} /></Field>
            <Field label="Deposit (%)" help="Proposed default until the partners agree it"><Input value={deposit} inputMode="numeric" onChange={(e) => edit(setDeposit)(e.target.value)} /></Field>
            <Field label="Then"><Select value={after} onChange={(e) => edit(setAfter)(e.target.value as DraftInput["after"])} options={[{ value: "signoff_submission", label: "Half at compliance sign-off, half on submission" }, { value: "submission", label: "All on submission" }, { value: "monthly", label: "Monthly instalments" }]} /></Field>
            {after === "monthly" && <Field label="Number of months"><Input value={months} inputMode="numeric" onChange={(e) => edit(setMonths)(e.target.value)} /></Field>}
            <div className="sm:col-span-2"><Field label="Personal message" help="Goes at the top of the email"><Textarea rows={3} value={note} onChange={(e) => edit(setNote)(e.target.value)} /></Field></div>
          </section>
        </fieldset>
      </div>
      <section className="bg-white border border-line rounded-card shadow-card p-5 flex flex-col gap-3.5 lg:sticky lg:top-6">
        <h2 className="text-base font-semibold">Summary</h2>
        <div className="flex justify-between text-sm"><span className="text-muted">Subtotal</span><span className="tabular">{pounds(t.subtotal)}</span></div>
        {t.discount > 0 && <div className="flex justify-between text-sm"><span className="text-muted">Discount</span><span className="tabular">−{pounds(t.discount)}</span></div>}
        <div className="flex justify-between font-semibold pt-2 border-t border-line"><span>Total, fixed</span><span className="tabular text-lg">{pounds(t.total)}</span></div>
        <p className="text-xs text-faint">VAT: how prices show on quotes is still to agree with the accountant.</p>
        <div className="flex flex-col gap-1.5 pt-2 border-t border-line">
          <p className="text-sm font-semibold">Payment plan</p>
          {schedule.map((p, i) => <div key={i} className="flex justify-between gap-3 text-sm"><span className="text-muted">{p.due === "on_accept" ? "Deposit, when they accept" : p.due === "monthly" ? p.label : dueWords[p.due]}</span><span className="tabular whitespace-nowrap">{pounds(p.amountPence)}</span></div>)}
        </div>
        {needsApproval && (
          <p className="flex gap-2 items-start rounded-[10px] bg-warn-bg text-[#6B4A00] px-3 py-2.5 text-[13px]"><AlertTriangle className="size-4 flex-none mt-0.5" />This discount is over 10%. Save the draft, then a Super Admin approves it before it can be sent.</p>
        )}
        {quote?.status === "draft" && t.discountPercent > 10 && !quote.discountApprovedBy && role === "super_admin" && !dirty && <button disabled={pending} onClick={() => run(async () => { const r = await approveDiscount(app.id, quote.id); toast(r.message, r.ok ? "ok" : "info"); router.refresh(); })} className="h-10 rounded-[10px] border border-line text-sm font-semibold">Approve the discount</button>}
        {!accepted && (!quote || quote.status === "draft") && (
          <div className="flex flex-col gap-2 pt-2 border-t border-line">
            <p className="text-[13px] text-muted">{recipient ? <>Sends to <strong className="text-ink break-all">{recipient}</strong>{joined ? "." : ", with their portal invite in the same email."}</> : "Add the client's email address on the application first."}</p>
            <button disabled={pending || !recipient || needsApproval} onClick={send} className="h-11 rounded-[10px] bg-navy text-white font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50"><Send className="size-4" />{pending ? "Working…" : joined ? "Send quote" : "Send quote and invite"}</button>
            <button disabled={pending || !dirty} onClick={save} className={cx("h-10 rounded-[10px] border border-line text-sm font-semibold disabled:opacity-40")}>Save draft</button>
          </div>
        )}
      </section>
    </div>
  );
}
