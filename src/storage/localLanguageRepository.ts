import type { Language, LanguageChoice } from '../core'
import type { LanguageRepository } from './languageRepository'
import { readLanguage, toStoredLanguage } from './languageSchema'

const STORAGE_KEY = 'task-tracker/guest/language'

type Listener = (choice: LanguageChoice) => void

const listeners = new Set<Listener>()

function readStore(): LanguageChoice {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw === null ? null : readLanguage(JSON.parse(raw))
  } catch (error) {
    console.warn('Ignoring the saved guest language: could not be read.', error)
    return null
  }
}

function writeStore(choice: LanguageChoice): void {
  try {
    const stored = toStoredLanguage(choice)
    if (stored === null) localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
  } catch (error) {
    console.error('Could not save the guest language.', error)
    throw error
  }
}

function emit(choice: LanguageChoice): void {
  for (const listener of listeners) listener(choice)
}

/** Another tab of this browser changed it: this one hears about it too. */
function onStorage(event: StorageEvent): void {
  if (event.key !== STORAGE_KEY || event.storageArea !== localStorage) return
  emit(readStore())
}

/**
 * The guest's language in this browser alone (STORE-37), kept as the guest's
 * feature switches are (./localFeatureRepository).
 */
export function createLocalLanguageRepository(): LanguageRepository {
  return {
    subscribe(onLanguage, onError) {
      listeners.add(onLanguage)
      try {
        onLanguage(readStore())
      } catch (error) {
        onError(error)
      }
      if (listeners.size === 1) window.addEventListener('storage', onStorage)
      return () => {
        listeners.delete(onLanguage)
        if (listeners.size === 0) window.removeEventListener('storage', onStorage)
      }
    },

    async save(choice) {
      writeStore(choice)
      emit(choice)
    },

    async importLanguage(language: Language) {
      if (readStore() !== null) return
      writeStore(language)
      emit(language)
    },
  }
}

export function loadGuestLanguage(): LanguageChoice {
  return readStore()
}

export function clearGuestLanguage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing to clear.
  }
  emit(null)
}
