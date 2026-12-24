import { test } from "node:test";
import assert from "node:assert/strict";
import { canInvite, clientRoleInfo, invitableRoles } from "../lib/client-roles.ts";

test("only the Owner invites, and nobody is invited as a second Owner", () => {
  assert.equal(canInvite("owner"), true);
  assert.equal(canInvite("contributor"), false);
  assert.equal(canInvite("viewer"), false);
  assert.ok(!invitableRoles.includes("owner"));
});

test("viewers can't pay or see ID", () => {
  assert.ok(!clientRoleInfo.viewer.can.some((c) => /pay|ID/.test(c)));
});
