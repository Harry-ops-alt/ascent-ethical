import { test } from "node:test";
import assert from "node:assert/strict";
import { nextStage, slaFor } from "../lib/stages.ts";

const day = 86400_000;
const now = Date.UTC(2027, 0, 20, 12);
const ago = (d: number) => new Date(now - d * day).toISOString();

test("service-level timers count down, then go late", () => {
  assert.deepEqual(slaFor("documents", ago(0), now), { label: "10 days left", tone: "ok", daysLeft: 10 });
  assert.equal(slaFor("documents", ago(8), now).label, "Due in 2 days");
  assert.equal(slaFor("documents", ago(10), now).label, "Due today");
  assert.deepEqual(slaFor("compliance", ago(5), now), { label: "3 days overdue", tone: "bad", daysLeft: -3 });
  assert.equal(slaFor("submitted", ago(18), now).label, "With regulator, day 19");
  assert.equal(slaFor("registered", ago(1), now).tone, "ok");
});

test("stages move forward in order and stop at registered", () => {
  assert.equal(nextStage("quote"), "intake");
  assert.equal(nextStage("compliance"), "submitted");
  assert.equal(nextStage("registered"), null);
  assert.equal(nextStage("refused"), null);
});
