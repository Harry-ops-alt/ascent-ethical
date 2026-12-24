/**
 * Settings that are saved for real. Each page maps to one row in the `settings` table (stored as JSON),
 * and this file says which fields it has. Adding a field here is all it takes to make it editable.
 */
import type { StaffRole } from "./permissions";

export type FieldDef =
  | { name: string; label: string; type: "text" | "email" | "tel"; help?: string; proposed?: boolean; placeholder?: string }
  | { name: string; label: string; type: "textarea"; help?: string; proposed?: boolean }
  | { name: string; label: string; type: "number"; unit?: string; min?: number; max?: number; help?: string; proposed?: boolean }
  | { name: string; label: string; type: "select"; options: { value: string; label: string }[]; help?: string; proposed?: boolean }
  | { name: string; label: string; type: "toggle"; help?: string; proposed?: boolean }
  | { name: string; label: string; type: "fixed"; value: string; help?: string };

export type SettingForm = {
  /** Row key in the settings table. */
  key: string;
  /** Who can change it. The database enforces the same list. */
  editors: StaffRole[];
  intro?: string;
  groups: { title: string; sub?: string; fields: FieldDef[] }[];
};

export const settingForms: Record<string, SettingForm> = {
  company: {
    key: "company", editors: ["super_admin"],
    groups: [
      { title: "The company", sub: "Shown on quotes, invoices, emails and the website footer.", fields: [
        { name: "registered_name", label: "Registered name", type: "text" },
        { name: "company_number", label: "Company number", type: "text" },
        { name: "vat_number", label: "VAT number", type: "text", placeholder: "Leave empty if not VAT registered" },
        { name: "ico_number", label: "ICO registration number", type: "text", help: "Businesses that process personal data must pay the ICO fee unless exempt. Check at ico.org.uk/fee-checker." },
        { name: "registered_office", label: "Registered office", type: "textarea" },
      ] },
      { title: "Contact details", fields: [
        { name: "trading_name", label: "Trading name", type: "text" },
        { name: "phone", label: "Phone", type: "tel" },
        { name: "client_email", label: "Email for clients", type: "email" },
        { name: "not_offered", label: "What we don't do (shown on the site and in the terms)", type: "text" },
      ] },
      { title: "Bank details for transfers", sub: "Shown to clients who pay by bank transfer. Use the business account in Ascent Ethical Ltd's name.", fields: [
        { name: "bank_account_name", label: "Account name", type: "text", proposed: true },
        { name: "bank_sort_code", label: "Sort code", type: "text", placeholder: "00-00-00", proposed: true },
        { name: "bank_account_number", label: "Account number", type: "text", placeholder: "8 digits", proposed: true },
      ] },
    ],
  },
  quotes: {
    key: "quote_defaults", editors: ["super_admin", "finance"],
    intro: "Quote validity (14 days) and the 3-day reminder are from the PRD. The deposit split and which payment plans we offer are still to agree.",
    groups: [
      { title: "Defaults for new quotes", sub: "Staff can change these on each quote.", fields: [
        { name: "valid_days", label: "Quote valid for", type: "number", unit: "days", min: 1, max: 90 },
        { name: "reminder_after_days", label: "Reminder if not opened after", type: "number", unit: "days", min: 1, max: 30 },
        { name: "deposit_percent", label: "Deposit", type: "number", unit: "%", min: 0, max: 100, proposed: true },
        { name: "milestones", label: "After the deposit", type: "select", proposed: true, options: [
          { value: "signoff_submission", label: "Half at compliance sign-off, half on submission" },
          { value: "submission", label: "All on submission" },
          { value: "monthly", label: "Monthly instalments" },
        ] },
      ] },
      { title: "How clients can pay", sub: "Bank transfers need a second Finance approval before they count as paid.", fields: [
        { name: "pay_card", label: "Card (Stripe)", type: "toggle" },
        { name: "pay_direct_debit", label: "Direct Debit (GoCardless)", type: "toggle" },
        { name: "pay_bank_transfer", label: "Bank transfer, recorded by staff", type: "toggle" },
        { name: "pay_instalments", label: "Pay in instalments", type: "toggle", proposed: true },
      ] },
    ],
  },
  commission: {
    key: "commission_defaults", editors: ["super_admin", "finance"],
    intro: "Registration-only commission, earning as payments clear and full clawback are agreed. The rate, holding period, minimum payout and payout timing are still to agree.",
    groups: [
      { title: "Commission rules", sub: "Finance can set each partner's own rate on their record.", fields: [
        { name: "rate_percent", label: "Default rate", type: "number", unit: "% of the registration fee", min: 0, max: 50, proposed: true },
        { name: "_paid_on", label: "Paid on", type: "fixed", value: "Registration work only, never on extra services" },
        { name: "_earned", label: "When it's earned", type: "fixed", value: "Bit by bit, as each client payment clears" },
        { name: "_clawback", label: "If a client is refunded", type: "fixed", value: "Clawed back in full from future payouts" },
      ] },
      { title: "Referrals and payouts", fields: [
        { name: "_duplicates", label: "Two partners refer the same client", type: "fixed", value: "The first valid referral wins. An admin can override it, with a reason" },
        { name: "hold_days", label: "Held before it can be paid", type: "number", unit: "days", min: 0, max: 90, proposed: true, help: "In case a payment is reversed" },
        { name: "min_payout_pounds", label: "Minimum payout", type: "number", unit: "£", min: 0, max: 1000, proposed: true },
        { name: "payout_frequency", label: "Payouts", type: "select", proposed: true, options: [{ value: "monthly", label: "Monthly, recorded by Finance" }, { value: "quarterly", label: "Quarterly, recorded by Finance" }] },
      ] },
    ],
  },
  approvals: {
    key: "approvals", editors: ["super_admin"],
    intro: "From the PRD: recorded bank transfers need a second Finance approval, and refunds need the Super Admin. The rules for discounts and write-offs are suggestions.",
    groups: [
      { title: "Who approves what", sub: "The person who asked can never be the one who approves. Every approval is in the audit log.", fields: [
        { name: "bank_transfer", label: "Bank transfer recorded by staff", type: "select", options: [{ value: "second_finance", label: "A second Finance person" }] },
        { name: "refund", label: "Refund to a client", type: "select", options: [{ value: "super_admin", label: "Super Admin" }, { value: "both_partners", label: "Both partners" }] },
        { name: "payout", label: "Partner commission payout", type: "select", proposed: true, options: [{ value: "second_finance", label: "A second Finance person" }, { value: "super_admin", label: "Super Admin" }] },
        { name: "discount_over_percent", label: "Quotes with a discount over", type: "number", unit: "% need a partner", min: 0, max: 100, proposed: true },
        { name: "write_off", label: "Writing off an unpaid invoice", type: "select", proposed: true, options: [{ value: "both_partners", label: "Both partners" }, { value: "super_admin", label: "Super Admin" }] },
      ] },
    ],
  },
  offers: {
    key: "client_offer", editors: ["super_admin"],
    groups: [
      { title: "Existing-client offer", sub: "Shown on the client Services page and after registration.", fields: [
        { name: "on", label: "Offer is on", type: "toggle" },
        { name: "percent", label: "Discount", type: "number", unit: "%", min: 0, max: 100 },
        { name: "months", label: "For", type: "number", unit: "months after registration", min: 1, max: 36 },
        { name: "applies_to", label: "Applies to", type: "text", proposed: true, help: "Which services, and any cap, are still to agree" },
      ] },
    ],
  },
  retention: {
    key: "retention", editors: ["super_admin", "compliance"],
    intro: "The 30-day ID deletion is agreed and the 6-year rule for accounting records comes from GOV.UK. The other periods are suggestions to agree with a data protection adviser.",
    groups: [
      { title: "How long we keep things", fields: [
        { name: "identity_documents_days_after_registration", label: "Trustee photo ID", type: "number", unit: "days after registration", min: 1, max: 365 },
        { name: "accounting_records_years", label: "Payment and accounting records", type: "number", unit: "years from the end of the company financial year", min: 6, max: 20, help: "GOV.UK: at least 6 years" },
        { name: "application_documents_years", label: "Application documents", type: "number", unit: "years after the client leaves", min: 1, max: 20, proposed: true },
        { name: "enquiries_months", label: "Enquiries that didn't go ahead", type: "number", unit: "months", min: 1, max: 60, proposed: true },
      ] },
    ],
  },
};

/** Defaults for rows that don't exist yet, so a page is never blank. */
export const settingDefaults: Record<string, Record<string, unknown>> = {
  company: { registered_name: "Ascent Ethical Ltd", company_number: "13769315", trading_name: "Ascent Ethical", not_offered: "Fundraising and marketing activities" },
  quote_defaults: { milestones: "signoff_submission", pay_card: true, pay_direct_debit: true, pay_bank_transfer: true, pay_instalments: true },
  commission_defaults: { hold_days: 14, min_payout_pounds: 50, payout_frequency: "monthly" },
  approvals: { payout: "second_finance", discount_over_percent: 10, write_off: "both_partners" },
  client_offer: { on: true, applies_to: "All set-up and ongoing services" },
  retention: { application_documents_years: 6, enquiries_months: 12 },
};

/** Turns submitted form values into the stored JSON, keeping only known fields and the right types. */
export function cleanSetting(form: SettingForm, input: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const f of form.groups.flatMap((g) => g.fields)) {
    if (f.type === "fixed") continue;
    const v = input[f.name];
    if (f.type === "toggle") out[f.name] = v === true || v === "on" || v === "true";
    else if (f.type === "number") {
      const n = Number(v);
      if (v === "" || v === undefined || Number.isNaN(n)) continue;
      if ((f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max)) throw new Error(`${f.label} must be between ${f.min} and ${f.max}.`);
      out[f.name] = n;
    } else if (f.type === "select") {
      if (typeof v === "string" && f.options.some((o) => o.value === v)) out[f.name] = v;
    } else if (typeof v === "string") out[f.name] = v.trim().slice(0, 2000);
  }
  return out;
}
