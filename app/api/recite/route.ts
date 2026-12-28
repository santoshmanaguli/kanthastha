import { compare } from "@/lib/compare";
import { reciteLimit, visitorOf } from "@/lib/limit";
import { fail, failFrom } from "@/lib/respond";
import { transcribeSanskrit } from "@/lib/sarvam";
import { findVerse } from "@/lib/verses";

export const maxDuration = 60;
const MAX_PARTS = 6;
const MAX_BYTES = 1024 * 1024; // 30 seconds of 16 kHz WAV is just under this

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const verse = findVerse(form?.get("verseId"));
  const parts = (form?.getAll("audio") ?? []).filter((p) => p instanceof File);
  if (!verse) return fail(400, "Unknown verse.");
  if (!parts.length) return fail(400, "No recording was received. Record it again.");
  if (parts.length > MAX_PARTS || parts.some((p) => p.size > MAX_BYTES)) return fail(413, "The recording is too long.");

  if (!reciteLimit(visitorOf(req), Date.now()))
    return fail(429, "That is enough recitations for now. Come back in an hour.");

  try {
    const startedAt = Date.now();
    const heard = (await Promise.all(parts.map((p) => transcribeSanskrit(p, "part.wav")))).join(" ");
    return Response.json({ ms: Date.now() - startedAt, parts: parts.length, heard, ...compare(verse.lines, heard) });
  } catch (e) {
    return failFrom(e);
  }
}
