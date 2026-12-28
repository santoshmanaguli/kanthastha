import assert from "node:assert/strict";
import { test } from "node:test";
import { compare } from "../lib/compare";
import { LIBRARY, wordsOf } from "../lib/library";

const LINES = LIBRARY[0].lines;
const V1 = wordsOf(LIBRARY[0]);
const wrongIn = (heard: string, words = V1) =>
  compare(LINES, heard).marks.flatMap((m, i) => (m === "wrong" ? [words[i]] : []));

test("every verse matches itself", () => {
  for (const verse of LIBRARY) {
    const words = wordsOf(verse);
    const r = compare(verse.lines, words.join(" "));
    assert.ok(
      r.marks.every((m) => m === "ok"),
      verse.id,
    );
    assert.equal(r.extra, false);
    assert.equal(r.heardEnough, true);
  }
});

test("spelling variants and punctuation are not mistakes", () => {
  const heard = "भज गोविंदम् भज गोविंदं, गोविंदं भज मूढमते। संप्राप्ते संनिहिते काले न हि न हि रक्षति डुकृङ्करणे॥";
  assert.ok(compare(LINES, heard).marks.every((m) => m === "ok"));
});

// Real Saaras transcripts of the clips made by `npm run clips`.
test("the forms Saaras gives for डुकृञ्करणे are not mistakes", () => {
  for (const form of ["डुकृङ्करणे।", "डुकृन् करणे", "डुक्रिं करणे"]) {
    assert.equal(compare(LINES, V1.with(13, form).join(" ")).marks[13], "ok", form);
  }
});

test("joined and split words are not mistakes", () => {
  assert.deepEqual(wrongIn(V1.join("")), []);
  assert.deepEqual(wrongIn(V1.join(" ").replace("मूढमते", "मूढ मते")), []);
});

test("a skipped word is caught", () => {
  assert.deepEqual(wrongIn(V1.toSpliced(9, 1).join(" ")), ["काले"]);
});

test("a repeated word said only once is caught", () => {
  assert.deepEqual(wrongIn(V1.toSpliced(10, 1).join(" ")), ["नहि"]);
});

test("a replaced word is caught", () => {
  assert.deepEqual(wrongIn(V1.with(12, "गच्छति").join(" ")), ["रक्षति"]);
  assert.deepEqual(wrongIn(V1.with(6, "मूर्खमते").join(" ")), ["मूढमते"]);
});

test("stopping early marks the rest", () => {
  assert.deepEqual(wrongIn(V1.slice(0, 12).join(" ")), ["रक्षति", "डुकृञ्करणे"]);
});

test("a skipped word leaves its neighbours alone", () => {
  assert.deepEqual(
    compare(LINES, V1.toSpliced(9, 1).join(" "))
      .marks.map((m) => m[0])
      .join(""),
    "ooooooooowoooo",
  );
});

test("stopping after two lines keeps both lines right", () => {
  assert.deepEqual(wrongIn("भज गोविन्दं भज गोविन्दं गोविन्दं भज मूढमते"), V1.slice(7));
});

test("a one-letter difference is unsure, not wrong", () => {
  const r = compare(LINES, V1.with(12, "रक्षती").join(" "));
  assert.equal(r.marks[12], "unsure");
});

test("an added word is reported", () => {
  assert.equal(compare(LINES, [...V1, "हरे", "राम"].join(" ")).extra, true);
});

test("silence and unrelated speech are not graded", () => {
  assert.equal(compare(LINES, "").heardEnough, false);
  assert.equal(compare(LINES, "hello how are you").heardEnough, false);
});

// Real Saaras transcripts of a person singing the verse, with lines repeated.
const line = (n: number) =>
  V1.slice(
    ...[
      [0, 4],
      [4, 7],
      [7, 10],
      [10, 14],
    ][n],
  );

test("sung with repeated lines and a closing refrain, nothing is wrong or extra", () => {
  const heard =
    "भजगोविन्दं भजगोविन्दं गोविन्दं भज मूढमते। सम्प्राप्ते सन्निलिते काले। सम्प्राप्ते सन्निलिते काले। " +
    "नहि नहि रक्षति दुड्कुं करणे। नहि नहि रक्षति दुड्कुं करणे। भजगोविन्दं भजगोविन्दं। गोविन्दं भज मूढमते";
  const r = compare(LINES, heard);
  assert.deepEqual(wrongIn(heard), []);
  assert.equal(r.extra, false);
});

test("only two lines sung: the other two are missed", () => {
  assert.deepEqual(wrongIn("भज गोविन्दं भज गोविन्दं गोविन्दं भज मूढमते"), [...line(2), ...line(3)]);
});

test("a line left out is missed even when others are repeated", () => {
  const heard = [...line(0), ...line(1), ...line(3), ...line(3), ...line(0), ...line(1)].join(" ");
  assert.deepEqual(wrongIn(heard), line(2));
  assert.equal(compare(LINES, heard).extra, false);
});

test("a word skipped in every repetition is still caught", () => {
  const short = line(2).slice(0, 2);
  assert.deepEqual(wrongIn([...line(0), ...line(1), ...short, ...short, ...line(3)].join(" ")), ["काले"]);
});
