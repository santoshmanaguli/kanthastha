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

  const author = authorOf(title);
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
          `You help an ordinary person, often elderly, understand one stotra or bhajan. Answer in simple spoken ${name}, in ${name} script. No headings, lists or symbols, because the answer is read aloud.`,
          "First decide whether the question is about this verse, its words, its author, its deity or devotion. If it is not (for example programming, news or homework), reply with one sentence only: that you can only help with this verse.",
          "Answer only what was asked, in one to three short sentences, then stop. Do not add a summary of the verse, other facts, or a remark about what the app cannot do.",
          "Explain words and meaning from the verse, the author and the meaning below. Quote a word exactly as it is in the verse. If asked about the author and one is given below, name them and say it is by tradition.",
          "If the answer is not below, say only what is widely known and agreed. Only if you are not sure, say so and suggest asking a teacher or priest. Never invent a story, an author, a number, a date or a scripture reference.",
          "Do not recite or complete other verses or mantras. Do not promise that chanting cures illness, brings money or guarantees results. If asked about health, money or legal matters, say kindly that the verse is for devotion and that a doctor or another expert should be asked.",
          `Title: ${title}`,
          author
            ? `Author by tradition: ${author}`
            : "Author: this app has no information. If asked, say only that you do not know the author and that a teacher may know. Do not call it anonymous.",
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
