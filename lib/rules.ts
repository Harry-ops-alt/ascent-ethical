/**
 * Regulator and structure rules, kept as data so admins can change them without code.
 * In the real app this lives in Supabase tables edited from Settings → Rules.
 *
 * IMPORTANT: every regulatory statement below is marked `check: true` and must be
 * confirmed against current official guidance before launch (CLAUDE.md §2, §9).
 */

export type Nation = "England" | "Wales" | "Scotland" | "Northern Ireland";
export type StructureKey = "cio_foundation" | "cio_association" | "scio" | "clg" | "trust" | "unincorporated";

export type Regulator = {
  key: "ccew" | "oscr" | "ccni";
  name: string;
  short: string;
  nations: Nation[];
  registrationNote: string;
  source: string;
  check: true;
};

export const regulators: Regulator[] = [
  {
    key: "ccew", name: "Charity Commission for England and Wales", short: "Charity Commission", nations: ["England", "Wales"],
    registrationNote: "CIOs register whatever their income. Most other charities register once income is over £5,000 a year.",
    source: "https://www.gov.uk/setting-up-charity", check: true,
  },
  {
    key: "oscr", name: "Scottish Charity Regulator (OSCR)", short: "OSCR", nations: ["Scotland"],
    registrationNote: "Any organisation calling itself a charity in Scotland must be on the Scottish Charity Register. There is no income threshold.",
    source: "https://www.oscr.org.uk/becoming-a-charity/", check: true,
  },
  {
    key: "ccni", name: "Charity Commission for Northern Ireland", short: "CCNI", nations: ["Northern Ireland"],
    registrationNote: "Charities operating in Northern Ireland must register with CCNI. Check current registration process and timing.",
    source: "https://www.charitycommissionni.org.uk/start-up-a-charity/", check: true,
  },
];

export type Structure = {
  key: StructureKey;
  name: string;
  plain: string;
  /** Nations where this structure can be registered. */
  available: Nation[];
  incorporated: boolean;
  members: boolean;
  companiesHouse: boolean;
  note?: string;
  check: true;
};

export const structures: Structure[] = [
  { key: "cio_foundation", name: "CIO (Foundation model)", plain: "The trustees run everything. Simple, and protects trustees personally.", available: ["England", "Wales"], incorporated: true, members: false, companiesHouse: false, check: true },
  { key: "cio_association", name: "CIO (Association model)", plain: "Like a Foundation CIO, plus a wider voting membership that elects the trustees.", available: ["England", "Wales"], incorporated: true, members: true, companiesHouse: false, check: true },
  { key: "scio", name: "SCIO", plain: "Scotland's version of a CIO: one registration with OSCR, and trustees are protected personally.", available: ["Scotland"], incorporated: true, members: true, companiesHouse: false, check: true },
  { key: "clg", name: "Charitable company limited by guarantee", plain: "A company and a charity. Registers with Companies House as well as the regulator, so more paperwork.", available: ["England", "Wales", "Scotland", "Northern Ireland"], incorporated: true, members: true, companiesHouse: true, check: true },
  { key: "trust", name: "Charitable trust", plain: "A small group of trustees looking after money or property for a purpose. Not a separate legal person.", available: ["England", "Wales", "Scotland", "Northern Ireland"], incorporated: false, members: false, companiesHouse: false, check: true },
  { key: "unincorporated", name: "Unincorporated association", plain: "A members' club with a constitution. Cheap and simple, but trustees can be personally liable.", available: ["England", "Wales", "Scotland", "Northern Ireland"], incorporated: false, members: true, companiesHouse: false, check: true },
];

/** To check before launch: whether CIOs can yet be registered in Northern Ireland. Treated as not available here. */
export const NI_CIO_NOTE = "To check: whether Northern Ireland CIOs are available yet. Until confirmed, we recommend a charitable company.";

export type IntakeAnswers = {
  based: Nation;
  existing: "New group" | "Unincorporated group or club" | "CIC" | "Company" | "Something else";
  income: "Under £5,000" | "£5,000 to £25,000" | "£25,000 to £100,000" | "Over £100,000";
  staff: boolean;
  property: boolean;
  grantMaking: boolean;
  members: boolean;
  trustees: number;
};

export type Recommendation = { structure: Structure; regulator: Regulator; reasons: string[]; alsoConsider?: Structure; flags: string[] };

const S = (k: StructureKey) => structures.find((s) => s.key === k)!;

/** Turns intake answers into a recommendation with plain-English reasons. A person always confirms it. */
export function recommend(a: IntakeAnswers): Recommendation {
  const regulator = regulators.find((r) => r.nations.includes(a.based))!;
  const reasons: string[] = [];
  const flags: string[] = [];
  const needsProtection = a.staff || a.property || a.income !== "Under £5,000";
  let structure: Structure;
  let alsoConsider: Structure | undefined;

  if (a.based === "Northern Ireland") {
    structure = S("clg");
    reasons.push("You're based in Northern Ireland, so you'll register with CCNI.");
    reasons.push("A charitable company protects trustees personally and can employ staff and sign leases.");
    flags.push(NI_CIO_NOTE);
  } else if (a.based === "Scotland") {
    structure = S("scio");
    reasons.push("You're based in Scotland, so you'll register with OSCR.");
    reasons.push("A SCIO needs only one registration and protects trustees personally.");
  } else if (a.grantMaking && !a.staff && !a.members && a.trustees <= 4) {
    structure = S("trust");
    alsoConsider = S("cio_foundation");
    reasons.push("You mainly want to give grants, with a small board and no staff.");
    reasons.push("A trust is simple to run for that. A Foundation CIO adds personal protection for trustees.");
  } else if (a.existing === "Company" || a.existing === "CIC") {
    structure = S("clg");
    alsoConsider = a.members ? S("cio_association") : S("cio_foundation");
    reasons.push(`You're already a ${a.existing === "CIC" ? "CIC" : "company"}, so staying a company may be the smoothest route.`);
    flags.push("To check: the conversion route for an existing company or CIC.");
  } else {
    structure = a.members ? S("cio_association") : S("cio_foundation");
    alsoConsider = needsProtection ? undefined : S("unincorporated");
    reasons.push(a.members ? "You want a wider membership that votes for the trustees." : "Your trustees will run the charity, with no separate voting members.");
    if (needsProtection) reasons.push(`${a.staff ? "You plan to employ staff" : a.property ? "You'll own or lease property" : "Your income will be over £5,000"}, so trustees should be protected personally.`);
    else reasons.push("A CIO protects trustees personally from the start, even while you're small.");
  }

  if (a.trustees < 3) flags.push("We usually recommend at least 3 trustees. To check: the minimum your regulator expects.");
  if (structure.companiesHouse) reasons.push("You'll also register with Companies House. We handle both.");
  return { structure, regulator, reasons, alsoConsider, flags };
}
