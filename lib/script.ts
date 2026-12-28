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

/** The Sanskrit word in the script of a language, or null if that script is Devanagari or cannot hold it. */
export function inScript(word: string, language: LanguageCode): string | null {
  const start = START[language];
  if (!start) return null;
  const written = word.replace(/[\u0900-\u097F]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x0900 + start));
  if (language === "bn-IN") return written.replace(/\u09B5/g, "ব");
  if (language === "as-IN") return written.replace(/\u09B5/g, "ৱ").replace(/র/g, "ৰ");
  return written;
}
