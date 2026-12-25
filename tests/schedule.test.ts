import assert from "node:assert/strict";
import { test } from "node:test";
import { dueLabel, next } from "../lib/schedule";

const DAY = 86_400_000;

test("clean recitations on time widen the gap", () => {
  const first = next(undefined, true, 0);
  assert.deepEqual(first, { step: 0, dueAt: DAY });
  assert.deepEqual(next(first, true, DAY), { step: 1, dueAt: 3 * DAY });
});

test("repeating before the due date does not widen the gap", () => {
  const first = next(undefined, true, 0);
  assert.deepEqual(next(first, true, 1000), first);
});

test("a mistake brings the verse back tomorrow", () => {
  assert.deepEqual(next({ step: 4, dueAt: 0 }, false, 0), { step: 0, dueAt: DAY });
});

test("labels", () => {
  assert.equal(dueLabel(undefined, 0), "New");
  assert.equal(dueLabel({ step: 0, dueAt: 0 }, 0), "Revise today");
  assert.equal(dueLabel({ step: 0, dueAt: DAY }, 0), "Revise tomorrow");
  assert.equal(dueLabel({ step: 1, dueAt: 2 * DAY }, 0), "Revise in 2 days");
});
