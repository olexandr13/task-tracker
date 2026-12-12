/**
 * The languages the app is written in (LANG-1): English, and Ukrainian.
 *
 * Which one is used is the account's choice when it has made one, and
 * otherwise the first of the device's preferred languages the app knows
 * (LANG-2). A device that prefers neither gets English, which every word of the
 * app has; a word not yet in Ukrainian is said in English (LANG-4).
 */

export type Language = 'en' | 'uk'

/** Every language, in the order Settings offers them. */
export const LANGUAGES: readonly Language[] = ['en', 'uk']

/** What the app is written in first, and falls back to. */
export const DEFAULT_LANGUAGE: Language = 'en'

/** The account's choice: a language, or none, to follow the device. */
export type LanguageChoice = Language | null

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value)
}

/**
 * The first of `preferred` — a device's languages as the browser lists them,
 * `uk-UA`, `en-GB`, most wanted first — the app is written in, or English.
 */
export function languageFromPreferences(preferred: readonly string[]): Language {
  for (const tag of preferred) {
    const base = tag.toLowerCase().split('-')[0]
    if (isLanguage(base)) return base
  }
  return DEFAULT_LANGUAGE
}

/** The language to draw the app in: the account's choice, or else the device's (LANG-2). */
export function resolveLanguage(choice: LanguageChoice, preferred: readonly string[]): Language {
  return choice ?? languageFromPreferences(preferred)
}
