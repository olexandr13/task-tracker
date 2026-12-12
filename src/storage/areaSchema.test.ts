import { describe, expect, it } from 'vitest'
import { createArea } from '../core'
import { AREA_SCHEMA_VERSION, readArea, toStoredArea } from './areaSchema'

/* The saved shape of an area of life. STORE ids refer to wiki/storage.md. */

const AT = new Date('2026-12-12T09:00:00.000Z')

describe('readArea (STORE-72)', () => {
  it('reads back what was saved', () => {
    const health = { ...createArea('Health', AT), tags: ['gym', 'sleep'] }

    expect(readArea(toStoredArea(health))).toEqual(health)
    expect(toStoredArea(health).version).toBe(AREA_SCHEMA_VERSION)
  })

  it('leaves unread an area of an unknown version, or with anything in it wrong', () => {
    const health = createArea('Health', AT)

    expect(readArea({ version: AREA_SCHEMA_VERSION + 1, area: health })).toBeNull()
    expect(readArea({ version: AREA_SCHEMA_VERSION, area: { ...health, name: '' } })).toBeNull()
    expect(readArea({ version: AREA_SCHEMA_VERSION, area: { ...health, tags: ['two words'] } })).toBeNull()
    expect(readArea({ version: AREA_SCHEMA_VERSION, area: { ...health, createdAt: 'never' } })).toBeNull()
    expect(readArea('nonsense')).toBeNull()
  })
})
