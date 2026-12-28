import type { Text } from "./library";
import { reading } from "./reading";

// Words that say what kind of text it is, not which one
const GENERIC = new Set([
  "stotra",
  "stotram",
  "stotr",
  "mantra",
  "sloka",
  "slok",
  "bajan",
  "arti",
  "song",
  "sri",
  "shri",
  "the",
  "of",
]);

/** People spell Indian words in many ways: Laxmi, Lakshmi, Lakshmee. Reduce them to one rough sound. */
function sound(word: string): string {
  return word
    .toLowerCase()
    .replace(/x/g, "ks")
    .replace(/chh?/g, "c")
    .replace(/sh/g, "s")
    .replace(/([kgtdpbj])h/g, "$1")
    .replace(/w/g, "v")
    .replace(/z/g, "j")
    .replace(/ee|ii|y/g, "i")
    .replace(/oo|uu/g, "u")
    .replace(/(.)\1+/g, "$1")
    .replace(/(?<=..)[am]+$/, ""); // the last "a" or "am" comes and goes: Govinda, Govindam, Govind
}

const latin = (word: string) => (/[\u0900-\u0D7F]/.test(word) ? reading(word).replace(/-/g, "") : word);
const tokens = (text: string) =>
  text
    .normalize("NFC")
    .split(/[^\p{L}\p{M}\d]+/u)
    .map((w) => sound(latin(w)))
    .filter(Boolean);

function near(a: string, b: string): boolean {
  if (b.startsWith(a) || (a.length >= 4 && b.includes(a))) return true;
  if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false;
  // One letter different, missing or added
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1);
}

export type Found = { exact: Text[]; close: Text[] };

/** `exact` matches everything that was typed; `close` matches only a part of it. */
export function search(query: string, texts: Text[]): Found {
  const typed = tokens(query);
  const telling = typed.filter((t) => !GENERIC.has(t));
  const wanted = telling.length ? telling : typed;
  if (!wanted.length) return { exact: [], close: [] };
  const scored = texts.map((text) => {
    const title = tokens(text.title);
    const words = tokens(text.lines.flat().join(" "));
    const inTitle = wanted.filter((w) => title.some((t) => near(w, t))).length;
    const anywhere = wanted.filter((w) => [...title, ...words].some((t) => near(w, t))).length;
    return { text, inTitle, anywhere };
  });
  const order = (a: (typeof scored)[0], b: (typeof scored)[0]) => b.anywhere - a.anywhere || b.inTitle - a.inTitle;
  return {
    exact: scored.filter((s) => s.anywhere === wanted.length).sort(order).map((s) => s.text), // prettier-ignore
    close: scored.filter((s) => s.inTitle > 0 && s.anywhere < wanted.length).sort(order).map((s) => s.text), // prettier-ignore
  };
}
