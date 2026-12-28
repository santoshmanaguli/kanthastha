import { isChecked, type LanguageCode } from "./languages";
import { translate } from "./sarvam";
import type { Verse } from "./verses";

const cache = new Map<string, string>();

/** The meaning in any language: fixed text where we have it, otherwise translated from the English. */
export async function meaningOf(verse: Verse, language: LanguageCode): Promise<string> {
  if (isChecked(language)) return verse.meaning[language];
  const id = `${verse.id}:${language}`;
  const cached = cache.get(id);
  if (cached) return cached;
  const text = await translate(verse.meaning["en-IN"], "en-IN", language);
  cache.set(id, text);
  return text;
}
