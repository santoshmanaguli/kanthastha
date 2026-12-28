import { hasVoice, isLanguage } from "@/lib/languages";
import { speakLimit, visitorOf } from "@/lib/limit";
import { meaningOf } from "@/lib/meaning";
import { fail, failFrom } from "@/lib/respond";
import { speak } from "@/lib/sarvam";
import { findVerse } from "@/lib/verses";

export const maxDuration = 60;

// The audio depends only on verse and language, so pay for each pair once per server.
const cache = new Map<string, string>();

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const verse = findVerse(body?.verseId);
  const language = body?.language;
  if (!verse) return fail(400, "Unknown verse.");
  if (!isLanguage(language) || !hasVoice(language)) return fail(400, "Unknown language.");

  const id = `${verse.id}:${language}`;
  const cached = cache.get(id);
  if (cached) return Response.json({ audio: cached });
  if (!speakLimit(visitorOf(req), Date.now()))
    return fail(429, "That is enough listening for now. Come back in an hour.");

  try {
    const audio = await speak(await meaningOf(verse, language), language);
    cache.set(id, audio);
    return Response.json({ audio });
  } catch (e) {
    return failFrom(e);
  }
}
