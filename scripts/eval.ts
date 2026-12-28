// Can Saaras hear memory mistakes? Ten recordings of verse 1, six with a planned mistake.
//   npm run eval:demo    simulated transcripts, no API key
//   npm run eval         your recordings in ./audio, named 01.m4a to 10.m4a
//   npm run eval:voice   computer-made clips in ./audio-synthetic (run npm run clips first)
import { readdirSync, writeFileSync } from "node:fs";
import { compare, type Mark } from "../lib/compare";
import type { SttMode } from "../lib/sarvam";
import { LIBRARY } from "../lib/library";
import { transcribeFile } from "./audio-file";
import { TAKES, WORDS } from "./takes";

const demo = process.argv.includes("--demo");
const dir = process.argv.includes("--synthetic") ? "audio-synthetic" : "audio";
const show = (word: string, mark: Mark) => (mark === "ok" ? word : mark === "unsure" ? `${word}?` : `[${word}]`);

async function run(mode: SttMode, files: string[], log: object[]) {
  console.log(`\n=== ${demo ? "demo" : mode} ===   [word] = mistake, word? = unclear`);
  let caught = 0,
    mistakes = 0,
    falseAlarms = 0,
    correctWords = 0,
    recorded = 0;
  for (const take of TAKES) {
    const file = files.find((f) => f.startsWith(take.id));
    if (!demo && !file) {
      console.log(`${take.id}  (no recording, skipped)`);
      continue;
    }
    recorded++;
    const heard = demo ? take.said.join(" ") : await transcribeFile(`${dir}/${file}`, mode);
    const { marks } = compare(LIBRARY[0].lines, heard);
    const flagged = marks.flatMap((m, k) => (m === "wrong" ? [k] : []));
    const hit = flagged.some((k) => take.wrong.includes(k));
    if (take.wrong.length) mistakes++;
    if (hit) caught++;
    falseAlarms += flagged.filter((k) => !take.wrong.includes(k)).length;
    correctWords += WORDS.length - take.wrong.length;
    const result = take.wrong.length ? (hit ? "CAUGHT" : "MISSED") : flagged.length ? "FALSE ALARM" : "CLEAN";
    console.log(
      `\n${take.id}  ${take.what}: ${result}\n    heard:  ${heard}\n    marked: ${WORDS.map((w, k) => show(w, marks[k])).join(" ")}`,
    );
    log.push({ mode, id: take.id, what: take.what, heard, marks, result });
  }
  if (!recorded) return console.log("\nNo recordings found in ./" + dir);
  const rate = falseAlarms / correctWords;
  console.log(`\nMistakes caught: ${caught}/${mistakes}`);
  console.log(`False alarms:    ${falseAlarms}/${correctWords} correct words (${Math.round(rate * 100)}%)`);
  if (demo) console.log("Demo only: this checks the comparison code, not Saaras.");
  else if (recorded < TAKES.length) console.log("Verdict: record all 10 before deciding.");
  else console.log(caught >= 5 && rate <= 0.1 ? "Verdict: GO" : "Verdict: NOT YET. Read the 'heard' lines to see why.");
}

async function main() {
  if (demo) return run("verbatim", [], []);
  const files = readdirSync(dir);
  const log: object[] = [];
  for (const mode of ["verbatim", "transcribe"] as const) await run(mode, files, log);
  writeFileSync(`results-${dir}.json`, JSON.stringify(log, null, 2));
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
