import { SarvamError } from "./sarvam";

export const fail = (status: number, error: string) => Response.json({ error }, { status });

/** Log the real cause on the server and give the learner something they can act on. */
export function failFrom(e: unknown, unreadable = "Sarvam could not read that recording. Record it again.") {
  console.error(e);
  if (e instanceof SarvamError) {
    if (e.status === 401 || e.status === 403)
      return fail(500, "The server's Sarvam API key is missing or not accepted.");
    if (e.status === 402) return fail(503, "The Sarvam credits for this app have run out.");
    if (e.status === 429) return fail(503, "Sarvam is busy. Wait a minute and try again.");
    if (e.status === 400 || e.status === 413 || e.status === 422) return fail(400, unreadable);
  }
  return fail(502, "Could not reach Sarvam. Try again.");
}
