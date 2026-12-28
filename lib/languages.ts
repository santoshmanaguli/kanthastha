type Language = {
  name: string;
  checked?: true; // the meaning is fixed text in verses.ts; other languages use Sarvam Translate
  voice?: true; // Bulbul can read it aloud
};

/** English and the 22 scheduled languages of India, except Sanskrit, which is the verse itself. */
export const LANGUAGES = {
  "kn-IN": { name: "Kannada", checked: true, voice: true },
  "mr-IN": { name: "Marathi", checked: true, voice: true },
  "hi-IN": { name: "Hindi", checked: true, voice: true },
  "en-IN": { name: "English", checked: true, voice: true },
  "as-IN": { name: "Assamese" },
  "bn-IN": { name: "Bengali", voice: true },
  "brx-IN": { name: "Bodo" },
  "doi-IN": { name: "Dogri" },
  "gu-IN": { name: "Gujarati", voice: true },
  "ks-IN": { name: "Kashmiri" },
  "kok-IN": { name: "Konkani" },
  "mai-IN": { name: "Maithili" },
  "ml-IN": { name: "Malayalam", voice: true },
  "mni-IN": { name: "Manipuri" },
  "ne-IN": { name: "Nepali" },
  "od-IN": { name: "Odia", voice: true },
  "pa-IN": { name: "Punjabi", voice: true },
  "sat-IN": { name: "Santali" },
  "sd-IN": { name: "Sindhi" },
  "ta-IN": { name: "Tamil", voice: true },
  "te-IN": { name: "Telugu", voice: true },
  "ur-IN": { name: "Urdu" },
} as const satisfies Record<string, Language>;

export type LanguageCode = keyof typeof LANGUAGES;
export type CheckedLanguage = "kn-IN" | "mr-IN" | "hi-IN" | "en-IN";

export const isLanguage = (code: unknown): code is LanguageCode =>
  typeof code === "string" && Object.hasOwn(LANGUAGES, code);
export const isChecked = (code: LanguageCode): code is CheckedLanguage => "checked" in LANGUAGES[code];
export const hasVoice = (code: LanguageCode): boolean => "voice" in LANGUAGES[code];
