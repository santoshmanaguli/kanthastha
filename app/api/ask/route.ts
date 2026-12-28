import { authorOf } from "@/lib/authors";
import { hasVoice, isLanguage, LANGUAGES } from "@/lib/languages";
import { askLimit, visitorOf } from "@/lib/limit";
import { fail, failFrom } from "@/lib/respond";
import { chat, type Message } from "@/lib/sarvam";

export const maxDuration = 60;

const text = (value: unknown, longest: number): value is string =>
  typeof value === "string" && value.trim().length > 0 && value.length <= longest;

/** Answers a question about one verse. The page labels every answer as AI. */
export async function POST(req: Request) {
  const { verse, title, meaning, question, language, before } = (await req.json().catch(() => null)) ?? {};
  if (!text(question, 400)) return fail(400, "Ask a question of up to 400 letters.");
  if (!text(verse, 1200) || !text(title, 80)) return fail(400, "Unknown verse.");
  // The chat model speaks the same languages as the voice.
  if (!isLanguage(language) || !hasVoice(language)) return fail(400, "Questions are not available in this language.");
  if (!askLimit(visitorOf(req), Date.now()))
    return fail(429, "That is enough questions for now. Come back in an hour.");

  const name = LANGUAGES[language].name;
  const last: Message[] =
    text(before?.question, 400) && text(before?.answer, 2000)
      ? [
          { role: "user", content: before.question },
          { role: "assistant", content: before.answer },
        ]
      : [];
  try {
    const answer = await chat([
      {
        role: "system",
        content: [
          `You help an ordinary person, often elderly, understand one stotra or bhajan. Answer in simple spoken ${name}, in ${name} script, in at most four short sentences. No headings, lists or symbols, because the answer is read aloud.`,
          "Explain words and meaning from the verse, the author and the meaning below. Quote a word exactly as it is in the verse.",
          "If the answer is not in them, say only what is widely known and agreed, and say that it is from tradition. If you are not sure, say so plainly and suggest asking a teacher or priest. Never invent a story, an author, a number, a date or a scripture reference.",
          "Do not recite or complete other verses or mantras. Do not promise that chanting cures illness, brings money or guarantees results. For health, money or legal questions, say that this app cannot help with that.",
          "If the question has nothing to do with this verse or devotion, say in one sentence that you can only help with this verse.",
          `Title: ${title}`,
          `Author by tradition: ${authorOf(title) ?? "not known to this app, so do not name one"}`,
          `Verse:\n${verse}`,
          text(meaning, 1500)
            ? `Meaning:\n${meaning}`
            : "No checked meaning is available. Say so if your answer depends on it.",
        ].join("\n\n"),
      },
      ...last,
      { role: "user", content: question },
    ]);
    return Response.json({ answer });
  } catch (e) {
    return failFrom(e, "Sarvam could not answer that. Ask it in another way.");
  }
}
