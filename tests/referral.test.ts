import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanCode, pickReferral } from "../lib/referral.ts";

test("referral codes ignore case and spaces, and reject junk", () => {
  assert.equal(cleanCode(" lca15 "), "LCA15");
  assert.equal(cleanCode("huda 10"), "HUDA10");
  assert.equal(cleanCode("x"), null);
  assert.equal(cleanCode("drop table;"), null);
  assert.equal(cleanCode("50%_off"), null);
  assert.equal(cleanCode(null), null);
});

test("the first valid referral wins", () => {
  assert.deepEqual(pickReferral({ existingPartnerId: "a", cookiePartnerId: "b", typedPartnerId: "c" }), { partnerId: "a", how: "earlier enquiry" });
  assert.deepEqual(pickReferral({ existingPartnerId: null, cookiePartnerId: "b", typedPartnerId: "c" }), { partnerId: "b", how: "link" });
  assert.deepEqual(pickReferral({ existingPartnerId: null, cookiePartnerId: null, typedPartnerId: "c" }), { partnerId: "c", how: "code" });
  assert.deepEqual(pickReferral({ existingPartnerId: null, cookiePartnerId: null, typedPartnerId: null }), { partnerId: null, how: "none" });
});
