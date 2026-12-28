import assert from "node:assert/strict";
import { test } from "node:test";
import { compare } from "../lib/compare";
import { inScript } from "../lib/script";
import { createFramer } from "../lib/stream";
import { LIBRARY } from "../lib/library";

test("one second of microphone audio becomes ten 100 ms frames", () => {
  for (const rate of [16_000, 44_100, 48_000]) {
    const frames: ArrayBuffer[] = [];
    const push = createFramer(rate, (f) => frames.push(f));
    for (let i = 0; i < rate + 200; i += 2048) push(new Float32Array(Math.min(2048, rate + 200 - i)).fill(0.5));
    assert.equal(frames.length, 10, String(rate));
    assert.equal(frames[0].byteLength, 3200);
    assert.ok(Math.abs(new Int16Array(frames[0])[800] - 16383) <= 1);
  }
});

test("the current word moves forward, and back when a line is repeated", () => {
  const at = (heard: string) => compare(LIBRARY[0].lines, heard).at;
  assert.equal(at(""), -1);
  assert.equal(at("भज गोविन्दं"), 1);
  assert.equal(at("भज गोविन्दं भज गोविन्दं गोविन्दं भज मूढमते सम्प्राप्ते"), 7);
  assert.equal(at("भज गोविन्दं भज गोविन्दं गोविन्दं भज मूढमते सम्प्राप्ते सन्निहिते काले सम्प्राप्ते"), 7);
});

test("Sanskrit words in other scripts", () => {
  assert.equal(inScript("गोविन्दं", "kn-IN"), "ಗೋವಿನ್ದಂ");
  assert.equal(inScript("डुकृञ्करणे", "te-IN"), "డుకృఞ్కరణే");
  assert.equal(inScript("गोविन्दं", "bn-IN"), "গোবিন্দং");
  assert.equal(inScript("भज", "hi-IN"), null);
  assert.equal(inScript("भज", "ta-IN"), null);
});
