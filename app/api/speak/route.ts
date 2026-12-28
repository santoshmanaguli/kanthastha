import { hasVoice, isLanguage } from "@/lib/languages";
import { speakLimit, visitorOf } from "@/lib/limit";
import { fail, failFrom } from "@/lib/respond";
import { speak } from "@/lib/sarvam";

export const maxDuration = 60;
const LONGEST = 1200;
const cache = new Map<string, string>();

/** Reads a meaning aloud. */
export async function POST(req: Request) {
  const { text, language } = (await req.json().catch(() => null)) ?? {};
  if (typeof text !== "string" || !text.trim() || text.length > LONGEST) return fail(400, "That text is too long.");
  if (!isLanguage(language) || !hasVoice(language)) return fail(400, "There is no voice for this language.");

  const id = `${language}:${text}`;
  const cached = cache.get(id);
  if (cached) return Response.json({ audio: cached });
  if (!speakLimit(visitorOf(req), Date.now()))
    return fail(429, "That is enough listening for now. Come back in an hour.");
  try {
    const audio = await speak(text, language);
    cache.set(id, audio);
    return Response.json({ audio });
  } catch (e) {
    return failFrom(e);
  }
}
