import assert from "node:assert/strict";
import { test } from "node:test";
import { compare } from "../lib/compare";
import { LIBRARY, wordsOf } from "../lib/library";
import { parseOwn } from "../lib/own";
import { reading } from "../lib/reading";
import { inScript } from "../lib/script";

test("every text has a unique id, no empty words, an English meaning and a reading", () => {
  assert.equal(new Set(LIBRARY.map((t) => t.id)).size, LIBRARY.length);
  for (const t of LIBRARY) {
    assert.ok(t.meaning["en-IN"], t.id);
    assert.ok(
      wordsOf(t).every((w) => w && /^[a-z-]+$/.test(reading(w, t.language))),
      t.id,
    );
    assert.ok(wordsOf(t).length <= 40, t.id);
  }
});

test("leaving out a line is caught in every text of three lines or more", () => {
  for (const t of LIBRARY.filter((x) => x.lines.length > 2)) {
    const { marks } = compare(t.lines, t.lines.toSpliced(1, 1).flat().join(" "));
    const start = t.lines[0].length;
    const missed = marks.flatMap((m, i) => (m === "wrong" ? [i] : []));
    assert.ok(missed.length > 0 && missed.every((i) => i >= start && i < start + t.lines[1].length), t.id);
  }
});

test("Hindi and Kannada words", () => {
  assert.equal(reading("रतन", "hi-IN"), "ra-tan");
  assert.equal(reading("ಭಾಗ್ಯದ", "kn-IN"), "bhaag-ya-da");
  assert.equal(reading("ॐ", "hi-IN"), "om");
  assert.equal(inScript("ಲಕ್ಷ್ಮೀ", "kn-IN"), null);
  assert.equal(inScript("ಲಕ್ಷ್ಮೀ", "te-IN"), "లక్ష్మీ");
});

test("pasted text is split into verses, lines and words", () => {
  const pasted = "जय हनुमान ज्ञान गुन सागर। जय कपीस तिहुँ लोक उजागर॥ १ ॥\nराम दूत अतुलित बल धामा।\nअंजनि पुत्र पवनसुत नामा॥ २ ॥";
  const texts = parseOwn("Chalisa", "hi-IN", pasted, "x");
  assert.deepEqual(
    texts.map((t) => t.title),
    ["Chalisa 1", "Chalisa 2"],
  );
  assert.deepEqual(texts[1].lines, [
    ["राम", "दूत", "अतुलित", "बल", "धामा"],
    ["अंजनि", "पुत्र", "पवनसुत", "नामा"],
  ]);
  assert.deepEqual(parseOwn("x", "hi-IN", "hello there", "x"), []);
});
