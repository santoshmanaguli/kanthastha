import { compare } from "@/lib/compare";
import { reciteLimit, visitorOf } from "@/lib/limit";
import { fail, failFrom } from "@/lib/respond";
import { transcribeSanskrit } from "@/lib/sarvam";
import { findVerse, wordsOf } from "@/lib/verses";

export const maxDuration = 60;
const MAX_BYTES = 4 * 1024 * 1024;

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const verse = findVerse(form?.get("verseId"));
  const audio = form?.get("audio");
  if (!verse) return fail(400, "Unknown verse.");
  if (!(audio instanceof File) || audio.size === 0) return fail(400, "No recording was received. Record it again.");
  if (audio.size > MAX_BYTES) return fail(413, "The recording is too long. Keep it under 30 seconds.");

  if (!reciteLimit(visitorOf(req), Date.now())) return fail(429, "That is enough recitations for now. Come back in an hour.");

  try {
    // Browsers send types like "audio/webm;codecs=opus"; keep only the plain type.
    const type = audio.type.split(";")[0];
    const clean = new Blob([await audio.arrayBuffer()], { type });
    const heard = await transcribeSanskrit(clean, type === "audio/mp4" ? "recitation.mp4" : "recitation.webm");
    return Response.json({ heard, ...compare(wordsOf(verse), heard) });
  } catch (e) {
    return failFrom(e);
  }
}
