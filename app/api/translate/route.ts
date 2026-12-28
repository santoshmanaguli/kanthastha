import { isLanguage } from "@/lib/languages";
import { speakLimit, visitorOf } from "@/lib/limit";
import { meaningOf } from "@/lib/meaning";
import { fail, failFrom } from "@/lib/respond";
import { findVerse } from "@/lib/verses";

export const maxDuration = 30;

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const verse = findVerse(body?.verseId);
  if (!verse) return fail(400, "Unknown verse.");
  if (!isLanguage(body.language)) return fail(400, "Unknown language.");
  if (!speakLimit(visitorOf(req), Date.now())) return fail(429, "That is enough for now. Come back in an hour.");
  try {
    return Response.json({ text: await meaningOf(verse, body.language) });
  } catch (e) {
    return failFrom(e);
  }
}
