import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanSetting, settingForms } from "../lib/settings-schema.ts";

test("only known fields are saved, with the right types", () => {
  const v = cleanSetting(settingForms.quotes, { valid_days: "14", deposit_percent: "30", pay_card: true, pay_direct_debit: "false", milestones: "submission", sneaky: "x" });
  assert.deepEqual(v, { valid_days: 14, deposit_percent: 30, milestones: "submission", pay_card: true, pay_direct_debit: false, pay_bank_transfer: false, pay_instalments: false });
});

test("numbers outside their range are refused", () => {
  assert.throws(() => cleanSetting(settingForms.quotes, { deposit_percent: "150" }), /between 0 and 100/);
  assert.throws(() => cleanSetting(settingForms.retention, { accounting_records_years: "3" }), /between 6 and 20/);
});

test("a choice that isn't one of the options is ignored", () => {
  assert.equal(cleanSetting(settingForms.approvals, { refund: "anyone" }).refund, undefined);
});

test("fixed rules can't be changed through the form", () => {
  const v = cleanSetting(settingForms.commission, { _clawback: "never", rate_percent: "15" });
  assert.equal(v._clawback, undefined);
  assert.equal(v.rate_percent, 15);
});

test("every editable settings page has at least one editor", () => {
  for (const f of Object.values(settingForms)) assert.ok(f.editors.length > 0, f.key);
});
