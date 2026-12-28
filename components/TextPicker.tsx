import { useState } from "react";
import { LIBRARY, type Text } from "@/lib/library";
import { OWN_GROUP } from "@/lib/own";
import { dueLabel, type Progress } from "@/lib/schedule";
import { search } from "@/lib/search";
import { AddText } from "./AddText";
import { VoiceButton } from "./VoiceButton";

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
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const all = [...own, ...LIBRARY];
  const groups = [...new Set(all.map((t) => t.group))];
  const found = search(query, all);

  function choose(id: string) {
    setQuery("");
    setAdding(false);
    onChoose(id);
  }

  const results = (texts: Text[]) => (
    <ul>
      {texts.slice(0, 8).map((t) => (
        <li key={t.id}>
          <button disabled={locked} onClick={() => choose(t.id)}>
            {t.title}
            <small lang={t.language.slice(0, 2)}>{t.lines[0].join(" ")}</small>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="picker">
      <div className="controls">
        <label>
          Search{" "}
          <input
            name="search"
            type="search"
            value={query}
            disabled={locked}
            placeholder="Lakshmi, ಲಕ್ಷ್ಮೀ, लक्ष्मी"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <VoiceButton
          label="Speak"
          disabled={locked}
          onText={(t) => setQuery(t.replace(/[.।?]+$/, ""))}
          onError={setError}
        />
        <label>
          or choose{" "}
          <select value={text.id} disabled={locked} onChange={(e) => choose(e.target.value)}>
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

      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {query.trim() && !adding && (
        <div className="found" role="region" aria-label="Search results">
          {found.exact.length > 0 && results(found.exact)}
          {!found.exact.length && (
            <>
              <p>
                <strong>“{query.trim()}” is not here yet.</strong> If you have it in a book, add it from a photo.
              </p>
              <button className="main" disabled={locked} onClick={() => setAdding(true)}>
                Add it
              </button>
              {found.close.length > 0 && (
                <>
                  <p className="hint">Similar ones that are here:</p>
                  {results(found.close)}
                </>
              )}
            </>
          )}
        </div>
      )}
      {adding && (
        <AddText
          name={query.trim()}
          onAdd={(texts) => {
            setAdding(false);
            setQuery("");
            onAdd(texts);
          }}
        />
      )}
    </div>
  );
}
