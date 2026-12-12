import type { Language, LanguageChoice } from '../core'

/**
 * Where the language picked on Settings is kept (LANG-3).
 *
 * Kept in the account rather than on the device, as the feature switches are
 * (STORE-56): someone who reads the app in Ukrainian at the laptop wants it in
 * Ukrainian at the phone. A copy is kept on the device as well
 * (./deviceStorage), so the page is drawn in it before the account has said.
 *
 * Every call site talks to this interface rather than to the service behind it,
 * as with the tasks (./taskRepository).
 */
export interface LanguageRepository {
  /**
   * Calls back with the language picked once that is known, and again whenever
   * it changes — here, in another tab or on another device. Null is none
   * picked: the device's language is followed. Returns the way to stop.
   */
  subscribe(onLanguage: (choice: LanguageChoice) => void, onError: (error: unknown) => void): () => void
  /** Keeps the choice as it now stands; none keeps no record. */
  save(choice: LanguageChoice): Promise<void>
  /** Takes on a language from elsewhere — the guest's, a backup file's — only where there is none already. */
  importLanguage(language: Language): Promise<void>
}
