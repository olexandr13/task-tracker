import type { TodayRules } from '../core'
import type { TodayRulesRepository } from './todayRulesRepository'
import { readTodayRules, toStoredTodayRules } from './todayRulesSchema'

const STORAGE_KEY = 'task-tracker/guest/today-rules'

type Listener = (rules: TodayRules | null) => void

const listeners = new Set<Listener>()

function readStore(): TodayRules | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw === null ? null : readTodayRules(JSON.parse(raw))
  } catch (error) {
    console.warn("Ignoring the saved guest rules for Today's blocks: could not be read.", error)
    return null
  }
}

function writeStore(rules: TodayRules): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toStoredTodayRules(rules)))
  } catch (error) {
    console.error("Could not save the guest rules for Today's blocks.", error)
    throw error
  }
}

function emit(rules: TodayRules | null): void {
  for (const listener of listeners) listener(rules)
}

/** Another tab of this browser changed them: this one hears about it too. */
function onStorage(event: StorageEvent): void {
  if (event.key !== STORAGE_KEY || event.storageArea !== localStorage) return
  emit(readStore())
}

/**
 * The guest's rules for Today's blocks in this browser alone (STORE-37), kept as the guest's
 * feature switches are (./localFeatureRepository).
 */
export function createLocalTodayRulesRepository(): TodayRulesRepository {
  return {
    subscribe(onRules, onError) {
      listeners.add(onRules)
      try {
        onRules(readStore())
      } catch (error) {
        onError(error)
      }
      if (listeners.size === 1) window.addEventListener('storage', onStorage)
      return () => {
        listeners.delete(onRules)
        if (listeners.size === 0) window.removeEventListener('storage', onStorage)
      }
    },

    async save(rules) {
      writeStore(rules)
      emit(rules)
    },

    async importRules(rules) {
      if (readStore() !== null) return
      writeStore(rules)
      emit(rules)
    },
  }
}

export function loadGuestTodayRules(): TodayRules | null {
  return readStore()
}

export function clearGuestTodayRules(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing to clear.
  }
  emit(null)
}
