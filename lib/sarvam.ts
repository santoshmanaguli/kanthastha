// The only file that talks to Sarvam. Server side only: it reads the API key.
import { WebSocket } from "ws";

const BASE = process.env.SARVAM_BASE_URL ?? "https://api.sarvam.ai";

export class SarvamError extends Error {
  constructor(
    readonly status: number,
    detail: string,
  ) {
    super(`Sarvam ${status}: ${detail}`);
  }
}

/** Trimmed, because a key pasted into a settings page can bring a line break with it. */
function apiKey(): string {
  const key = process.env.SARVAM_API_KEY?.trim();
  if (!key) throw new SarvamError(401, "SARVAM_API_KEY is not set");
  return key;
}

async function call<T>(path: string, makeBody?: () => FormData | string): Promise<T> {
  const key = apiKey();
  for (let attempt = 1; ; attempt++) {
    const body = makeBody?.();
    const startedAt = Date.now();
    const headers: Record<string, string> = { "api-subscription-key": key };
    if (typeof body === "string") headers["Content-Type"] = "application/json";
    const res = await fetch(BASE + path, {
      method: body === undefined ? "GET" : "POST",
      headers,
      body,
      signal: AbortSignal.timeout(45_000),
    });
    console.log(`[sarvam] ${path} -> ${res.status} in ${Date.now() - startedAt} ms`);
    if (res.ok) return (await res.json()) as T;
    const retry = res.status === 429 || res.status === 503;
    if (!retry || attempt === 3) throw new SarvamError(res.status, (await res.text()).slice(0, 500));
    await new Promise((r) => setTimeout(r, attempt * 1000));
  }
}

export type SttMode = "verbatim" | "transcribe";

/** Saaras: speech to text. At most 30 seconds of audio per request. */
export async function transcribe(audio: Blob, filename: string, language = "sa-IN", mode: SttMode = "verbatim") {
  const { transcript } = await call<{ transcript: string }>("/speech-to-text", () => {
    const form = new FormData();
    form.append("file", audio, filename);
    form.append("model", "saaras:v4");
    form.append("mode", mode);
    form.append("language_code", language);
    // `keyterms` is left out on purpose: giving Saaras the verse would push it
    // to "hear" the right words, which hides the mistakes we are looking for.
    return form;
  });
  return transcript ?? "";
}

/** Sarvam Translate: covers all 22 scheduled languages of India and English. */
export async function translate(text: string, from: string, to: string) {
  const res = await call<{ translated_text: string }>("/translate", () =>
    JSON.stringify({ input: text, source_language_code: from, target_language_code: to, model: "sarvam-translate:v1" }),
  );
  if (!res.translated_text) throw new SarvamError(502, "Translation returned no text");
  return res.translated_text;
}

/** Saaras in real time: send 16 kHz 16-bit audio, receive words while the person is still singing. */
export function openRealtime(language: string): WebSocket {
  const query = new URLSearchParams({
    model: "saaras:v4",
    language_code: language,
    stream_type: "fast",
    sample_rate: "16000",
  });
  return new WebSocket(`${BASE.replace(/^http/, "ws")}/speech-to-text-realtime/ws?${query}`, {
    headers: { "api-subscription-key": apiKey() },
  });
}

export type Message = { role: "system" | "user" | "assistant"; content: string };

/** Sarvam 105B, conversations variant: reasoning is off, so it answers quickly. */
export async function chat(messages: Message[]): Promise<string> {
  const res = await call<{ choices: { message: { content: string | null } }[] }>("/v2/chat/completions", () =>
    JSON.stringify({ model: "sarvam-105b-conversations", temperature: 0.2, max_tokens: 700, messages }),
  );
  const answer = res.choices[0]?.message.content?.replace(/[*#_`]/g, "").trim();
  if (!answer) throw new SarvamError(502, "The chat model returned no text");
  return answer;
}

type Block = { text: string; layout_tag: string; reading_order: number };
const NOT_TEXT = /header|footer|page.?number|image|figure/i;

/** Document AI: start reading a photo of a page. Without a language it reads any Indian script. */
export async function startReading(photo: Blob): Promise<string> {
  const { job_id } = await call<{ job_id: string }>("/doc-ai/v1/job/parse", () => {
    const form = new FormData();
    form.append("file", photo, "page.jpg");
    form.append("output_format", "json");
    form.append("content_type", "printed");
    form.append("auto_orient", "true");
    return form;
  });
  return job_id;
}

/** The text of the page, or null while Sarvam is still reading it. */
export async function readingResult(job: string): Promise<string | null> {
  const { status } = await call<{ status: string }>(`/doc-ai/v1/job/${job}/status`);
  if (status === "failed" || status === "rejected") throw new SarvamError(422, `The page was ${status}`);
  if (status !== "completed" && status !== "partially_completed") return null;
  const { documents } = await call<{ documents: { pages: { blocks: Block[] }[] }[] }>(`/doc-ai/v1/job/${job}/results`);
  return documents
    .flatMap((d) => d.pages)
    .flatMap((p) =>
      p.blocks.filter((b) => !NOT_TEXT.test(b.layout_tag)).sort((a, b) => a.reading_order - b.reading_order),
    )
    .map((b) =>
      b.text
        .replace(/<br\s*\/?>|<\/(p|tr|div)>/gi, "\n")
        .replace(/<[^>]+>/g, " ")
        .trim(),
    ) // prettier-ignore
    .filter(Boolean)
    .join("\n");
}

/** Bulbul: text to speech. Returns base64 WAV. It does not support Sanskrit. */
export async function speak(text: string, languageCode: string, voice: { speaker?: string; pace?: number } = {}) {
  const res = await call<{ audios: string[] }>("/text-to-speech", () =>
    JSON.stringify({ text: text.slice(0, 2500), language_code: languageCode, model: "bulbul:v3", pace: 0.9, ...voice }),
  );
  if (!res.audios[0]) throw new SarvamError(502, "Text to speech returned no audio");
  return res.audios[0];
}
