import { isLanguage, LANGUAGES } from "@/lib/languages";
import { explainLimit, visitorOf } from "@/lib/limit";
import { fail, failFrom } from "@/lib/respond";
import { chat, speak } from "@/lib/sarvam";
import { findVerse } from "@/lib/verses";

export const maxDuration = 60;

// The answer depends only on verse and language, so pay for each pair once per server.
const cache = new Map<string, { text: string; audio: string }>();

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const verse = findVerse(body?.verseId);
  const language = body?.language;
  if (!verse) return fail(400, "Unknown verse.");
  if (!isLanguage(language)) return fail(400, "Unknown language.");

  const id = `${verse.id}:${language}`;
  const cached = cache.get(id);
  if (cached) return Response.json(cached);

  if (!explainLimit(visitorOf(req), Date.now())) return fail(429, "That is enough explanations for now. Come back in an hour.");

  try {
    const text = await chat(
      `You explain Sanskrit verses to a learner in simple spoken ${LANGUAGES[language]}. ` +
        "Use only the meaning you are given. Do not add stories, commentary, or claims about other texts. " +
        `Reply in ${LANGUAGES[language]} only, in at most four short sentences, with no headings, lists or Sanskrit quotations.`,
      `Meaning of the verse: ${verse.meaning}`,
    );
    const answer = { text, audio: await speak(text, language) };
    cache.set(id, answer);
    return Response.json(answer);
  } catch (e) {
    return failFrom(e);
  }
}
