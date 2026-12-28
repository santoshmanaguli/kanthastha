import assert from "node:assert/strict";
import { test } from "node:test";
import { levelState, loudness, meterPercent } from "../lib/level";
import { reading } from "../lib/reading";

test("words are read in syllables", () => {
  const expected = {
    भज: "bha-ja",
    गोविन्दं: "go-vin-dam",
    मूढमते: "moo-dha-ma-te",
    सम्प्राप्ते: "sam-praap-te",
    सन्निहिते: "san-ni-hi-te",
    काले: "kaa-le",
    नहि: "na-hi",
    रक्षति: "rak-sha-ti",
    डुकृञ्करणे: "du-krin-ka-ra-ne",
    वितृष्णाम्: "vi-trish-naam",
    सद्बुद्धिं: "sad-bud-dhim",
    यल्लभसे: "yal-la-bha-se",
    निजकर्मोपात्तं: "ni-ja-kar-mo-paat-tam",
    इह: "i-ha",
    संसारे: "san-saa-re",
    कृपयाऽपारे: "kri-pa-yaa-paa-re",
    पुनरपि: "pu-na-ra-pi",
  };
  for (const [word, spoken] of Object.entries(expected)) assert.equal(reading(word), spoken);
});

test("the meter tells silence, quiet and good apart", () => {
  assert.equal(levelState(loudness(new Float32Array(100))), "silent");
  assert.equal(levelState(0.005), "quiet");
  assert.equal(levelState(0.1), "good");
  assert.equal(meterPercent(0), 0);
  assert.ok(meterPercent(0.1) > meterPercent(0.01));
});
