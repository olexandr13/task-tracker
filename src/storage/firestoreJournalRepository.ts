import { deleteField, doc, onSnapshot, type Firestore, type WriteBatch } from 'firebase/firestore'
import type { JournalEntry } from '../core'
import { accountCollection } from './firestoreAccount'
import { commitInBatches } from './firestoreBatches'
import type { JournalRepository } from './journalRepository'
import { JOURNAL_SCHEMA_VERSION, readJournalDay, toStoredJournalFields } from './journalSchema'

/**
 * An account's journal in Firestore, one document per day at
 * `users/{accountId}/journalDays/{day}`, a field per line written about that
 * day, readable by that account alone (`firestore.rules`).
 *
 * A day is only ever written field by field — merged, never replaced — so two
 * devices writing about one day keep both, as the activity log does
 * (./firestoreActivityRepository). Every day is kept (JRN-8). Like the tasks it
 * opens offline from the browser's copy, and changes wait for a connection.
 */
export function createFirestoreJournalRepository(firestore: Firestore, accountId: string): JournalRepository {
  const days = accountCollection(firestore, accountId, 'journalDays')

  return {
    subscribe(onEntries, onError) {
      return onSnapshot(
        days,
        (snapshot) => {
          onEntries(
            snapshot.docs.flatMap((saved) => {
              const read = readJournalDay(saved.data())
              if (read === null) console.warn(`Ignoring the saved journal for ${saved.id}: unexpected shape.`)
              return read ?? []
            }),
          )
        },
        onError,
      )
    },

    save({ saved, removed }) {
      // A merge that deletes a field, rather than an update: an update of a day
      // with no document would fail the whole batch it is in.
      const write = (entry: JournalEntry, fields: unknown) => (batch: WriteBatch) =>
        batch.set(doc(days, entry.day), { version: JOURNAL_SCHEMA_VERSION, day: entry.day, entries: { [entry.id]: fields } }, { merge: true })

      return commitInBatches(firestore, [
        ...removed.map((entry) => write(entry, deleteField())),
        ...saved.map((entry) => write(entry, toStoredJournalFields(entry))),
      ])
    },
  }
}
