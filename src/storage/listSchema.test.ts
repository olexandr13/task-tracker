import { describe, expect, it } from 'vitest'
import { createList } from '../core'
import { LIST_SCHEMA_VERSION, readList, toStoredList } from './listSchema'

const NOW = new Date('2026-09-15T10:00:00.000Z')

describe('reading a saved list', () => {
  const work = { ...createList('Work', NOW), order: 1024 }

  it('reads back what it wrote', () => {
    expect(readList(toStoredList(work))).toEqual(work)
  })

  it('keeps who it is shared with out of the list’s own record: that is kept apart', () => {
    const shared = { ...work, sharedWith: ['anna@example.com'], sharedBy: { id: 'them', email: 'them@example.com', name: null } }

    expect(toStoredList(shared)).toEqual({
      version: LIST_SCHEMA_VERSION,
      list: { id: work.id, name: 'Work', createdAt: work.createdAt, order: 1024, parentId: null },
    })
    expect(readList(toStoredList(shared))).toEqual(work)
  })

  it('keeps the list it sits inside (LST-39)', () => {
    const inside = { ...work, parentId: 'the-work-folder' }

    expect(readList(toStoredList(inside))).toEqual(inside)
  })

  it('reads a version 1 list, from before lists nested, as one at the top', () => {
    const { id, name, createdAt, order } = work

    expect(readList({ version: 1, list: { id, name, createdAt, order } })).toEqual({ ...work, parentId: null })
  })

  it('refuses a list that names itself or nothing readable as the list it sits inside', () => {
    for (const parentId of [work.id, '', 42, undefined]) {
      expect(readList({ version: LIST_SCHEMA_VERSION, list: { ...toStoredList(work).list, parentId } })).toBe(null)
    }
  })

  it('refuses a version it does not know: a shape it cannot be sure of is left unread', () => {
    expect(readList({ version: LIST_SCHEMA_VERSION + 1, list: work })).toBe(null)
    expect(readList({ list: work })).toBe(null)
  })

  it('refuses anything that is not a saved list at all', () => {
    expect(readList(null)).toBe(null)
    expect(readList('Work')).toBe(null)
    expect(readList([toStoredList(work)])).toBe(null)
    expect(readList({ version: LIST_SCHEMA_VERSION })).toBe(null)
  })

  it('refuses a list whose fields are not what they should be', () => {
    const broken: unknown[] = [
      { ...work, id: '' },
      { ...work, name: '   ' },
      { ...work, name: 42 },
      { ...work, createdAt: 'the other day' },
      { ...work, order: 'first' },
      { ...work, order: Number.NaN },
    ]

    for (const list of broken) {
      expect(readList({ version: LIST_SCHEMA_VERSION, list })).toBe(null)
    }
  })
})
