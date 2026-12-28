import { photoLimit, visitorOf } from "@/lib/limit";
import { fail, failFrom } from "@/lib/respond";
import { readingResult, startReading } from "@/lib/sarvam";

export const maxDuration = 60;
const MAX_BYTES = 4 * 1024 * 1024;
const UNREADABLE = "Sarvam could not read that photo. Try a flat, sharp, well-lit one.";

/** Starts reading a photo of a book page and returns a job to ask about. */
export async function POST(req: Request) {
  const photo = (await req.formData().catch(() => null))?.get("photo");
  if (!(photo instanceof File) || photo.size === 0) return fail(400, "No photo was received. Choose it again.");
  if (photo.type !== "image/jpeg") return fail(400, "That is not a photo.");
  if (photo.size > MAX_BYTES) return fail(413, "The photo is too large.");
  if (!photoLimit(visitorOf(req), Date.now())) return fail(429, "That is enough photos for now. Come back in an hour.");
  try {
    return Response.json({ job: await startReading(photo) });
  } catch (e) {
    return failFrom(e, UNREADABLE);
  }
}

/** The words on the page, or null while it is still being read. */
export async function GET(req: Request) {
  const job = new URL(req.url).searchParams.get("job") ?? "";
  if (!/^[\w-]{8,80}$/.test(job)) return fail(400, "Unknown photo.");
  try {
    return Response.json({ text: await readingResult(job) });
  } catch (e) {
    return failFrom(e, UNREADABLE);
  }
}
