export const LANGUAGES = { "kn-IN": "Kannada", "mr-IN": "Marathi", "hi-IN": "Hindi", "en-IN": "English" } as const;
export type LanguageCode = keyof typeof LANGUAGES;
export const isLanguage = (code: unknown): code is LanguageCode =>
  typeof code === "string" && Object.hasOwn(LANGUAGES, code);
