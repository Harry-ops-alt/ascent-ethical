import { test } from "node:test";
import assert from "node:assert/strict";
import { areaAccess, areaForPath, canOpen, appTabAccess, asStaff } from "../lib/permissions.ts";

test("only the Super Admin can open Users and roles", () => {
  assert.ok(canOpen("super_admin", "users"));
  for (const r of ["case_officer", "compliance", "finance"] as const) assert.ok(!canOpen(r, "users"));
});

test("Finance never opens the compliance queue and only sees Overview and Payments on an application", () => {
  assert.ok(!canOpen("finance", "compliance"));
  assert.deepEqual(appTabAccess.finance, ["Overview", "Payments"]);
});

test("only Super Admin and Compliance see the application audit log", () => {
  assert.ok(appTabAccess.super_admin.includes("Audit log"));
  assert.ok(appTabAccess.compliance.includes("Audit log"));
  assert.ok(!appTabAccess.case_officer.includes("Audit log"));
});

test("Assist settings are matched before general settings", () => {
  assert.equal(areaForPath("/admin/settings/assist"), "assist_settings");
  assert.equal(areaForPath("/admin/settings/company"), "settings");
  assert.equal(areaForPath("/admin/applications/app-0142/payments"), "applications");
});

test("everyone can open My desk", () => {
  for (const r of Object.keys(areaAccess) as (keyof typeof areaAccess)[]) assert.ok(canOpen(r, "desk"));
});

test("a client role viewing the admin is treated as Super Admin only in the prototype", () => {
  assert.equal(asStaff("owner"), "super_admin");
  assert.equal(asStaff("finance"), "finance");
});
