import type { SourceLanguage } from "./languages";
import type { Text } from "./library";

const MOST_WORDS = 40; // about what can be sung in the 90 seconds of one recording
export const OWN_GROUP = "Your own";

/**
 * Split pasted text into parts short enough to practise.
 * Blank lines and verse numbers such as "॥ ४ ॥" start a new part.
 */
export function parseOwn(title: string, language: SourceLanguage, pasted: string, id: string): Text[] {
  const parts: string[][][] = [];
  for (const block of pasted.replace(/\|\|/g, "॥").split(/\n\s*\n|॥\s*\p{Nd}+\s*(?:॥|\n|$)/u)) {
    let part: string[][] = [];
    for (const row of block.split(/[\n।॥|]+/)) {
      const words = row
        .replace(/[^\u0900-\u0D7F\s]/g, " ") // Indian scripts only
        .replace(/\p{Nd}/gu, " ")
        .split(/\s+/)
        .filter(Boolean);
      if (!words.length) continue;
      if (part.length && part.flat().length + words.length > MOST_WORDS) {
        parts.push(part);
        part = [];
      }
      part.push(words);
    }
    if (part.length) parts.push(part);
  }
  return parts.map((lines, i) => ({
    id: `own:${id}:${i + 1}`,
    title: parts.length > 1 ? `${title} ${i + 1}` : title,
    group: OWN_GROUP,
    language,
    lines,
    meaning: {},
  }));
}
