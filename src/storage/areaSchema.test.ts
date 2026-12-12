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

  it('reads a version 1 area in the order it was made, by the moment it was made (AREA-14)', () => {
    const { order: _order, color: _color, ...older } = createArea('Health', AT)
    const { order: _later, color: _none, ...newer } = createArea('Career', new Date('2026-12-13T09:00:00.000Z'))

    const first = readArea({ version: 1, area: older })
    const second = readArea({ version: 1, area: newer })

    expect(first).toEqual({ ...older, order: AT.getTime(), color: null })
    expect(second !== null && first !== null && second.order > first.order).toBe(true)
  })

  it('reads a version 2 area as taking its colour automatically, and keeps one chosen (AREA-15)', () => {
    const { color: _color, ...older } = createArea('Health', AT)
    const pink = { ...createArea('Career', AT), color: 'pink' as const }

    expect(readArea({ version: 2, area: older })).toEqual({ ...older, color: null })
    expect(readArea(toStoredArea(pink))).toEqual(pink)
  })

  it('leaves unread an area of an unknown version, or with anything in it wrong', () => {
    const health = createArea('Health', AT)

    expect(readArea({ version: AREA_SCHEMA_VERSION + 1, area: health })).toBeNull()
    expect(readArea({ version: AREA_SCHEMA_VERSION, area: { ...health, name: '' } })).toBeNull()
    expect(readArea({ version: AREA_SCHEMA_VERSION, area: { ...health, tags: ['two words'] } })).toBeNull()
    expect(readArea({ version: AREA_SCHEMA_VERSION, area: { ...health, createdAt: 'never' } })).toBeNull()
    expect(readArea({ version: AREA_SCHEMA_VERSION, area: { ...health, order: 'first' } })).toBeNull()
    expect(readArea({ version: AREA_SCHEMA_VERSION, area: { ...health, order: Number.NaN } })).toBeNull()
    expect(readArea({ version: AREA_SCHEMA_VERSION, area: { ...health, color: '#ff0000' } })).toBeNull()
    expect(readArea('nonsense')).toBeNull()
  })
})
