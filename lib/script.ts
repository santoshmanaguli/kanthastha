import type { LanguageCode } from "./languages";

// These scripts have a letter for every Sanskrit sound, in the same Unicode order as Devanagari,
// so a word can be rewritten letter by letter with nothing lost. Tamil, Punjabi and others lack
// some of the sounds; for them the English letters are the honest reading aid.
const START: Partial<Record<LanguageCode, number>> = {
  "as-IN": 0x0980,
  "bn-IN": 0x0980,
  "gu-IN": 0x0a80,
  "od-IN": 0x0b00,
  "te-IN": 0x0c00,
  "kn-IN": 0x0c80,
  "ml-IN": 0x0d00,
};

/** Any Indian script to Devanagari, letter by letter. Unicode lays the scripts out in the same order. */
export function toDevanagari(text: string): string {
  return text
    .replace(/[ൺൻർൽൾ]/g, (c) => ({ ൺ: "ണ്", ൻ: "ന്", ർ: "ര്", ൽ: "ല്", ൾ: "ള്" })[c]!)
    .replace(/[\u0980-\u0D7F]/g, (c) => String.fromCharCode(0x0900 + (c.charCodeAt(0) & 0x7f)));
}

/** The word in the script of a language, or null if it is already in that script or the script cannot hold it. */
export function inScript(word: string, language: LanguageCode): string | null {
  const start = START[language];
  if (!start) return null;
  let written = toDevanagari(word).replace(/[\u0900-\u097F]/g, (c) =>
    String.fromCharCode(c.charCodeAt(0) - 0x0900 + start),
  );
  if (language === "bn-IN") written = written.replace(/\u09B5/g, "ব");
  if (language === "as-IN") written = written.replace(/\u09B5/g, "ৱ").replace(/র/g, "ৰ");
  return written === word ? null : written;
}
