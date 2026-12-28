import { isLanguage, isSource } from "@/lib/languages";
import { translateLimit, visitorOf } from "@/lib/limit";
import { fail, failFrom } from "@/lib/respond";
import { translate } from "@/lib/sarvam";

export const maxDuration = 30;
const LONGEST = 1200;
const cache = new Map<string, string>();

export async function POST(req: Request) {
  const { text, from, to } = (await req.json().catch(() => null)) ?? {};
  if (typeof text !== "string" || !text.trim() || text.length > LONGEST) return fail(400, "That text is too long.");
  if (!isSource(from) || !isLanguage(to)) return fail(400, "Unknown language.");

  const id = `${from}:${to}:${text}`;
  const cached = cache.get(id);
  if (cached) return Response.json({ text: cached });
  if (!translateLimit(visitorOf(req), Date.now())) return fail(429, "That is enough for now. Come back in an hour.");
  try {
    const translated = await translate(text, from, to);
    cache.set(id, translated);
    return Response.json({ text: translated });
  } catch (e) {
    return failFrom(e);
  }
}
