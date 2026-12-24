import { test } from "node:test";
import assert from "node:assert/strict";
import { readCalBooking } from "../lib/cal.ts";

const created = {
  triggerEvent: "BOOKING_CREATED",
  payload: {
    uid: "abc123", startTime: "2027-01-12T10:00:00Z",
    attendees: [{ name: "Amina Khan", email: "amina@example.org" }],
    responses: { name: { value: "Amina Khan" }, email: { value: "amina@example.org" }, location: { value: { value: "phone", optionValue: "+44 7700 900123" } }, "Group-or-charity-name": { value: "Northside Food Bank" }, notes: { value: "Weekly food parcels" } },
    metadata: { ref: "LCA15" },
  },
};

test("reads a Cal.com booking", () => {
  const b = readCalBooking(created)!;
  assert.equal(b.event, "created");
  assert.equal(b.uid, "abc123");
  assert.equal(b.email, "amina@example.org");
  assert.equal(b.phone, "+44 7700 900123");
  assert.equal(b.orgName, "Northside Food Bank");
  assert.equal(b.about, "Weekly food parcels");
  assert.equal(b.ref, "LCA15");
});

test("reschedules point at the old booking, other events are ignored", () => {
  const r = readCalBooking({ triggerEvent: "BOOKING_RESCHEDULED", payload: { ...created.payload, uid: "new1", rescheduleUid: "abc123" } })!;
  assert.equal(r.event, "rescheduled");
  assert.equal(r.previousUid, "abc123");
  assert.equal(readCalBooking({ triggerEvent: "MEETING_ENDED", payload: { uid: "x" } }), null);
  assert.equal(readCalBooking("nonsense"), null);
});
