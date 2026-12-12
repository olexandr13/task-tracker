import type { Area } from '../core'
import type { AreaRepository } from './areaRepository'
import { readArea, toStoredArea } from './areaSchema'
import { createLocalCollection } from './localCollection'

const STORAGE_KEY = 'task-tracker/guest/areas'

const collection = createLocalCollection<Area>({
  key: STORAGE_KEY,
  read: readArea,
  write: toStoredArea,
  idOf: (area) => area.id,
})

/** The guest's areas of life in this browser — never leaves the device. */
export function createLocalAreaRepository(): AreaRepository {
  return {
    subscribe(onAreas, onError) {
      return collection.subscribe(onAreas, onError)
    },

    async save({ saved, removed }) {
      collection.apply(saved, removed)
    },
  }
}

export function loadGuestAreas(): Area[] {
  return collection.load()
}

export function clearGuestAreas(): void {
  collection.clear()
}
