import { test } from "node:test";
import assert from "node:assert/strict";
import { defaultStructure, nameKey, structuresFor } from "../lib/application-options.ts";

test("each regulator only offers its own structures", () => {
  assert.ok(!structuresFor.scotland.includes("cio_foundation"));
  assert.ok(structuresFor.scotland.includes("scio"));
  assert.ok(!structuresFor.northern_ireland.some((s) => s.startsWith("cio")), "NI CIOs are treated as not available until checked");
  assert.equal(defaultStructure("england_wales"), "cio_foundation");
  assert.equal(defaultStructure("scotland"), "scio");
});

test("duplicate names match despite small differences", () => {
  assert.equal(nameKey("The Northside Community Food Bank CIO"), nameKey("northside community food-bank"));
  assert.equal(nameKey("Hope & Light Trust"), nameKey("Hope and Light"));
  assert.notEqual(nameKey("Hope Kitchen"), nameKey("Hope Street"));
});
