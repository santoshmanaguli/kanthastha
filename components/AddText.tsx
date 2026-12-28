import { useEffect, useRef, useState } from "react";
import { LANGUAGES, type SourceLanguage } from "@/lib/languages";
import type { Text } from "@/lib/library";
import { parseOwn } from "@/lib/own";
import { readPhoto } from "./photo";

const LANGUAGES_SUNG: SourceLanguage[] = [
  "sa-IN", "hi-IN", "kn-IN", "mr-IN", "te-IN", "ta-IN", "ml-IN", "gu-IN", "bn-IN", "od-IN", "pa-IN",
]; // prettier-ignore

/** Add a text that is not in the library, from a photo of a book or by pasting it. */
export function AddText({ name, onAdd }: { name: string; onAdd: (texts: Text[]) => void }) {
  const [title, setTitle] = useState(name);
  const [language, setLanguage] = useState<SourceLanguage>("sa-IN");
  const [words, setWords] = useState("");
  const [photo, setPhoto] = useState(""); // shown beside the words, to compare
  const [reading, setReading] = useState(false);
  const [fromPhoto, setFromPhoto] = useState(false);
  const [error, setError] = useState("");
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => () => URL.revokeObjectURL(photo), [photo]);

  async function read(chosen: File) {
    setError("");
    setReading(true);
    setPhoto(URL.createObjectURL(chosen));
    try {
      const text = await readPhoto(chosen);
      setWords((before) => (before.trim() ? `${before.trimEnd()}\n${text}` : text)); // a second page is added below
      setFromPhoto(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setReading(false);
    }
  }

  function add() {
    const texts = parseOwn(title.trim() || "My stotra", language, words, `${Date.now()}`);
    if (!texts.length) return setError("Add the words in an Indian script, such as देवनागरी or ಕನ್ನಡ.");
    onAdd(texts);
  }

  return (
    <form action={add}>
      <div className="wide">
        <input
          ref={file}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const chosen = e.target.files?.[0];
            e.target.value = "";
            if (chosen) void read(chosen);
          }}
        />
        <button type="button" className="main" disabled={reading} onClick={() => file.current?.click()}>
          {reading ? "Reading the photo" : words ? "Add another page" : "Photo of your book"}
        </button>
        <p className="hint" role="status">
          {reading
            ? "Sarvam is reading the page. This can take up to a minute."
            : "Take a flat, sharp photo of one page. Or type or paste the words below."}
        </p>
      </div>
      {photo && <img className="wide" src={photo} alt="Your photo of the page" />}
      <label className="wide">
        Words
        <textarea rows={9} maxLength={8000} required value={words} onChange={(e) => setWords(e.target.value)} />
      </label>
      {fromPhoto && (
        <p className="check">
          Compare every line with your book and correct it here. The photo can be read wrongly, and you will learn
          exactly what is written here.
        </p>
      )}
      <label>
        Name
        <input name="title" maxLength={60} value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label>
        Language
        <select value={language} onChange={(e) => setLanguage(e.target.value as SourceLanguage)}>
          {LANGUAGES_SUNG.map((code) => (
            <option key={code} value={code}>
              {code === "sa-IN" ? "Sanskrit" : LANGUAGES[code as keyof typeof LANGUAGES].name}
            </option>
          ))}
        </select>
      </label>
      <p className="hint">
        A Sanskrit stotra printed in Kannada letters is still Sanskrit. Leave a blank line between verses. It is saved
        only in this browser.
      </p>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button className="main" disabled={reading}>
        Add
      </button>
    </form>
  );
}
