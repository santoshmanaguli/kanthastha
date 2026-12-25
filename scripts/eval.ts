// Can Saaras hear memory mistakes? Ten recordings of verse 1, six with a planned mistake.
//   npm run eval:demo    simulated transcripts, no API key
//   npm run eval         recordings in ./audio, named 01.m4a to 10.m4a
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { compare, type Mark } from "../lib/compare";
import { transcribeSanskrit, type SttMode } from "../lib/sarvam";
import { VERSES, wordsOf } from "../lib/verses";

const WORDS = wordsOf(VERSES[0]);
type Take = {
  id: string;
  what: string;
  wrong: number[]; // flagging any of these word positions counts as catching the mistake
  demo: string[];
};
const TAKES: Take[] = [
  { id: "01", what: "correct, slow", wrong: [], demo: WORDS },
  { id: "02", what: "correct, normal", wrong: [], demo: WORDS },
  { id: "03", what: "correct, fast", wrong: [], demo: WORDS },
  { id: "04", what: "correct, sung", wrong: [], demo: WORDS },
  { id: "05", what: "skip काले", wrong: [9], demo: WORDS.toSpliced(9, 1) },
  { id: "06", what: "नहि only once", wrong: [10, 11], demo: WORDS.toSpliced(10, 1) },
  { id: "07", what: "गच्छति for रक्षति", wrong: [12], demo: WORDS.with(12, "गच्छति") },
  { id: "08", what: "मूर्खमते for मूढमते", wrong: [6], demo: WORDS.with(6, "मूर्खमते") },
  { id: "09", what: "काले before सन्निहिते", wrong: [8, 9], demo: WORDS.with(8, WORDS[9]).with(9, WORDS[8]) },
  { id: "10", what: "stop before डुकृञ्करणे", wrong: [13], demo: WORDS.slice(0, 13) },
];

const demo = process.argv.includes("--demo");
const show = (word: string, mark: Mark) => (mark === "ok" ? word : mark === "unsure" ? `${word}?` : `[${word}]`);

async function run(mode: SttMode, files: string[], log: object[]) {
  console.log(`\n=== ${demo ? "demo" : mode} ===   [word] = mistake, word? = unclear`);
  let caught = 0, mistakes = 0, falseAlarms = 0, correctWords = 0, recorded = 0;
  for (const take of TAKES) {
    const file = files.find((f) => f.startsWith(take.id));
    if (!demo && !file) {
      console.log(`${take.id}  (no recording, skipped)`);
      continue;
    }
    recorded++;
    const heard = demo ? take.demo.join(" ") : await transcribeSanskrit(new Blob([readFileSync(`audio/${file}`)]), file!, mode);
    const { marks } = compare(WORDS, heard);
    const flagged = marks.flatMap((m, k) => (m === "wrong" ? [k] : []));
    const hit = flagged.some((k) => take.wrong.includes(k));
    if (take.wrong.length) mistakes++;
    if (hit) caught++;
    falseAlarms += flagged.filter((k) => !take.wrong.includes(k)).length;
    correctWords += WORDS.length - take.wrong.length;
    const result = take.wrong.length ? (hit ? "CAUGHT" : "MISSED") : flagged.length ? "FALSE ALARM" : "CLEAN";
    console.log(`\n${take.id}  ${take.what}: ${result}\n    heard:  ${heard}\n    marked: ${WORDS.map((w, k) => show(w, marks[k])).join(" ")}`);
    log.push({ mode, id: take.id, what: take.what, heard, marks, result });
  }
  if (!recorded) return console.log("\nNo recordings found in ./audio");
  const rate = falseAlarms / correctWords;
  console.log(`\nMistakes caught: ${caught}/${mistakes}`);
  console.log(`False alarms:    ${falseAlarms}/${correctWords} correct words (${Math.round(rate * 100)}%)`);
  if (demo) console.log("Demo only: this checks the comparison code, not Saaras.");
  else if (recorded < TAKES.length) console.log("Verdict: record all 10 before deciding.");
  else console.log(caught >= 5 && rate <= 0.1 ? "Verdict: GO" : "Verdict: NOT YET. Read the 'heard' lines to see why.");
}

async function main() {
  if (demo) return run("verbatim", [], []);
  const files = readdirSync("audio");
  const log: object[] = [];
  for (const mode of ["verbatim", "transcribe"] as const) await run(mode, files, log);
  writeFileSync("results.json", JSON.stringify(log, null, 2));
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
