import assert from "node:assert/strict";
import { test } from "node:test";
import { createLimit } from "../lib/limit";

test("limits each visitor and everyone together, then resets after an hour", () => {
  const allow = createLimit(2, 3);
  assert.deepEqual([allow("a", 0), allow("a", 1), allow("a", 2)], [true, true, false]);
  assert.deepEqual([allow("b", 3), allow("b", 4)], [true, false]);
  assert.equal(allow("a", 3_600_000), true);
});
