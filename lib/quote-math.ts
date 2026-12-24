/**
 * Quote and payment-schedule maths, in whole pence. Pure, so every rule has a test.
 * Rounding: each instalment is rounded down to the penny and the last one takes what's left,
 * so the instalments always add up to the total exactly.
 */
export type QuoteLine = { description: string; quantity: number; unitPence: number; catalogueId?: string | null; registration?: boolean };
export type DueEvent = "on_accept" | "compliance_signoff" | "submission" | "registration" | "monthly";
export type Instalment = { label: string; percent: number; due: DueEvent; month?: number };
export type ScheduledAmount = Instalment & { amountPence: number };

export const lineTotal = (l: QuoteLine) => Math.max(0, Math.round(l.quantity)) * Math.max(0, Math.round(l.unitPence));
export const subtotal = (lines: QuoteLine[]) => lines.reduce((n, l) => n + lineTotal(l), 0);

/** Discount can't take the total below zero. */
export function totals(lines: QuoteLine[], discountPence: number) {
  const sub = subtotal(lines);
  const discount = Math.min(Math.max(0, Math.round(discountPence)), sub);
  return { subtotal: sub, discount, total: sub - discount, discountPercent: sub ? (discount / sub) * 100 : 0 };
}

/** The registration part of the fee: what our "fixed fee" guarantee and partner commission apply to. */
export function registrationTotal(lines: QuoteLine[], discountPence: number) {
  const { subtotal: sub, discount } = totals(lines, discountPence);
  const reg = lines.filter((l) => l.registration).reduce((n, l) => n + lineTotal(l), 0);
  if (!sub) return 0;
  // The discount is shared out in proportion, so the registration part is never over-stated.
  return reg - Math.round((discount * reg) / sub);
}

export function scheduleAmounts(totalPence: number, plan: Instalment[]): ScheduledAmount[] {
  if (!plan.length) return [];
  const pctSum = plan.reduce((n, p) => n + p.percent, 0);
  let used = 0;
  return plan.map((p, i) => {
    const amount = i === plan.length - 1 ? totalPence - used : Math.floor((totalPence * p.percent) / pctSum);
    used += amount;
    return { ...p, amountPence: amount };
  });
}

/** Standard plans, from Settings → Quotes (deposit % and what follows it). */
export function standardPlan(depositPercent: number, after: "signoff_submission" | "submission" | "monthly", months = 3): Instalment[] {
  const d = Math.min(100, Math.max(0, Math.round(depositPercent)));
  const rest = 100 - d;
  const deposit: Instalment[] = d ? [{ label: "Deposit", percent: d, due: "on_accept" }] : [];
  if (!rest) return deposit;
  if (after === "submission") return [...deposit, { label: "On submission to the regulator", percent: rest, due: "submission" }];
  if (after === "monthly") {
    const n = Math.max(1, Math.min(12, months));
    return [...deposit, ...Array.from({ length: n }, (_, i) => ({ label: `Instalment ${i + 1} of ${n}`, percent: rest / n, due: "monthly" as const, month: i + 1 }))];
  }
  return [...deposit, { label: "At compliance sign-off", percent: rest / 2, due: "compliance_signoff" }, { label: "On submission to the regulator", percent: rest / 2, due: "submission" }];
}

export const dueWords: Record<DueEvent, string> = {
  on_accept: "When you accept",
  compliance_signoff: "When our compliance team signs off your application",
  submission: "When we submit to the regulator",
  registration: "When you're registered",
  monthly: "Monthly",
};

export const pounds = (pence: number) => `£${(pence / 100).toLocaleString("en-GB", { minimumFractionDigits: pence % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;

/** Turns "1,250.50" or "£1250" into pence. Null when it isn't a price. */
export function toPence(input: string): number | null {
  const t = input.trim().replace(/[£,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  return Math.round(Number(t) * 100);
}
