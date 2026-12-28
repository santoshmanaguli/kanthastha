// The ten test clips of verse 1. Six contain a planned mistake.
import { LIBRARY, wordsOf } from "../lib/library";

export const WORDS = wordsOf(LIBRARY[0]);
export type Take = {
  id: string;
  what: string;
  wrong: number[]; // flagging any of these word positions counts as catching the mistake
  said: string[]; // the words spoken in this clip
};
export const TAKES: Take[] = [
  { id: "01", what: "correct, slow", wrong: [], said: WORDS },
  { id: "02", what: "correct, normal", wrong: [], said: WORDS },
  { id: "03", what: "correct, fast", wrong: [], said: WORDS },
  { id: "04", what: "correct, sung", wrong: [], said: WORDS },
  { id: "05", what: "skip काले", wrong: [9], said: WORDS.toSpliced(9, 1) },
  { id: "06", what: "नहि only once", wrong: [10, 11], said: WORDS.toSpliced(10, 1) },
  { id: "07", what: "गच्छति for रक्षति", wrong: [12], said: WORDS.with(12, "गच्छति") },
  { id: "08", what: "मूर्खमते for मूढमते", wrong: [6], said: WORDS.with(6, "मूर्खमते") },
  { id: "09", what: "काले before सन्निहिते", wrong: [8, 9], said: WORDS.with(8, WORDS[9]).with(9, WORDS[8]) },
  { id: "10", what: "stop before डुकृञ्करणे", wrong: [13], said: WORDS.slice(0, 13) },
];
