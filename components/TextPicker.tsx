import { useState } from "react";
import { LANGUAGES, type SourceLanguage } from "@/lib/languages";
import { LIBRARY, type Text } from "@/lib/library";
import { OWN_GROUP, parseOwn } from "@/lib/own";
import { dueLabel, type Progress } from "@/lib/schedule";

const WRITTEN_IN: SourceLanguage[] = [
  "sa-IN", "hi-IN", "kn-IN", "mr-IN", "te-IN", "ta-IN", "ml-IN", "gu-IN", "bn-IN", "od-IN", "pa-IN",
]; // prettier-ignore

type Props = {
  text: Text;
  own: Text[];
  book: Record<string, Progress>;
  now: number;
  locked: boolean;
  onChoose: (id: string) => void;
  onAdd: (texts: Text[]) => void;
  onRemove: (id: string) => void;
};

export function TextPicker({ text, own, book, now, locked, onChoose, onAdd, onRemove }: Props) {
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const all = [...own, ...LIBRARY];
  const groups = [...new Set(all.map((t) => t.group))];

  function add(form: FormData) {
    const title = String(form.get("title")).trim() || "My stotra";
    const texts = parseOwn(title, form.get("language") as SourceLanguage, String(form.get("text")), `${Date.now()}`);
    if (!texts.length) return setError("Paste the words in an Indian script, such as देवनागरी or ಕನ್ನಡ.");
    setError("");
    setAdding(false);
    onAdd(texts);
  }

  return (
    <div className="picker">
      <div className="controls">
        <label>
          Stotra or bhajan{" "}
          <select value={text.id} disabled={locked} onChange={(e) => onChoose(e.target.value)}>
            {groups.map((group) => (
              <optgroup key={group} label={group}>
                {all
                  .filter((t) => t.group === group)
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                      {now && book[t.id] ? ` (${dueLabel(book[t.id], now).toLowerCase()})` : ""}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
        <button disabled={locked} aria-expanded={adding} onClick={() => setAdding(!adding)}>
          {adding ? "Cancel" : "Add your own"}
        </button>
        {text.group === OWN_GROUP && !adding && (
          <button disabled={locked} onClick={() => onRemove(text.id)}>
            Remove this one
          </button>
        )}
      </div>
      {adding && (
        <form action={add}>
          <label>
            Name
            <input name="title" maxLength={60} placeholder="Hanuman Chalisa" />
          </label>
          <label>
            Written in
            <select name="language" defaultValue="sa-IN">
              {WRITTEN_IN.map((code) => (
                <option key={code} value={code}>
                  {code === "sa-IN" ? "Sanskrit" : LANGUAGES[code].name}
                </option>
              ))}
            </select>
          </label>
          <label className="wide">
            Words
            <textarea name="text" rows={7} maxLength={8000} required />
          </label>
          <p className="hint">
            Leave a blank line between verses. A long text is split into parts. It is saved only in this browser.
          </p>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button className="main">Add</button>
        </form>
      )}
    </div>
  );
}
