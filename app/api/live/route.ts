import { upgradeWebSocket } from "@vercel/functions";
import { isSource } from "@/lib/languages";
import { liveLimit, visitorOf } from "@/lib/limit";
import { relay, sameOrigin } from "@/lib/relay";
import { fail } from "@/lib/respond";

export const maxDuration = 120;

/** Real-time words, on Vercel. On your own computer scripts/server.ts does the same. */
export async function GET(req: Request) {
  if (!sameOrigin(req.headers.get("origin"), req.headers.get("host"))) return fail(403, "Not allowed.");
  if (!process.env.SARVAM_API_KEY) return fail(500, "The server's Sarvam API key is missing.");
  if (!liveLimit(visitorOf(req), Date.now())) return fail(429, "Live checking is paused for now.");
  const language = new URL(req.url).searchParams.get("language");
  if (!isSource(language)) return fail(400, "Unknown language.");
  return upgradeWebSocket((socket) => relay(socket, language));
}
