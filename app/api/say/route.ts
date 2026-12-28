import { speakLimit, visitorOf } from "@/lib/limit";
import { toKannadaScript } from "@/lib/reading";
import { fail, failFrom } from "@/lib/respond";
import { speak } from "@/lib/sarvam";
import { findVerse, wordsOf } from "@/lib/verses";

export const maxDuration = 30;
const cache = new Map<string, string>();

/** Speaks one Sanskrit word slowly, as a reading aid. */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const verse = findVerse(body?.verseId);
  const word = verse && wordsOf(verse)[body?.word];
  if (!word) return fail(400, "Unknown word.");

  const cached = cache.get(word);
  if (cached) return Response.json({ audio: cached });
  if (!speakLimit(visitorOf(req), Date.now()))
    return fail(429, "That is enough listening for now. Come back in an hour.");
  try {
    const audio = await speak(toKannadaScript(word), "kn-IN", { pace: 0.6 });
    cache.set(word, audio);
    return Response.json({ audio });
  } catch (e) {
    return failFrom(e);
  }
}
