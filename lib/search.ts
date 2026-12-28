import type { Text } from "./library";
import { reading } from "./reading";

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

// Words that say what kind of text it is, or ask for it ("I want", "ಬೇಕು", "चाहिए", "पाहिजे"), not which one it is
const GENERIC = new Set(
  (
    "stotra stotram mantra shloka bhajan aarti song geet haadu shri sri the of a an i me my to please want need show find open play search " +
    "learn sing teach beku haaki haaku torisu torisi kalisi nanage mujhe chahiye dikhao sunao kholo seekhna hai ka ki ke mala pahije havi hava dakhva ugda"
  )
    .split(" ")
    .map(sound),
);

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

const bones = (word: string) => word.replace(/[aeiou]/g, "");

/** Which wanted words are found. Speech to text may split one name in two ("सुख करता" for "सुखकर्ता"). */
function found(wanted: string[], words: string[]): number {
  const hit = wanted.map((w) => words.some((t) => near(w, t)));
  for (let i = 0; i + 1 < wanted.length; i++) {
    const joined = bones(wanted[i] + wanted[i + 1]);
    if (joined.length >= 4 && words.some((t) => bones(t) === joined)) hit[i] = hit[i + 1] = true;
  }
  return hit.filter(Boolean).length;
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
    const inTitle = found(wanted, title);
    const anywhere = found(wanted, [...title, ...words]);
    return { text, inTitle, anywhere };
  });
  const order = (a: (typeof scored)[0], b: (typeof scored)[0]) => b.anywhere - a.anywhere || b.inTitle - a.inTitle;
  return {
    exact: scored.filter((s) => s.anywhere === wanted.length).sort(order).map((s) => s.text), // prettier-ignore
    close: scored.filter((s) => s.inTitle > 0 && s.anywhere < wanted.length).sort(order).map((s) => s.text), // prettier-ignore
  };
}
