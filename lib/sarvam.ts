// The only file that talks to Sarvam. Server side only: it reads the API key.
const BASE = process.env.SARVAM_BASE_URL ?? "https://api.sarvam.ai";

export class SarvamError extends Error {
  constructor(
    readonly status: number,
    detail: string,
  ) {
    super(`Sarvam ${status}: ${detail}`);
  }
}

async function call<T>(path: string, makeBody: () => FormData | string): Promise<T> {
  const key = process.env.SARVAM_API_KEY;
  if (!key) throw new SarvamError(401, "SARVAM_API_KEY is not set");
  for (let attempt = 1; ; attempt++) {
    const body = makeBody();
    const headers: Record<string, string> = { "api-subscription-key": key };
    if (typeof body === "string") headers["Content-Type"] = "application/json";
    const res = await fetch(BASE + path, { method: "POST", headers, body, signal: AbortSignal.timeout(45_000) });
    if (res.ok) return (await res.json()) as T;
    const retry = res.status === 429 || res.status === 503;
    if (!retry || attempt === 3) throw new SarvamError(res.status, (await res.text()).slice(0, 500));
    await new Promise((r) => setTimeout(r, attempt * 1000));
  }
}

export type SttMode = "verbatim" | "transcribe";

/** Saaras: speech to text. At most 30 seconds of audio per request. */
export async function transcribeSanskrit(audio: Blob, filename: string, mode: SttMode = "verbatim") {
  const { transcript } = await call<{ transcript: string }>("/speech-to-text", () => {
    const form = new FormData();
    form.append("file", audio, filename);
    form.append("model", "saaras:v4");
    form.append("mode", mode);
    form.append("language_code", "sa-IN");
    // `keyterms` is left out on purpose: giving Saaras the verse would push it
    // to "hear" the right words, which hides the mistakes we are looking for.
    return form;
  });
  return transcript ?? "";
}

/** Sarvam 105B, conversations variant (reasoning off, so all tokens go to the answer). */
export async function chat(system: string, user: string) {
  const res = await call<{ choices: { message: { content: string | null } }[] }>("/v2/chat/completions", () =>
    JSON.stringify({
      model: "sarvam-105b-conversations",
      temperature: 0.2,
      max_tokens: 600,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  );
  const text = res.choices[0]?.message.content?.trim();
  if (!text) throw new SarvamError(502, "The language model returned no text");
  return text;
}

/** Bulbul: text to speech. Returns base64 WAV. It does not support Sanskrit. */
export async function speak(text: string, languageCode: string, voice: { speaker?: string; pace?: number } = {}) {
  const res = await call<{ audios: string[] }>("/text-to-speech", () =>
    JSON.stringify({ text: text.slice(0, 2500), language_code: languageCode, model: "bulbul:v3", pace: 0.9, ...voice }),
  );
  if (!res.audios[0]) throw new SarvamError(502, "Text to speech returned no audio");
  return res.audios[0];
}
