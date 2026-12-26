"use client";

import { useEffect, useRef, useState } from "react";
import { toParts, toWav } from "@/lib/audio";
import { compare, type Comparison, type Mark } from "@/lib/compare";
import { LANGUAGES, type LanguageCode } from "@/lib/languages";
import { levelState, meterPercent, type LevelState } from "@/lib/level";
import { reading } from "@/lib/reading";
import { dueLabel, next, type Progress } from "@/lib/schedule";
import { VERSES, wordsOf } from "@/lib/verses";
import { useRecorder } from "./useRecorder";

type Result = Comparison & { heard: string; ms: number; parts: number };
type Book = Record<string, Progress>;

const STORE = "kanthastha:progress";
const MARK_LABEL: Record<Mark, string> = { ok: "", unsure: "unclear", wrong: "missed or changed" };
const LEVEL_LABEL: Record<LevelState, string> = {
  silent: "No sound. Check the microphone below.",
  quiet: "Too quiet. Move closer.",
  good: "Good. The microphone hears you.",
  loud: "Too loud. Move back a little.",
};

async function post<T>(url: string, body: FormData | object): Promise<T> {
  const init: RequestInit =
    body instanceof FormData
      ? { body }
      : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
  const res = await fetch(url, { method: "POST", ...init }).catch(() => null);
  if (!res) throw new Error("Could not reach the app. Check your connection and try again.");
  const answer = await res.json().catch(() => null);
  if (!res.ok || !answer) throw new Error(answer?.error ?? "Something went wrong. Try again.");
  return answer as T;
}

function summary(r: Result, peeked: boolean): string {
  const missed = r.marks.filter((m) => m === "wrong").length;
  const unsure = r.marks.filter((m) => m === "unsure").length;
  if (!r.heard.trim())
    return "Sound was recorded, but no words were recognised. Sing closer to the microphone, a little slower.";
  if (!r.heardEnough) return "That did not sound like this verse. Try again.";
  if (missed) return `${missed} ${missed === 1 ? "word" : "words"} missed or changed. This verse comes back tomorrow.`;
  if (r.extra) return "Every word is there, but something extra was said. This verse comes back tomorrow.";
  if (peeked) return "Every word is there, with some help. This verse comes back tomorrow.";
  return unsure ? "Every word is there. The dotted ones were not heard clearly." : "Every word is there.";
}

export function Practice() {
  const [verseId, setVerseId] = useState(VERSES[0].id);
  const [shown, setShown] = useState<Set<number>>(new Set()); // words uncovered before reciting
  const [live, setLive] = useState<Mark[]>([]); // marks so far, while reciting
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState<"" | "checking" | "speaking">("");
  const [error, setError] = useState("");
  const [letters, setLetters] = useState(true);
  const [language, setLanguage] = useState<LanguageCode>("kn-IN");
  const [audio, setAudio] = useState("");
  const [book, setBook] = useState<Book>({});
  const [now, setNow] = useState(0);
  const attempt = useRef(0); // late live answers from an earlier attempt are ignored
  const pieces = useRef<string[]>([]);

  useEffect(() => {
    setNow(Date.now());
    try {
      setBook(JSON.parse(localStorage.getItem(STORE) ?? "{}"));
    } catch {
      // Progress is a convenience; practice works without it.
    }
  }, []);

  const verse = VERSES.find((v) => v.id === verseId)!;
  const total = wordsOf(verse).length;

  async function onPiece(samples: Float32Array<ArrayBuffer>) {
    const mine = attempt.current;
    const at = pieces.current.push("") - 1; // keep the order even if answers arrive out of order
    try {
      const form = new FormData();
      form.append("audio", toWav(samples), "live.wav");
      const { heard } = await post<{ heard: string }>("/api/listen", form);
      if (mine !== attempt.current) return;
      pieces.current[at] = heard;
      setLive(compare(verse.lines, pieces.current.join(" ")).marks);
    } catch {
      // Live words are a preview. The check after Stop is the one that counts.
    }
  }

  async function onDone(samples: Float32Array<ArrayBuffer>) {
    if (!samples.length) {
      setError("The microphone gave no sound. Choose another microphone below, or check that it is not muted.");
      return;
    }
    const peeked = shown.size > 0;
    setBusy("checking");
    try {
      const form = new FormData();
      form.append("verseId", verseId);
      for (const part of toParts(samples)) form.append("audio", part, "part.wav");
      const r = await post<Result>("/api/recite", form);
      setResult(r);
      if (!r.heardEnough) return; // a bad recording says nothing about memory
      const clean = !peeked && !r.extra && !r.marks.includes("wrong");
      const at = Date.now();
      const updated = { ...book, [verseId]: next(book[verseId], clean, at) };
      setBook(updated);
      setNow(at);
      try {
        localStorage.setItem(STORE, JSON.stringify(updated));
      } catch {}
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  const recorder = useRecorder({ onPiece, onDone });

  function reset() {
    attempt.current++;
    pieces.current = [];
    setLive([]);
    setShown(new Set());
    setResult(null);
    setError("");
  }

  function begin() {
    attempt.current++;
    pieces.current = [];
    setLive([]);
    setError("");
    void recorder.start();
  }

  function choose(id: string) {
    setVerseId(id);
    setAudio("");
    reset();
  }

  async function play(url: string, body: object, use: (audio: string) => void) {
    setBusy("speaking");
    setError("");
    try {
      use((await post<{ audio: string }>(url, body)).audio);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  const sayWord = (word: number) =>
    play("/api/say", { verseId, word }, (a) => void new Audio(`data:audio/wav;base64,${a}`).play());

  const locked = recorder.recording || busy !== "";
  const allShown = shown.size === total;
  const level = levelState(recorder.recent);
  const warming = recorder.seconds < 2 && level === "silent";
  let index = 0;

  return (
    <main>
      <header>
        <h1>
          <span lang="sa">कण्ठस्थ</span> Kaṇṭhastha
        </h1>
        <p>Recite the verse from memory. The slate shows which words you missed.</p>
      </header>

      <nav aria-label="Verses">
        {VERSES.map((v) => (
          <button key={v.id} aria-pressed={v.id === verseId} disabled={locked} onClick={() => choose(v.id)}>
            {v.title}
            <small>{now ? dueLabel(book[v.id], now) : "\u00a0"}</small>
          </button>
        ))}
      </nav>

      <div className="columns">
        <div>
          <section className="slate" aria-label={verse.title}>
            <div className="verse">
              {verse.lines.map((words, l) => (
                <p key={l}>
                  {words.map((word) => {
                    const k = index++;
                    const heardLive = !result && live[k] && live[k] !== "wrong" ? "live" : undefined;
                    const mark = result?.heardEnough ? result.marks[k] : heardLive;
                    const open = mark || shown.has(k);
                    return (
                      <button
                        key={k}
                        className={`word ${open ? (mark ?? "peeked") : "covered"}`}
                        disabled={locked}
                        aria-label={open ? undefined : `Uncover word ${k + 1}`}
                        title={open ? "Hear this word slowly" : undefined}
                        onClick={() => (open ? sayWord(k) : setShown(new Set(shown).add(k)))}
                      >
                        <span lang="sa">{word}</span>
                        {letters && <small>{reading(word)}</small>}
                        {result && mark && mark !== "ok" && mark !== "live" && (
                          <span className="sr"> ({MARK_LABEL[mark]})</span>
                        )}
                      </button>
                    );
                  })}
                </p>
              ))}
            </div>

            {recorder.recording && (
              <div className={`meter ${level}`}>
                <div className="bar" aria-hidden="true">
                  <span style={{ width: `${meterPercent(recorder.level)}%` }} />
                </div>
                <p role="status">{warming ? "Listening." : LEVEL_LABEL[level]}</p>
              </div>
            )}

            <div className="controls">
              {recorder.recording ? (
                <button className="main live" onClick={recorder.stop}>
                  Stop and check
                </button>
              ) : result ? (
                <button className="main" disabled={locked} onClick={reset}>
                  Cover and try again
                </button>
              ) : (
                <button className="main" disabled={locked} onClick={begin}>
                  {busy === "checking" ? "Checking" : "Start reciting"}
                </button>
              )}
              {!result && !recorder.recording && (
                <button
                  disabled={locked}
                  onClick={() => setShown(allShown ? new Set() : new Set(Array.from({ length: total }, (_, k) => k)))}
                >
                  {allShown ? "Cover the verse" : "Show the verse"}
                </button>
              )}
              {recorder.recording ? (
                <span className="time">
                  {recorder.seconds} of {recorder.limit} seconds
                </span>
              ) : (
                <label>
                  <input type="checkbox" checked={letters} onChange={(e) => setLetters(e.target.checked)} /> English
                  letters
                </label>
              )}
            </div>
            {letters && !recorder.recording && (
              <p className="hint">
                Tap an uncovered word to hear it slowly. Read aa as in father, ee as in see, e as in they.
              </p>
            )}
          </section>

          {recorder.mics.length > 1 && (
            <p className="mic">
              <label>
                Microphone{" "}
                <select value={recorder.micId} disabled={locked} onChange={(e) => recorder.chooseMic(e.target.value)}>
                  {recorder.mics.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name || "Unnamed microphone"}
                    </option>
                  ))}
                </select>
              </label>
            </p>
          )}

          <div role="status" className="status">
            {recorder.recording && <p>Words appear on the slate a few seconds after you sing them.</p>}
            {busy === "checking" && <p>Checking the whole recitation.</p>}
            {result && <p className="verdict">{summary(result, shown.size > 0)}</p>}
            {result && (
              <p className="heard">
                Heard: <span lang="sa">{result.heard || "no words"}</span>
              </p>
            )}
          </div>
          {(error || recorder.error) && (
            <p role="alert" className="error">
              {error || recorder.error}
            </p>
          )}
          {result?.heardEnough && (
            <p className="legend">
              <span className="word wrong">red, struck</span> missed or changed
              <span className="word unsure">dotted</span> not heard clearly
            </p>
          )}
          {result && (
            <details>
              <summary>How this was checked</summary>
              <ol>
                <li>
                  Your recording went to this app&apos;s server in {result.parts}{" "}
                  {result.parts === 1 ? "part" : "parts"}.
                </li>
                <li>
                  The server sent it to Sarvam&apos;s Saaras v4, which wrote down the words in{" "}
                  {(result.ms / 1000).toFixed(1)} seconds.
                </li>
                <li>The app compared those words with the verse, letter by letter. No AI is used for the marking.</li>
              </ol>
            </details>
          )}
        </div>

        <aside>
          <section className="meaning">
            <h2>Meaning</h2>
            <div className="languages" role="group" aria-label="Language of the meaning">
              {(Object.keys(LANGUAGES) as LanguageCode[]).map((code) => (
                <button
                  key={code}
                  aria-pressed={code === language}
                  disabled={locked}
                  onClick={() => {
                    setLanguage(code);
                    setAudio("");
                  }}
                >
                  {LANGUAGES[code]}
                </button>
              ))}
            </div>
            <p lang={language}>{verse.meaning[language]}</p>
            {audio ? (
              <audio controls autoPlay src={`data:audio/wav;base64,${audio}`} />
            ) : (
              <button disabled={locked} onClick={() => play("/api/speak", { verseId, language }, setAudio)}>
                {busy === "speaking" ? "Preparing" : `Listen in ${LANGUAGES[language]}`}
              </button>
            )}
          </section>

          <footer>
            Checks which words you remembered. It does not judge pronunciation or svara, and the slow voice is a
            computer. Learn recitation from a teacher.
          </footer>
        </aside>
      </div>
    </main>
  );
}
