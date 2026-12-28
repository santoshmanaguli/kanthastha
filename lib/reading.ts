import type { SourceLanguage } from "./languages";
import { toDevanagari } from "./script";

// How to read a Sanskrit word in plain English letters, broken into syllables.
const CONSONANTS: Record<string, string> = {
  क: "k",
  ख: "kh",
  ग: "g",
  घ: "gh",
  ङ: "n",
  च: "ch",
  छ: "chh",
  ज: "j",
  झ: "jh",
  ञ: "n",
  ट: "t",
  ठ: "th",
  ड: "d",
  ढ: "dh",
  ण: "n",
  त: "t",
  थ: "th",
  द: "d",
  ध: "dh",
  न: "n",
  प: "p",
  फ: "ph",
  ब: "b",
  भ: "bh",
  म: "m",
  य: "y",
  र: "r",
  ल: "l",
  व: "v",
  श: "sh",
  ष: "sh",
  स: "s",
  ह: "h",
  ळ: "l",
};
const VOWELS: Record<string, string> = {
  ऎ: "e",
  ऒ: "o",
  "ॆ": "e",
  "ॊ": "o",
  अ: "a",
  आ: "aa",
  इ: "i",
  ई: "ee",
  उ: "u",
  ऊ: "oo",
  ऋ: "ri",
  ए: "e",
  ऐ: "ai",
  ओ: "o",
  औ: "au",
  "ा": "aa",
  "ि": "i",
  "ी": "ee",
  "ु": "u",
  "ू": "oo",
  "ृ": "ri",
  "े": "e",
  "ै": "ai",
  "ो": "o",
  "ौ": "au",
};
const LETTER = /[अ-औऎऒक-हळ]/;
const VIRAMA = "\u094D";

/** "सम्प्राप्ते" -> "sam-praap-te" */
export function reading(word: string, language: SourceLanguage = "sa-IN"): string {
  const syllables: string[] = [];
  let cluster: string[] = []; // consonants waiting for a vowel
  const close = (vowel: string) => {
    // Of several consonants between two vowels, the first one ends the earlier syllable.
    if (cluster.length > 1 && syllables.length) syllables[syllables.length - 1] += cluster.shift();
    syllables.push(cluster.join("") + vowel);
    cluster = [];
  };
  const letters = [
    ...toDevanagari(word)
      .normalize("NFD")
      .replace(/\u093C/g, "")
      .replace(/ॐ/g, "ओम्")
      .replace(/\u0901/g, "\u0902"),
  ];
  // Hindi and Marathi do not sound the last short "a": रतन is "ra-tan".
  const dropsLastA = language === "hi-IN" || language === "mr-IN";
  letters.forEach((c, i) => {
    const next = letters[i + 1];
    if (CONSONANTS[c]) {
      cluster.push(CONSONANTS[c]);
      if (next !== VIRAMA && !(next in VOWELS && !LETTER.test(next))) {
        const last = i === letters.length - 1 && dropsLastA && cluster.length === 1 && syllables.length > 0;
        if (!last) close("a");
      }
    } else if (VOWELS[c]) close(VOWELS[c]);
    else if (c === "\u0902") {
      const beforeLip = next === undefined || "पफबभम".includes(next);
      syllables[syllables.length - 1] += beforeLip ? "m" : "n";
    } else if (c === "\u0903") syllables[syllables.length - 1] += "h";
  });
  if (cluster.length && syllables.length) syllables[syllables.length - 1] += cluster.join("");
  return syllables.join("-");
}

/** Bulbul has no Sanskrit voice. Its Kannada voice keeps the final "a" that Hindi voices drop. */
export const toKannadaScript = (text: string) =>
  text.replace(/[\u0900-\u097F]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x380));
