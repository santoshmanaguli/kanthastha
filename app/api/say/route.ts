import { hasVoice, isSource } from "@/lib/languages";
import { speakLimit, visitorOf } from "@/lib/limit";
import { toKannadaScript } from "@/lib/reading";
import { fail, failFrom } from "@/lib/respond";
import { speak } from "@/lib/sarvam";

export const maxDuration = 30;
const LONGEST = 80; // letters; long Sanskrit compounds fit
const cache = new Map<string, string>();

/** Speaks one word slowly, as a reading aid. */
export async function POST(req: Request) {
  const { word, language } = (await req.json().catch(() => null)) ?? {};
  if (typeof word !== "string" || !word || word.length > LONGEST || /\s/.test(word)) return fail(400, "Unknown word.");
  if (!isSource(language)) return fail(400, "Unknown language.");
  if (language !== "sa-IN" && !hasVoice(language)) return fail(400, "There is no voice for this language.");

  const id = `${language}:${word}`;
  const cached = cache.get(id);
  if (cached) return Response.json({ audio: cached });
  if (!speakLimit(visitorOf(req), Date.now()))
    return fail(429, "That is enough listening for now. Come back in an hour.");
  try {
    const audio =
      language === "sa-IN"
        ? await speak(toKannadaScript(word), "kn-IN", { pace: 0.6 })
        : await speak(word, language, { pace: 0.6 });
    cache.set(id, audio);
    return Response.json({ audio });
  } catch (e) {
    return failFrom(e);
  }
}
