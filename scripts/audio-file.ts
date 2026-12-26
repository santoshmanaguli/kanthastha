import { readFileSync } from "node:fs";
import { OfflineAudioContext } from "node-web-audio-api";
import { prepare, SAMPLE_RATE } from "../lib/audio";
import { transcribeSanskrit, type SttMode } from "../lib/sarvam";

/** Transcribe an audio file of any length, the same way the app does. */
export async function transcribeFile(path: string, mode: SttMode): Promise<string> {
  const context = new OfflineAudioContext(1, 1, SAMPLE_RATE);
  const audio = await context.decodeAudioData(new Uint8Array(readFileSync(path)).buffer);
  const heard: string[] = [];
  for (const part of prepare(audio)) heard.push(await transcribeSanskrit(part, "part.wav", mode));
  return heard.join(" ");
}
