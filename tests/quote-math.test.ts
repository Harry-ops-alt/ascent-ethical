import { test } from "node:test";
import assert from "node:assert/strict";
import { registrationTotal, scheduleAmounts, standardPlan, toPence, totals, pounds } from "../lib/quote-math.ts";

const lines = [
  { description: "CIO registration", quantity: 1, unitPence: 195000, registration: true },
  { description: "Gift Aid set-up", quantity: 1, unitPence: 25000 },
];

test("totals add up and a discount can't go below zero", () => {
  assert.deepEqual(totals(lines, 0), { subtotal: 220000, discount: 0, total: 220000, discountPercent: 0 });
  assert.equal(totals(lines, 22000).total, 198000);
  assert.equal(totals(lines, 22000).discountPercent, 10);
  assert.equal(totals(lines, 999999).total, 0);
  assert.equal(totals(lines, -500).discount, 0);
});

test("the instalments always add up to the total, to the penny", () => {
  for (const total of [100, 99999, 198001, 333333, 1]) {
    for (const plan of [standardPlan(30, "signoff_submission"), standardPlan(25, "monthly", 3), standardPlan(33, "monthly", 7), standardPlan(100, "submission")]) {
      const s = scheduleAmounts(total, plan);
      assert.equal(s.reduce((n, x) => n + x.amountPence, 0), total, `${total} over ${plan.length}`);
      assert.ok(s.every((x) => x.amountPence >= 0));
    }
  }
});

test("standard plans", () => {
  const p = scheduleAmounts(200000, standardPlan(30, "signoff_submission"));
  assert.deepEqual(p.map((x) => [x.label, x.amountPence]), [["Deposit", 60000], ["At compliance sign-off", 70000], ["On submission to the regulator", 70000]]);
  assert.equal(standardPlan(100, "monthly").length, 1);
  assert.equal(standardPlan(0, "submission")[0]!.due, "submission");
});

test("the discount is shared between registration and other services", () => {
  assert.equal(registrationTotal(lines, 0), 195000);
  assert.equal(registrationTotal(lines, 22000), 195000 - 19500);
});

test("prices typed by people", () => {
  assert.equal(toPence("1,250.50"), 125050);
  assert.equal(toPence("£1950"), 195000);
  assert.equal(toPence("12.345"), null);
  assert.equal(toPence("abc"), null);
  assert.equal(pounds(195000), "£1,950");
  assert.equal(pounds(125050), "£1,250.50");
});
