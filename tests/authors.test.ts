import assert from "node:assert/strict";
import { test } from "node:test";
import { authorOf } from "../lib/authors.ts";

test("settled authors are given and others are left out", () => {
  assert.equal(authorOf("Hanuman Chalisa 1 and 2"), "Tulsidas");
  assert.equal(authorOf("Lingashtakam 1 (Shiva)"), undefined);
});
