import assert from "node:assert/strict";
import { test } from "node:test";
import { SAMPLE_RATE, split, toWav } from "../lib/audio";

const tone = (seconds: number) => Float32Array.from({ length: seconds * SAMPLE_RATE }, (_, i) => Math.sin(i / 5));

test("a short recording stays whole", () => {
  assert.equal(split(tone(20)).length, 1);
});

test("a long recording is cut in the pause, and nothing is lost", () => {
  const audio = tone(45);
  audio.fill(0, 20 * SAMPLE_RATE, 21 * SAMPLE_RATE);
  const parts = split(audio);
  assert.equal(parts.length, 2);
  assert.ok(parts[0].length > 20 * SAMPLE_RATE && parts[0].length < 21 * SAMPLE_RATE);
  assert.equal(parts[0].length + parts[1].length, audio.length);
});

test("90 seconds never needs more than six parts of at most 27 seconds", () => {
  const parts = split(tone(90));
  assert.ok(parts.length <= 6);
  assert.ok(parts.every((p) => p.length <= 27 * SAMPLE_RATE));
});

test("WAV size matches its samples", () => {
  assert.equal(toWav(tone(1)).size, 44 + 2 * SAMPLE_RATE);
});
