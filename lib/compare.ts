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

  // d[i][j] = fewest edits turning the first i verse letters into the first j heard letters
  const d = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const swap = d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      d[i][j] = Math.min(swap, d[i - 1][j] + 1, d[i][j - 1] + 1);
    }
  }

  // Walk back through the table to see where the edits happened
  const edits = words.map(() => 0);
  let matched = 0;
  let extraRun = 0;
  let longestExtra = 0;
  let i = a.length;
  let j = b.length;
  while (i > 0 || j > 0) {
    const same = i > 0 && j > 0 && a[i - 1] === b[j - 1];
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (same ? 0 : 1)) {
      if (same) matched++;
      else edits[owner[i - 1]]++;
      extraRun = 0;
      i--;
      j--;
    } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) {
      edits[owner[i - 1]]++; // verse letter not heard
      extraRun = 0;
      i--;
    } else {
      const insideWord = i > 0 && i < a.length && owner[i - 1] === owner[i];
      if (insideWord) edits[owner[i]]++;
      else longestExtra = Math.max(longestExtra, ++extraRun);
      j--;
    }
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
