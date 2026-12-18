import { doc, getDocFromServer, onSnapshot, setDoc, type Firestore } from 'firebase/firestore'
import { accountCollection } from './firestoreAccount'
import type { TodayRulesRepository } from './todayRulesRepository'
import { readTodayRules, TODAY_RULES_RECORD, toStoredTodayRules } from './todayRulesSchema'

/**
 * An account's rules for Today's blocks in Firestore, readable by that account
 * alone (`firestore.rules`): one document at `users/{accountId}/preferences/today`,
 * beside the language, and no document at all is none set yet (STORE-74).
 */
export function createFirestoreTodayRulesRepository(firestore: Firestore, accountId: string): TodayRulesRepository {
  const only = doc(accountCollection(firestore, accountId, 'preferences'), TODAY_RULES_RECORD)

  return {
    subscribe(onRules, onError) {
      return onSnapshot(
        only,
        (saved) => {
          const read = saved.exists() ? readTodayRules(saved.data()) : null
          if (saved.exists() && read === null) console.warn("Ignoring the saved rules for Today's blocks: unexpected shape.")
          onRules(read)
        },
        onError,
      )
    },

    save(rules) {
      return setDoc(only, toStoredTodayRules(rules))
    },

    async importRules(rules) {
      const existing = await getDocFromServer(only)
      if (existing.exists()) return
      await setDoc(only, toStoredTodayRules(rules))
    },
  }
}
