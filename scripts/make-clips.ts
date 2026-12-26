// Make the ten test clips with a computer voice, as a quick check before recording a person.
//   npm run clips
import { mkdirSync, writeFileSync } from "node:fs";
import { speak } from "../lib/sarvam";
import { TAKES } from "./takes";

// Bulbul has no Sanskrit voice. Hindi voices drop the final "a" (bhaja -> bhaj), but Kannada
// keeps it, so the verse is written in Kannada script. The two Unicode blocks run in parallel.
const toKannada = (text: string) =>
  text.replace(/[\u0900-\u097F]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x380));

const PACE: Record<string, number> = { "01": 0.7, "03": 1.2 };

async function main() {
  mkdirSync("audio-synthetic", { recursive: true });
  for (const take of TAKES) {
    const speaker = Number(take.id) % 2 ? "shubh" : "priya";
    const wav = await speak(toKannada(take.said.join(" ")), "kn-IN", { speaker, pace: PACE[take.id] ?? 0.9 });
    writeFileSync(`audio-synthetic/${take.id}.wav`, Buffer.from(wav, "base64"));
    console.log(`${take.id}  ${take.what}`);
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
