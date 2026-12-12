import { isLanguage, type Language, type LanguageChoice } from '../core'
import { isRecord } from './plainData'

/**
 * The saved shape of the language picked on Settings (LANG-3). Its own
 * version, apart from everything else's; bump it whenever the shape below
 * changes and migrate on load (STORE-5).
 */
export const LANGUAGE_SCHEMA_VERSION = 1

/** The one document the language is ever kept as, under this name. */
export const LANGUAGE_RECORD = 'language'

export interface StoredLanguage {
  version: number
  /** The name it is filed under, so it reads like the other settings (`firestore.rules`). */
  name: typeof LANGUAGE_RECORD
  language: Language
}

/** What to save, or null for none picked — no record at all is that. */
export function toStoredLanguage(choice: LanguageChoice): StoredLanguage | null {
  return choice === null ? null : { version: LANGUAGE_SCHEMA_VERSION, name: LANGUAGE_RECORD, language: choice }
}

/**
 * The saved language, or null when it cannot be trusted — an unknown version,
 * or a language this app is not written in. Unreadable reads as none picked
 * (STORE-7): the device's language is followed, as before one was.
 */
export function readLanguage(data: unknown): Language | null {
  if (!isRecord(data) || data.version !== LANGUAGE_SCHEMA_VERSION) return null
  return isLanguage(data.language) ? data.language : null
}
