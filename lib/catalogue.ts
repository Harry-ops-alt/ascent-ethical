/** Services catalogue (CLAUDE.md §5). Data, not code: edited in Settings → Services. Prices are placeholders. */
export type CatalogueItem = {
  name: string;
  kind: "Registration" | "Set-up (one-off)" | "Ongoing (monthly)";
  price: string;
  status: "Live" | "Coming soon" | "Not offered";
  note?: string;
};

export const catalogue: CatalogueItem[] = [
  { name: "Charity registration (any UK regulator)", kind: "Registration", price: "£1,500 to £3,000, quoted", status: "Live", note: "Lead-generator commission applies" },
  { name: "Companies House incorporation", kind: "Registration", price: "£150", status: "Live", note: "Charitable companies only" },
  { name: "Gift Aid set-up (HMRC recognition)", kind: "Set-up (one-off)", price: "£221", status: "Live" },
  { name: "First Gift Aid claim", kind: "Set-up (one-off)", price: "£95", status: "Live" },
  { name: "Bank account set-up (one or more accounts)", kind: "Set-up (one-off)", price: "£150", status: "Live" },
  { name: "Microsoft 365, SharePoint and email", kind: "Set-up (one-off)", price: "£295", status: "Live" },
  { name: "Expense Plus set-up", kind: "Set-up (one-off)", price: "TBD", status: "Live", note: "TBD: in-house or third-party. No API assumed" },
  { name: "Website automations through Expense Plus", kind: "Set-up (one-off)", price: "TBD", status: "Live" },
  { name: "Full policy set (from our template library)", kind: "Set-up (one-off)", price: "£350", status: "Live" },
  { name: "Finance management", kind: "Ongoing (monthly)", price: "from £60/mo", status: "Live" },
  { name: "Programmes Officer services", kind: "Ongoing (monthly)", price: "from £120/mo", status: "Live" },
  { name: "Compliance checks on all activities", kind: "Ongoing (monthly)", price: "from £45/mo", status: "Live", note: "Approved by the Compliance Manager" },
  { name: "Fundraising matrix and document handling", kind: "Ongoing (monthly)", price: "from £40/mo", status: "Live" },
  { name: "Regulator correspondence and annual returns", kind: "Ongoing (monthly)", price: "from £35/mo", status: "Live" },
  { name: "HR activities", kind: "Ongoing (monthly)", price: "TBD", status: "Coming soon", note: "Shown as Coming soon on the website" },
  { name: "Fundraising activities", kind: "Ongoing (monthly)", price: "", status: "Not offered", note: "Stated on the site and in the terms" },
  { name: "Marketing activities", kind: "Ongoing (monthly)", price: "", status: "Not offered", note: "Stated on the site and in the terms" },
];
