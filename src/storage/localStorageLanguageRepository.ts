import type { LanguageChoice } from '../core'
import { createLocalStorageSetting, type LocalStorageSetting } from './localStorageSetting'
import { readLanguage, toStoredLanguage } from './languageSchema'

/**
 * This device's copy of the language the account picked (LANG-3, STORE-73),
 * in this browser's `localStorage`. The page is drawn in it from the first
 * frame, before the account has said; when the account says otherwise the copy
 * is put right and the page drawn again.
 */
export const localStorageLanguageRepository: LocalStorageSetting<LanguageChoice> = createLocalStorageSetting<LanguageChoice>({
  key: 'task-tracker/language',
  read: readLanguage,
  write: toStoredLanguage,
  fallback: null,
})
