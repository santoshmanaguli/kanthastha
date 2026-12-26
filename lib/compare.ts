export type Mark = "ok" | "unsure" | "wrong";
export type Comparison = {
  marks: Mark[]; // one per expected word
  extra: boolean; // something was said that is not in the verse
  heardEnough: boolean; // false when the recording is mostly silence or something else
};

// A nasal without a vowel, before a consonant or at the end of a word
const NASAL = /[ङञणनम]\u094D(?=[क-नप-म]|$)/g;

/** Remove spelling differences that are not memory mistakes. */
export function normalise(text: string): string {
  return text
    .normalize("NFC")
    .replace(/[^\u0900-\u0963\u0971-\u097F]/g, "") // keep Devanagari letters and signs only
    .replace(/[\u093C\u093D]/g, "") // nukta, avagraha
    .replace(/\u0901/g, "\u0902") // chandrabindu -> anusvara
    .replace(NASAL, "\u0902") // गोविन्दं, गोविंदं and गोविन्दम् are the same word
    .replace(/\u094Dरि/g, "\u0943"); // ृ is commonly pronounced रि, so कृ may come back as क्रि
}

/**
 * Compare what was heard with the verse.
 *
 * Letters are aligned, not words: speech-to-text may join or split Sanskrit
 * words, so spaces carry no information. Each edit is then charged to the
 * verse word it fell in. No language model is involved, so the same recording
 * transcript always gives the same marks.
 */
export function compare(expected: string[], heard: string): Comparison {
  const words = expected.map(normalise);
  const owner = words.flatMap((w, i) => [...w].map(() => i));
  const a = [...words.join("")];
  const b = heard
    .split(/\s+/)
    .flatMap((w) => [...normalise(w)]);

  // Two ways of explaining a transcript can need equally many edits. Starting a gap costs a
  // little extra, and less at the start of a word, so that a skipped word is seen as one whole
  // missing word and not as letters missing from its neighbours. Costs are times 10.
  const EDIT = 10;
  const opening = (i: number) => (i === 0 || i === a.length || owner[i] !== owner[i - 1] ? 3 : 5);

  // Lowest cost of aligning the first i verse letters with the first j heard letters, ending in:
  const table = () => Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(Infinity));
  const pair = table(); // a verse letter against a heard letter
  const missing = table(); // a verse letter that was not heard
  const added = table(); // a heard letter that is not in the verse
  const best = (i: number, j: number) => Math.min(pair[i][j], missing[i][j], added[i][j]);
  pair[0][0] = 0;
  for (let i = 0; i <= a.length; i++) {
    for (let j = 0; j <= b.length; j++) {
      if (i && j) pair[i][j] = best(i - 1, j - 1) + (a[i - 1] === b[j - 1] ? 0 : EDIT);
      if (i) missing[i][j] = EDIT + Math.min(missing[i - 1][j], best(i - 1, j) + opening(i - 1));
      if (j) added[i][j] = EDIT + Math.min(added[i][j - 1], best(i, j - 1) + opening(i));
    }
  }

  // Walk back through the tables to see where the edits happened
  const edits = words.map(() => 0);
  let matched = 0;
  let extraRun = 0;
  let longestExtra = 0;
  let i = a.length;
  let j = b.length;
  const cheapest = () => [pair, missing, added].find((t) => t[i][j] === best(i, j))!;
  let from = cheapest();
  while (i > 0 || j > 0) {
    const cost = from[i][j];
    if (from === pair) {
      if (a[i - 1] === b[j - 1]) matched++;
      else edits[owner[i - 1]]++;
      i--;
      j--;
      from = cheapest();
    } else if (from === missing) {
      edits[owner[i - 1]]++;
      i--;
      if (cost !== EDIT + missing[i][j]) from = cheapest();
    } else {
      const insideWord = i > 0 && i < a.length && owner[i - 1] === owner[i];
      if (insideWord) edits[owner[i]]++;
      else longestExtra = Math.max(longestExtra, ++extraRun);
      j--;
      if (cost !== EDIT + added[i][j]) from = cheapest();
    }
    if (from !== added) extraRun = 0;
  }

  return {
    // One letter off may be recognition noise, so it is "unsure" and not a mistake.
    marks: words.map((w, k) => {
      if (edits[k] === 0) return "ok";
      return edits[k] === 1 || edits[k] / [...w].length <= 0.25 ? "unsure" : "wrong";
    }),
    extra: longestExtra >= 3,
    heardEnough: matched / a.length >= 0.25,
  };
}
