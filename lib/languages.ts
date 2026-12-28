type Language = {
  name: string;
  voice?: true; // Bulbul can read it aloud
};

/** English and the 22 scheduled languages of India, except Sanskrit, which is the verse itself. */
export const LANGUAGES = {
  "kn-IN": { name: "Kannada", voice: true },
  "mr-IN": { name: "Marathi", voice: true },
  "hi-IN": { name: "Hindi", voice: true },
  "en-IN": { name: "English", voice: true },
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
/** What a stotra or bhajan can be written in. */
export type SourceLanguage = LanguageCode | "sa-IN";

export const isLanguage = (code: unknown): code is LanguageCode =>
  typeof code === "string" && Object.hasOwn(LANGUAGES, code);
export const isSource = (code: unknown): code is SourceLanguage => code === "sa-IN" || isLanguage(code);
export const hasVoice = (code: LanguageCode): boolean => "voice" in LANGUAGES[code];
