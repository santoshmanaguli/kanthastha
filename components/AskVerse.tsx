import { useState } from "react";
import { LANGUAGES, type LanguageCode } from "@/lib/languages";
import { wordsOf, type Text } from "@/lib/library";
import { post } from "./post";
import { VoiceButton } from "./VoiceButton";

type Exchange = { question: string; answer: string; audio?: string };

/** Ask a question about the verse on the slate, by typing or speaking. */
export function AskVerse({
  verse,
  meaning,
  language,
  locked,
}: {
  verse: Text;
  meaning?: string;
  language: LanguageCode;
  locked: boolean;
}) {
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState<Exchange[]>([]);
  const [busy, setBusy] = useState<"" | "thinking" | "speaking">("");
  const [error, setError] = useState("");

  async function listen(at: number, answer: string) {
    setBusy("speaking");
    try {
      const { audio } = await post<{ audio: string }>("/api/speak", { text: answer.slice(0, 1200), language });
      setAsked((all) => all.map((x, i) => (i === at ? { ...x, audio } : x)));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  async function ask(words: string, spoken: boolean) {
    const asking = words.trim().slice(0, 400);
    if (!asking) return;
    setQuestion(asking);
    setError("");
    setBusy("thinking");
    try {
      const { answer } = await post<{ answer: string }>("/api/ask", {
        verse: verse.lines.map((l) => l.join(" ")).join("\n"),
        title: verse.title,
        meaning: verse.meaning["en-IN"] ?? meaning,
        question: asking,
        language,
        before: asked.at(-1),
      });
      setAsked((all) => [...all, { question: asking, answer }]);
      setQuestion("");
      setBusy("");
      if (spoken) await listen(asked.length, answer); // someone who speaks probably wants to listen
    } catch (e) {
      setError((e as Error).message);
      setBusy("");
    }
  }

  const waiting = locked || busy !== "";
  return (
    <section className="ask">
      <h2>Ask about this verse</h2>
      {asked.map((x, i) => (
        <div key={i} className="exchange" lang={language}>
          <p className="question">{x.question}</p>
          <p>{x.answer}</p>
          {x.audio ? (
            <audio controls autoPlay src={`data:audio/wav;base64,${x.audio}`} />
          ) : (
            <button disabled={waiting} onClick={() => listen(i, x.answer)}>
              {busy === "speaking" ? "Preparing" : "Listen"}
            </button>
          )}
        </div>
      ))}
      <form action={() => ask(question, false)}>
        <input
          name="question"
          aria-label={`Your question in ${LANGUAGES[language].name}`}
          maxLength={400}
          value={question}
          disabled={waiting}
          placeholder={`What does ${wordsOf(verse).at(-1)} mean?`}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <div className="controls">
          <VoiceButton
            label={`Speak in ${LANGUAGES[language].name}`}
            language={language}
            disabled={waiting}
            onText={(t) => void ask(t, true)}
            onError={setError}
          />
          <button className="main" disabled={waiting || !question.trim()}>
            {busy === "thinking" ? "Thinking" : "Ask"}
          </button>
        </div>
      </form>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <p className="hint">AI answers, from Sarvam 105B. They can be wrong. Ask a teacher about anything important.</p>
    </section>
  );
}
