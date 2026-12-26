// Make the ten test clips with a computer voice, as a quick check before recording a person.
//   npm run clips
import { mkdirSync, writeFileSync } from "node:fs";
import { toKannadaScript } from "../lib/reading";
import { speak } from "../lib/sarvam";
import { TAKES } from "./takes";

const PACE: Record<string, number> = { "01": 0.7, "03": 1.2 };

async function main() {
  mkdirSync("audio-synthetic", { recursive: true });
  for (const take of TAKES) {
    const speaker = Number(take.id) % 2 ? "shubh" : "priya";
    const wav = await speak(toKannadaScript(take.said.join(" ")), "kn-IN", { speaker, pace: PACE[take.id] ?? 0.9 });
    writeFileSync(`audio-synthetic/${take.id}.wav`, Buffer.from(wav, "base64"));
    console.log(`${take.id}  ${take.what}`);
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
