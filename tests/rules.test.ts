import { test } from "node:test";
import assert from "node:assert/strict";
import { recommend, type IntakeAnswers } from "../lib/rules.ts";

const base: IntakeAnswers = { based: "England", existing: "New group", income: "£5,000 to £25,000", staff: false, property: false, grantMaking: false, members: false, trustees: 4 };

test("England routes to the Charity Commission with a Foundation CIO", () => {
  const r = recommend(base);
  assert.equal(r.regulator.key, "ccew");
  assert.equal(r.structure.key, "cio_foundation");
});

test("a voting membership gives an Association CIO", () => {
  assert.equal(recommend({ ...base, members: true }).structure.key, "cio_association");
});

test("Wales also routes to the Charity Commission", () => {
  assert.equal(recommend({ ...base, based: "Wales" }).regulator.key, "ccew");
});

test("Scotland routes to OSCR with a SCIO", () => {
  const r = recommend({ ...base, based: "Scotland" });
  assert.equal(r.regulator.key, "oscr");
  assert.equal(r.structure.key, "scio");
});

test("Northern Ireland routes to CCNI with a charitable company and flags the CIO question", () => {
  const r = recommend({ ...base, based: "Northern Ireland" });
  assert.equal(r.regulator.key, "ccni");
  assert.equal(r.structure.key, "clg");
  assert.ok(r.structure.companiesHouse);
  assert.ok(r.flags.some((f) => f.includes("Northern Ireland CIOs")));
});

test("a small grant-giving board with no staff gets a trust", () => {
  assert.equal(recommend({ ...base, grantMaking: true, trustees: 3 }).structure.key, "trust");
});

test("fewer than 3 trustees is flagged for the case manager", () => {
  assert.ok(recommend({ ...base, trustees: 2 }).flags.some((f) => f.includes("at least 3 trustees")));
});

test("every recommendation is available where the charity is based", () => {
  for (const based of ["England", "Wales", "Scotland", "Northern Ireland"] as const) {
    for (const members of [true, false]) {
      const r = recommend({ ...base, based, members });
      assert.ok(r.structure.available.includes(based), `${r.structure.key} in ${based}`);
    }
  }
});
