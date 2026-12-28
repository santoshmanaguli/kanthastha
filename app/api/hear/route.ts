import { isLanguage } from "@/lib/languages";
import { liveLimit, visitorOf } from "@/lib/limit";
import { fail, failFrom } from "@/lib/respond";
import { transcribe } from "@/lib/sarvam";

export const maxDuration = 30;
const MAX_BYTES = 512 * 1024; // about 16 seconds

/** Turns a spoken search or question into text. Without a language, Saaras works out which one it is. */
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const audio = form?.get("audio");
  const language = form?.get("language") ?? "unknown";
  if (language !== "unknown" && !isLanguage(language)) return fail(400, "Unknown language.");
  if (!(audio instanceof File) || audio.size === 0) return fail(400, "No recording was received.");
  if (audio.size > MAX_BYTES) return fail(413, "The recording is too long.");
  if (!liveLimit(visitorOf(req), Date.now())) return fail(429, "That is enough for now. Come back in an hour.");
  try {
    return Response.json({ text: (await transcribe(audio, "speech.wav", language, "transcribe")).trim() });
  } catch (e) {
    return failFrom(e);
  }
}
