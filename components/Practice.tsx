"use client";

import { useEffect, useRef, useState } from "react";
import { toParts, toWav } from "@/lib/audio";
import { compare, type Comparison, type Mark } from "@/lib/compare";
import { hasVoice, LANGUAGES, type LanguageCode } from "@/lib/languages";
import { LIBRARY, wordsOf, type Text } from "@/lib/library";
import { reading } from "@/lib/reading";
import { inScript } from "@/lib/script";
import { next, type Progress } from "@/lib/schedule";
import { openLive } from "./live";
import { MicPanel } from "./MicPanel";
import { TextPicker } from "./TextPicker";
import { useRecorder } from "./useRecorder";

type Result = Comparison & { heard: string; ms: number; parts: number };
type Book = Record<string, Progress>;

const STORE = "kanthastha:progress";
const MARK_LABEL: Record<Mark, string> = { ok: "", unsure: "unclear", wrong: "missed or changed" };
const OWN = "kanthastha:own";
const MAIN: LanguageCode[] = ["kn-IN", "mr-IN", "hi-IN", "en-IN"];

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
  if (!r.heardEnough) return "That did not sound like this text. Try again.";
  if (missed) return `${missed} ${missed === 1 ? "word" : "words"} missed or changed. This one comes back tomorrow.`;
  if (r.extra) return "Every word is there, but something extra was said. This one comes back tomorrow.";
  if (peeked) return "Every word is there, with some help. This one comes back tomorrow.";
  return unsure ? "Every word is there. The dotted ones were not heard clearly." : "Every word is there.";
}

export function Practice() {
  const [verseId, setVerseId] = useState(LIBRARY[0].id);
  const [shown, setShown] = useState<Set<number>>(new Set()); // words uncovered before reciting
  const [live, setLive] = useState<{ marks: Mark[]; at: number; heard: string } | null>(null); // while reciting
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState<"" | "checking" | "speaking">("");
  const [error, setError] = useState("");
  const [letters, setLetters] = useState(true);
  const [language, setLanguage] = useState<LanguageCode>("kn-IN");
  const [audio, setAudio] = useState("");
  const [book, setBook] = useState<Book>({});
  const [now, setNow] = useState(0);
  const [own, setOwn] = useState<Text[]>([]);
  const attempt = useRef(0); // late live answers from an earlier attempt are ignored
  const pieces = useRef<string[]>([]);
  const stream = useRef<ReturnType<typeof openLive> | null>(null);
  const [translated, setTranslated] = useState<Record<string, string>>({}); // by verse and language

  useEffect(() => {
    setNow(Date.now());
    try {
      setBook(JSON.parse(localStorage.getItem(STORE) ?? "{}"));
      setOwn(JSON.parse(localStorage.getItem(OWN) ?? "[]"));
    } catch {
      // Progress is a convenience; practice works without it.
    }
  }, []);

  const verse = [...own, ...LIBRARY].find((v) => v.id === verseId) ?? LIBRARY[0];
  const total = wordsOf(verse).length;

  function hear(heard: string) {
    const { marks, at } = compare(verse.lines, heard);
    setLive({ marks, at, heard });
  }

  // Only used when the real-time connection is not available.
  async function onPiece(samples: Float32Array<ArrayBuffer>) {
    if (stream.current?.isReady()) return;
    const mine = attempt.current;
    const at = pieces.current.push("") - 1; // keep the order even if answers arrive out of order
    try {
      const form = new FormData();
      form.append("language", verse.language);
      form.append("audio", toWav(samples), "live.wav");
      const { heard } = await post<{ heard: string }>("/api/listen", form);
      if (mine !== attempt.current) return;
      pieces.current[at] = heard;
      hear(pieces.current.join(" "));
    } catch {
      // Live words are a preview. The check after Stop is the one that counts.
    }
  }

  async function onDone(samples: Float32Array<ArrayBuffer>) {
    attempt.current++; // from here on the full check decides, not the live words
    stream.current?.close();
    if (!samples.length) {
      setError("The microphone gave no sound. Choose another microphone below, or check that it is not muted.");
      return;
    }
    const peeked = shown.size > 0;
    setBusy("checking");
    try {
      const form = new FormData();
      form.append("language", verse.language);
      for (const part of toParts(samples)) form.append("audio", part, "part.wav");
      const answer = await post<{ heard: string; ms: number; parts: number }>("/api/recite", form);
      const r = { ...answer, ...compare(verse.lines, answer.heard) };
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

  const recorder = useRecorder({ onFrame: (frame) => stream.current?.send(frame), onPiece, onDone });

  function reset() {
    attempt.current++;
    pieces.current = [];
    setLive(null);
    setShown(new Set());
    setResult(null);
    setError("");
  }

  function begin() {
    attempt.current++;
    pieces.current = [];
    setLive(null);
    setError("");
    const mine = attempt.current;
    stream.current?.close();
    stream.current = openLive(verse.language, (heard) => {
      if (mine === attempt.current) hear(heard);
    });
    void recorder.start().then((started) => {
      if (!started) stream.current?.close();
    });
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

  const fixed = verse.meaning[language];
  const id = `${verse.id}:${language}`;
  const meaning = fixed ?? translated[id];

  // Languages without a fixed meaning are translated, from the English if we have it.
  useEffect(() => {
    if (meaning !== undefined) return;
    const english = verse.meaning["en-IN"];
    const body = {
      text: english ?? verse.lines.map((l) => l.join(" ")).join("\n"),
      from: english ? "en-IN" : verse.language,
      to: language,
    };
    if (body.from === body.to) return;
    let current = true;
    post<{ text: string }>("/api/translate", body).then(
      ({ text }) => setTranslated((all) => ({ ...all, [id]: text })),
      (e: Error) => current && setError(e.message),
    );
    return () => {
      current = false;
    };
  }, [id, meaning === undefined]); // eslint-disable-line react-hooks/exhaustive-deps

  function saveOwn(texts: Text[]) {
    setOwn(texts);
    try {
      localStorage.setItem(OWN, JSON.stringify(texts));
    } catch {
      setError("This browser could not save your text. It stays until you close the page.");
    }
  }

  const sayWord = (word: number) =>
    play(
      "/api/say",
      { word: wordsOf(verse)[word], language: verse.language },
      (a) => void new Audio(`data:audio/wav;base64,${a}`).play(),
    );

  const locked = recorder.recording || busy !== "";
  const allShown = shown.size === total;
  let index = 0;

  return (
    <main>
      <header>
        <h1>
          <span lang="sa">कण्ठस्थ</span> Kaṇṭhastha
        </h1>
        <p>Recite the verse from memory. The slate shows which words you missed.</p>
      </header>

      <TextPicker
        text={verse}
        own={own}
        book={book}
        now={now}
        locked={locked}
        onChoose={choose}
        onAdd={(texts) => {
          reset();
          saveOwn([...texts, ...own]);
          choose(texts[0].id);
        }}
        onRemove={(gone) => {
          saveOwn(own.filter((t) => t.id !== gone));
          choose(LIBRARY[0].id);
        }}
      />

      <div className="columns">
        <div>
          <section className="slate" aria-label={verse.title}>
            <div className="verse">
              {verse.lines.map((words, l) => (
                <p key={l}>
                  {words.map((word) => {
                    const k = index++;
                    const heardLive =
                      !result && live && live.marks[k] !== "wrong" ? (live.at === k ? "live now" : "live") : undefined;
                    const mark = result?.heardEnough ? result.marks[k] : heardLive;
                    const open = mark || shown.has(k);
                    const native = inScript(word, language);
                    return (
                      <button
                        key={k}
                        className={`word ${open ? (mark ?? "peeked") : "covered"}`}
                        disabled={locked}
                        aria-label={open ? undefined : `Uncover word ${k + 1}`}
                        title={open ? "Hear this word slowly" : undefined}
                        onClick={() => (open ? sayWord(k) : setShown(new Set(shown).add(k)))}
                      >
                        <span lang={verse.language.slice(0, 2)}>{word}</span>
                        {native && <small lang={language}>{native}</small>}
                        {letters && <small>{reading(word, verse.language)}</small>}
                        {result && mark && (mark === "unsure" || mark === "wrong") && (
                          <span className="sr"> ({MARK_LABEL[mark]})</span>
                        )}
                      </button>
                    );
                  })}
                </p>
              ))}
            </div>

            <MicPanel recorder={recorder} busy={busy !== ""} />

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

          <div role="status" className="status">
            {recorder.recording && (
              <p>
                {live?.heard ? (
                  <>
                    Hearing: <span lang={verse.language.slice(0, 2)}>{live.heard}</span>
                  </>
                ) : (
                  "Start singing. Each word lights up as it is heard."
                )}
              </p>
            )}
            {busy === "checking" && <p>Checking the whole recitation.</p>}
            {result && <p className="verdict">{summary(result, shown.size > 0)}</p>}
            {result && (
              <p className="heard">
                Heard: <span lang={verse.language.slice(0, 2)}>{result.heard || "no words"}</span>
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
              {MAIN.map((code) => (
                <button
                  key={code}
                  aria-pressed={code === language}
                  disabled={locked}
                  onClick={() => {
                    setLanguage(code);
                    setAudio("");
                  }}
                >
                  {LANGUAGES[code].name}
                </button>
              ))}
              <select
                aria-label="More languages"
                value={MAIN.includes(language) ? "" : language}
                disabled={locked}
                onChange={(e) => {
                  if (!e.target.value) return;
                  setLanguage(e.target.value as LanguageCode);
                  setAudio("");
                }}
              >
                <option value="">More languages</option>
                {(Object.keys(LANGUAGES) as LanguageCode[])
                  .filter((code) => !MAIN.includes(code))
                  .map((code) => (
                    <option key={code} value={code}>
                      {LANGUAGES[code].name}
                    </option>
                  ))}
              </select>
            </div>
            <p lang={language} dir="auto">
              {meaning ??
                (verse.language === language ? "This is already in " + LANGUAGES[language].name + "." : "Translating.")}
            </p>
            {meaning && !fixed && <p className="hint">Translated by Sarvam Translate. Nobody has checked it yet.</p>}
            {!hasVoice(language) || !meaning ? null : audio ? (
              <audio controls autoPlay src={`data:audio/wav;base64,${audio}`} />
            ) : (
              <button disabled={locked} onClick={() => play("/api/speak", { text: meaning, language }, setAudio)}>
                {busy === "speaking" ? "Preparing" : `Listen in ${LANGUAGES[language].name}`}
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
