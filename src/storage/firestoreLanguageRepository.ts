import { deleteDoc, doc, getDocFromServer, onSnapshot, setDoc, type Firestore } from 'firebase/firestore'
import { accountCollection } from './firestoreAccount'
import type { LanguageRepository } from './languageRepository'
import { LANGUAGE_RECORD, readLanguage, toStoredLanguage } from './languageSchema'

/**
 * An account's language in Firestore, readable by that account alone
 * (`firestore.rules`): one document at `users/{accountId}/preferences/language`,
 * and no document at all is none picked (LANG-3), as the feature switches are
 * kept.
 */
export function createFirestoreLanguageRepository(firestore: Firestore, accountId: string): LanguageRepository {
  const only = doc(accountCollection(firestore, accountId, 'preferences'), LANGUAGE_RECORD)

  return {
    subscribe(onLanguage, onError) {
      return onSnapshot(
        only,
        (saved) => {
          const read = saved.exists() ? readLanguage(saved.data()) : null
          if (saved.exists() && read === null) console.warn('Ignoring the saved language: unexpected shape.')
          onLanguage(read)
        },
        onError,
      )
    },

    save(choice) {
      const stored = toStoredLanguage(choice)
      return stored === null ? deleteDoc(only) : setDoc(only, stored)
    },

    async importLanguage(language) {
      const existing = await getDocFromServer(only)
      if (existing.exists()) return
      await setDoc(only, toStoredLanguage(language))
    },
  }
}
