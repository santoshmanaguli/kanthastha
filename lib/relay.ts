import type { RawData, WebSocket as BrowserSocket } from "ws";
import { openRealtime } from "./sarvam";

const LONGEST_MS = 100_000; // the app stops recording at 90 seconds
const MAX_FRAME = 8_000; // bytes; a 100 ms frame is 3,200

/**
 * Passes microphone audio from one browser to Sarvam, and the words back while the
 * person is still singing. The API key never leaves the server.
 */
export function relay(browser: BrowserSocket) {
  const sarvam = openRealtime();
  const waiting: Uint8Array<ArrayBuffer>[] = [];
  const startedAt = Date.now();
  const timer = setTimeout(() => browser.close(), LONGEST_MS);
  const tell = (message: object) => {
    if (browser.readyState === browser.OPEN) browser.send(JSON.stringify(message));
  };

  browser.on("message", (data: RawData, isBinary: boolean) => {
    if (!isBinary || !Buffer.isBuffer(data) || data.length > MAX_FRAME) return;
    const bytes = new Uint8Array(data);
    if (sarvam.readyState === WebSocket.OPEN) sarvam.send(bytes);
    else if (waiting.length < 100) waiting.push(bytes);
  });
  browser.on("close", () => {
    clearTimeout(timer);
    if (sarvam.readyState === WebSocket.OPEN) sarvam.send(JSON.stringify({ event: "end" }));
    setTimeout(() => sarvam.close(), 500);
  });

  sarvam.onopen = () => {
    for (const bytes of waiting.splice(0)) sarvam.send(bytes);
  };
  sarvam.onmessage = ({ data }) => {
    const { event, text = "" } = JSON.parse(String(data)) as { event: string; text?: string };
    if (event === "session.begin") tell({ kind: "ready" });
    else if (event === "transcript.partial") tell({ kind: "partial", text });
    else if (event === "transcript.final") tell({ kind: "final", text });
    else if (event.includes("error")) console.error("[sarvam] realtime", String(data).slice(0, 300));
  };
  sarvam.onclose = ({ code, reason }) => {
    console.log(`[sarvam] realtime closed ${code} ${reason} after ${Date.now() - startedAt} ms`);
    if (browser.readyState === browser.OPEN) browser.close();
  };
}

/** WebSockets are not covered by the browser's same-origin rule, so it is checked by hand. */
export const sameOrigin = (origin: string | null | undefined, host: string | null | undefined) =>
  !!origin && URL.canParse(origin) && new URL(origin).host === host;
