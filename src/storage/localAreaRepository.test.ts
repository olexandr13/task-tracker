// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { createArea, type Area } from '../core'
import { clearGuestAreas, createLocalAreaRepository, loadGuestAreas } from './localAreaRepository'

/* The guest's areas of life on this device. STORE ids refer to wiki/storage.md. */

afterEach(() => {
  clearGuestAreas()
  localStorage.clear()
})

const AT = new Date('2026-12-12T09:00:00.000Z')

describe('createLocalAreaRepository (STORE-37, STORE-72)', () => {
  it('keeps areas across a fresh repository, and removes one deleted', async () => {
    const health = { ...createArea('Health', AT), id: 'health' }
    const career = { ...createArea('Career', AT), id: 'career' }
    await createLocalAreaRepository().save({ saved: [health, career], removed: [] })
    await createLocalAreaRepository().save({ saved: [], removed: ['health'] })

    const seen: Area[][] = []
    createLocalAreaRepository().subscribe((areas) => {
      seen.push(areas)
    }, () => {})

    expect(seen.at(-1)).toEqual([career])
    expect(loadGuestAreas()).toEqual([career])
  })
})
