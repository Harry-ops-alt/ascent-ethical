/** Choices used when setting up an application. Pure, shared by the wizard and its tests. */
export type Jur = "england_wales" | "scotland" | "northern_ireland";
export type StructureKey = "cio_foundation" | "cio_association" | "scio" | "clg" | "trust" | "unincorporated";

export const jurisdictions: { value: Jur; label: string; sub: string }[] = [
  { value: "england_wales", label: "Charity Commission", sub: "England and Wales" },
  { value: "scotland", label: "OSCR", sub: "Scotland" },
  { value: "northern_ireland", label: "CCNI", sub: "Northern Ireland" },
];

export const structureNames: Record<StructureKey, { label: string; sub: string }> = {
  cio_foundation: { label: "CIO (Foundation)", sub: "Trustees are the only members" },
  cio_association: { label: "CIO (Association)", sub: "Wider voting membership" },
  scio: { label: "SCIO", sub: "Scotland's CIO" },
  clg: { label: "Charitable company", sub: "Limited by guarantee, plus Companies House" },
  trust: { label: "Charitable trust", sub: "Run by trustees, not incorporated" },
  unincorporated: { label: "Unincorporated association", sub: "Members' club with a constitution" },
};

/** Which structures each regulator takes. Mirrors the "structures" regulator rules (to check before launch). */
export const structuresFor: Record<Jur, StructureKey[]> = {
  england_wales: ["cio_foundation", "cio_association", "clg", "trust", "unincorporated"],
  scotland: ["scio", "clg", "trust", "unincorporated"],
  northern_ireland: ["clg", "trust", "unincorporated"],
};
export const defaultStructure = (j: Jur): StructureKey => structuresFor[j][0];

export const packages = [
  { value: "Registration only", sub: "Everything to get registered" },
  { value: "Silver", sub: "Registration plus first-year set-up" },
  { value: "Gold", sub: "Registration plus more first-year support" },
  { value: "Platinum", sub: "Registration plus full first-year support" },
];
export const incomeBands = ["Under £5,000", "£5,000 to £25,000", "£25,000 to £100,000", "Over £100,000", "Not sure yet"];
export const contactRoles = [{ value: "chair", label: "Chair (will be a trustee)" }, { value: "trustee", label: "Trustee" }, { value: "not_trustee", label: "Not a trustee" }];

/** Names compared for the duplicate check: case, punctuation and "the/charity/trust/cio" words ignored. */
export function nameKey(name: string) {
  return name.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/).filter((w) => w && !["the", "charity", "cio", "scio", "ltd", "limited", "trust", "uk"].includes(w)).join(" ");
}
