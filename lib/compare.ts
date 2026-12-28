import { toDevanagari } from "./script";

export type Mark = "ok" | "unsure" | "wrong";
export type Comparison = {
  marks: Mark[]; // one per expected word
  extra: boolean; // something was said that is not in the verse
  heardEnough: boolean; // false when the recording is mostly silence or something else
  at: number; // the verse word reached last, or -1; while singing, this is the current word
};

// A nasal without a vowel, before a consonant or at the end of a word
const NASAL = /[ङञणनम]\u094D(?=[क-नप-म]|$)/g;

/** Remove spelling differences that are not memory mistakes. */
export function normalise(text: string): string {
  return toDevanagari(text)
    .normalize("NFC")
    .replace(/ॐ/g, "ओम्")
    .replace(/[^\u0900-\u0963\u0971-\u097F]/g, "") // keep Devanagari letters and signs only
    .replace(/[\u093C\u093D]/g, "") // nukta, avagraha
    .replace(/\u0901/g, "\u0902") // chandrabindu -> anusvara
    .replace(NASAL, "\u0902") // गोविन्दं, गोविंदं and गोविन्दम् are the same word
    .replace(/\u094Dरि/g, "\u0943"); // ृ is commonly pronounced रि, so कृ may come back as क्रि
}

/**
 * The consonants of a word, with similar sounds merged (ट त ड द, क ग, श ष स and so on).
 * Speech-to-text often confuses these in a rare word that was said correctly.
 */
function skeleton(word: string): string {
  const groups = ["कखगघ", "चछजझ", "टठडढतथदध", "पफबभव", "शषस", "ङञणन\u0902"];
  return [...word]
    .filter((c) => /[\u0902क-ह]/.test(c))
    .map((c) => groups.find((g) => g.includes(c))?.[0] ?? c)
    .join("");
}

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), row[j] + 1, next[j - 1] + 1);
    }
    row = next;
  }
  return row[b.length];
}

function judge(word: string, edits: number, heard: string): Mark {
  if (edits === 0) return "ok";
  // One letter off may be recognition noise, so it is "unsure" and not a mistake.
  if (edits === 1 || edits / word.length <= 0.25) return "unsure";
  const sounds = skeleton(word);
  return sounds.length >= 5 && distance(sounds, skeleton(heard)) <= 1 ? "unsure" : "wrong";
}

// Costs, times 10 so that they stay whole numbers
const EDIT = 10;
const OPEN_AT_WORD = 3; // starting a gap at the start of a word: a skipped word is one whole gap
const OPEN_INSIDE = 5;
const JUMP = 15; // going back to repeat a line, or on to a later one
const BREAK_OFF = 15; // added when a line is left before its end

type Step = "pair" | "missing" | "added" | "jump";
type Cell = { cost: number; step: Step; from: Cell | null; i: number; j: number };

/**
 * Compare what was heard with the verse.
 *
 * Letters are aligned, not words: speech-to-text may join or split Sanskrit
 * words, so spaces carry no information. Lines may be repeated, as they are
 * when a stotra is sung, and each word is judged by its best repetition.
 * No language model is involved, so a transcript always gets the same marks.
 */
export function compare(lines: string[][], heard: string): Comparison {
  const words = lines.flat().map(normalise);
  const owner = words.flatMap((w, k) => [...w].map(() => k));
  const verse = [...words.join("")];
  const said = heard.split(/\s+/).flatMap((w) => [...normalise(w)]);

  // Positions between lines, where a singer may jump: 0, end of line 1, ... end of verse
  const boundaries = [0];
  let wordCount = 0;
  for (const line of lines) {
    wordCount += line.length;
    const end = owner.indexOf(wordCount);
    boundaries.push(end === -1 ? verse.length : end);
  }

  const atWord = (i: number) => i === 0 || i === verse.length || owner[i] !== owner[i - 1];
  const opening = (i: number) => (atWord(i) ? OPEN_AT_WORD : OPEN_INSIDE);
  // The cheapest place to leave the verse from: the end of a line, or any word within one
  const exit = (cells: (Cell | undefined)[]) => {
    let found: { cell: Cell; cost: number } | undefined;
    for (let i = 0; i <= verse.length; i++) {
      const cell = cells[i];
      if (!cell || !atWord(i)) continue;
      const cost = cell.cost + (boundaries.includes(i) ? 0 : BREAK_OFF);
      if (!found || cost < found.cost) found = { cell, cost };
    }
    return found;
  };
  const cheaper = (a: Cell | undefined, b: Cell | undefined) => (!a || (b && b.cost < a.cost) ? b : a);

  // best[i] = cheapest way to be at verse position i after the first j heard letters.
  // gap[i] and extra[i] are the cheapest ways that end in a missing or an added letter.
  let best: (Cell | undefined)[] = [];
  let extra: (Cell | undefined)[] = [];
  for (let j = 0; j <= said.length; j++) {
    const before = best;
    const extraBefore = extra;
    best = [];
    extra = [];
    const gap: (Cell | undefined)[] = [];
    for (let i = 0; i <= verse.length; i++) {
      if (j === 0) {
        if (i === 0) best[0] = { cost: 0, step: "jump", from: null, i, j };
        continue;
      }
      const open = before[i];
      const running = extraBefore[i];
      const a = open && { cost: open.cost + EDIT + opening(i), step: "added" as const, from: open, i, j };
      const b = running && { cost: running.cost + EDIT, step: "added" as const, from: running, i, j };
      extra[i] = cheaper(b, a);
      const diagonal = i ? before[i - 1] : undefined;
      const pair = diagonal && {
        cost: diagonal.cost + (verse[i - 1] === said[j - 1] ? 0 : EDIT),
        step: "pair" as const,
        from: diagonal,
        i,
        j,
      };
      best[i] = cheaper(pair, extra[i]);
    }
    const skipLetters = () => {
      for (let i = 1; i <= verse.length; i++) {
        const open = best[i - 1];
        const running = gap[i - 1];
        const a = open && { cost: open.cost + EDIT + opening(i - 1), step: "missing" as const, from: open, i, j };
        const b = running && { cost: running.cost + EDIT, step: "missing" as const, from: running, i, j };
        gap[i] = cheaper(gap[i], cheaper(b, a));
        best[i] = cheaper(best[i], gap[i]);
      }
    };
    skipLetters();
    const source = exit(best);
    if (source) {
      for (const i of boundaries) {
        best[i] = cheaper(best[i], { cost: source.cost + JUMP, step: "jump", from: source.cell, i, j });
      }
      skipLetters();
    }
  }

  // Follow the cheapest way back and note, for every time a word was sung, what happened to it
  const sung = words.map((w) => ({ edits: w.length, heard: "" })); // until found: not sung at all
  let edits = 0;
  let letters = "";
  let extraRun = 0;
  let longestExtra = 0;
  let at = -1;
  let cell: Cell | null | undefined = exit(best)?.cell;
  for (; cell?.from; cell = cell.from) {
    const { i, j, step }: Cell = cell;
    if (step === "jump") continue;
    if (at === -1 && i > 0) at = owner[i - 1];
    if (step === "added") {
      if (atWord(i)) longestExtra = Math.max(longestExtra, ++extraRun);
      else {
        edits++;
        letters = said[j - 1] + letters;
      }
      continue;
    }
    extraRun = 0;
    if (step === "missing") edits++;
    else {
      if (verse[i - 1] !== said[j - 1]) edits++;
      letters = said[j - 1] + letters;
    }
    if (atWord(i - 1)) {
      const k = owner[i - 1];
      if (edits < sung[k].edits) sung[k] = { edits, heard: letters };
      edits = 0;
      letters = "";
    }
  }

  const recognised = words.reduce((sum, w, k) => sum + Math.max(0, w.length - sung[k].edits), 0);
  return {
    marks: words.map((w, k) => judge(w, sung[k].edits, sung[k].heard)),
    extra: longestExtra >= 3,
    heardEnough: recognised / verse.length >= 0.25,
    at,
  };
}
