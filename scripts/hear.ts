// Show what Saaras hears in every file in ./audio, whatever the files are called.
//   npm run hear
import { readdirSync } from "node:fs";
import { compare } from "../lib/compare";
import { LIBRARY, wordsOf } from "../lib/library";
import { transcribeFile } from "./audio-file";

const WORDS = wordsOf(LIBRARY[0]);

async function main() {
  for (const file of readdirSync("audio").filter((f) => !f.startsWith("."))) {
    const heard = await transcribeFile(`audio/${file}`, "verbatim");
    const { marks, extra } = compare(LIBRARY[0].lines, heard);
    const shown = WORDS.map((w, k) => (marks[k] === "ok" ? w : marks[k] === "unsure" ? `${w}?` : `[${w}]`));
    console.log(
      `\n${file}${extra ? "  (something extra was said)" : ""}\n    heard:  ${heard}\n    marked: ${shown.join(" ")}`,
    );
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
