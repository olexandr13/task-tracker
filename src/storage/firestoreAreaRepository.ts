import type { Firestore } from 'firebase/firestore'
import type { Area } from '../core'
import type { AreaRepository } from './areaRepository'
import { readArea, toStoredArea } from './areaSchema'
import { accountCollection } from './firestoreAccount'
import { saveRecords, subscribeToRecords, type RecordKind } from './firestoreRecords'

const AREA: RecordKind<Area> = { noun: 'area', read: readArea, write: toStoredArea }

/**
 * An account's areas of life in Firestore: one document per area, filed under
 * the account at `users/{accountId}/areas/{areaId}`, and readable by that
 * account alone (`firestore.rules`). Like the Balance categories they open
 * offline from the browser's copy, and when two devices change the same area
 * the later write wins.
 */
export function createFirestoreAreaRepository(firestore: Firestore, accountId: string): AreaRepository {
  const areas = accountCollection(firestore, accountId, 'areas')

  return {
    subscribe: (onAreas, onError) => subscribeToRecords(areas, AREA, onAreas, onError),
    save: (changes) => saveRecords(firestore, areas, AREA, changes),
  }
}
