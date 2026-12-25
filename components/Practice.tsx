"use client";

import { useEffect, useRef, useState } from "react";
import type { Comparison, Mark } from "@/lib/compare";
import { LANGUAGES, type LanguageCode } from "@/lib/languages";
import { dueLabel, next, type Progress } from "@/lib/schedule";
import { VERSES, wordsOf } from "@/lib/verses";
import { useRecorder } from "./useRecorder";

type Result = Comparison & { heard: string };
type Explanation = { text: string; audio: string };
type Book = Record<string, Progress>;

const STORE = "kanthastha:progress";
const MARK_LABEL: Record<Mark, string> = { ok: "", unsure: "unclear", wrong: "missed or changed" };

async function post<T>(url: string, init: RequestInit): Promise<T> {
  const res = await fetch(url, { method: "POST", ...init }).catch(() => null);
  if (!res) throw new Error("You seem to be offline. Check your connection and try again.");
  const body = await res.json().catch(() => null);
  if (!res.ok || !body) throw new Error(body?.error ?? "Something went wrong. Try again.");
  return body as T;
}

function summary(r: Result, peeked: boolean): string {
  const missed = r.marks.filter((m) => m === "wrong").length;
  const unsure = r.marks.filter((m) => m === "unsure").length;
  if (!r.heardEnough) return "That did not sound like this verse. Move closer to the microphone and recite it again.";
  if (missed) return `${missed} ${missed === 1 ? "word" : "words"} missed or changed. This verse comes back tomorrow.`;
  if (r.extra) return "Every word is there, but something extra was said. This verse comes back tomorrow.";
  if (peeked) return "Every word is there, with some help. This verse comes back tomorrow.";
  return unsure ? "Every word is there. The dotted ones were not heard clearly." : "Every word is there.";
}

export function Practice() {
  const [verseId, setVerseId] = useState(VERSES[0].id);
  const [shown, setShown] = useState<Set<number>>(new Set()); // words uncovered before reciting
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState<"" | "listening" | "explaining">("");
  const [error, setError] = useState("");
  const [language, setLanguage] = useState<LanguageCode>("kn-IN");
  const [explanation, setExplanation] = useState<Explanation | null>(null);
  const [book, setBook] = useState<Book>({});
  const [now, setNow] = useState(0);
  const current = useRef(verseId);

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

  const recorder = useRecorder(async (audio) => {
    const id = current.current;
    const peeked = shown.size > 0;
    setBusy("listening");
    setError("");
    try {
      const form = new FormData();
      form.append("verseId", id);
      form.append("audio", audio, "recitation");
      const r = await post<Result>("/api/recite", { body: form });
      setResult(r);
      if (!r.heardEnough) return; // a bad recording says nothing about memory
      const clean = !peeked && !r.extra && !r.marks.includes("wrong");
      const at = Date.now();
      const updated = { ...book, [id]: next(book[id], clean, at) };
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
  });

  function reset() {
    setShown(new Set());
    setResult(null);
    setError("");
  }

  function choose(id: string) {
    current.current = id;
    setVerseId(id);
    setExplanation(null);
    reset();
  }

  async function explain() {
    setBusy("explaining");
    setError("");
    try {
      setExplanation(
        await post<Explanation>("/api/explain", {
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ verseId, language }),
        }),
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }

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

      <nav aria-label="Verses">
        {VERSES.map((v) => (
          <button key={v.id} aria-pressed={v.id === verseId} disabled={locked} onClick={() => choose(v.id)}>
            {v.title}
            <small>{now ? dueLabel(book[v.id], now) : "\u00a0"}</small>
          </button>
        ))}
      </nav>

      <section className="slate" aria-label={verse.title}>
        <div lang="sa" className="verse">
          {verse.lines.map((words, l) => (
            <p key={l}>
              {words.map((word) => {
                const k = index++;
                const mark = result?.heardEnough ? result.marks[k] : undefined;
                if (mark || shown.has(k)) {
                  return (
                    <span key={k} className={`word ${mark ?? "peeked"}`}>
                      {word}
                      {mark && mark !== "ok" && <span className="sr"> ({MARK_LABEL[mark]})</span>}
                    </span>
                  );
                }
                return (
                  <button
                    key={k}
                    className="word covered"
                    disabled={locked}
                    aria-label={`Uncover word ${k + 1}`}
                    onClick={() => setShown(new Set(shown).add(k))}
                  >
                    {word}
                  </button>
                );
              })}
            </p>
          ))}
        </div>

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
            <button className="main" disabled={locked} onClick={recorder.start}>
              {busy === "listening" ? "Checking" : "Start reciting"}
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
          {recorder.recording && (
            <span className="time">
              {recorder.seconds} of {recorder.limit} seconds
            </span>
          )}
        </div>
      </section>

      <div role="status" className="status">
        {busy === "listening" && <p>Listening to your recitation.</p>}
        {result && <p className="verdict">{summary(result, shown.size > 0)}</p>}
        {result && (
          <p className="heard">
            Heard: <span lang="sa">{result.heard || "nothing"}</span>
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

      <section className="meaning">
        <h2>Meaning</h2>
        <p>{verse.meaning}</p>
        <div className="controls">
          <label>
            Explain in{" "}
            <select
              value={language}
              disabled={locked}
              onChange={(e) => {
                setLanguage(e.target.value as LanguageCode);
                setExplanation(null);
              }}
            >
              {Object.entries(LANGUAGES).map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <button disabled={locked} onClick={explain}>
            {busy === "explaining" ? "Preparing" : "Explain aloud"}
          </button>
        </div>
        {explanation && (
          <>
            <p lang={language}>{explanation.text}</p>
            <audio key={explanation.audio.length} controls autoPlay src={`data:audio/wav;base64,${explanation.audio}`} />
          </>
        )}
      </section>

      <footer>Checks which words you remembered. It does not judge pronunciation or svara; learn those from a teacher.</footer>
    </main>
  );
}
