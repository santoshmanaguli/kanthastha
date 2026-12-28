import { isSource } from "@/lib/languages";
import { liveLimit, visitorOf } from "@/lib/limit";
import { fail, failFrom } from "@/lib/respond";
import { transcribe } from "@/lib/sarvam";

export const maxDuration = 30;
const MAX_BYTES = 512 * 1024; // live pieces are about 5 to 9 seconds

/** Transcribes one short piece while the person is still reciting, if a WebSocket is not available. */
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const audio = form?.get("audio");
  const language = form?.get("language");
  if (!isSource(language)) return fail(400, "Unknown language.");
  if (!(audio instanceof File) || audio.size === 0) return fail(400, "No recording was received.");
  if (audio.size > MAX_BYTES) return fail(413, "The recording is too long.");
  if (!liveLimit(visitorOf(req), Date.now())) return fail(429, "Live checking is paused for now.");
  try {
    return Response.json({ heard: await transcribe(audio, "live.wav", language) });
  } catch (e) {
    return failFrom(e);
  }
}
