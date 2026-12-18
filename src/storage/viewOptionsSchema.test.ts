import { describe, expect, it } from 'vitest'
import { readViewOptions, toStoredViewOptions, VIEW_OPTIONS_SCHEMA_VERSION } from './viewOptionsSchema'

/* Reading saved view options back (STORE-30 in wiki/storage.md). */

describe('readViewOptions', () => {
  it('reads back what was saved', () => {
    expect(readViewOptions(toStoredViewOptions({ showDetails: true, foldedBlocks: [] }))).toEqual({
      showDetails: true,
      foldedBlocks: [],
    })
    expect(readViewOptions(toStoredViewOptions({ showDetails: false, foldedBlocks: ['nice', 'spare'] }))).toEqual({
      showDetails: false,
      foldedBlocks: ['nice', 'spare'],
    })
  })

  it('folds the blocks of options saved before Today had any as they start (LIST-29)', () => {
    expect(readViewOptions({ version: 1, options: { showDetails: true } })).toEqual({
      showDetails: true,
      foldedBlocks: ['spare'],
    })
  })

  it('does not trust a version it does not know', () => {
    expect(readViewOptions({ version: VIEW_OPTIONS_SCHEMA_VERSION + 1, options: { showDetails: true } })).toBeNull()
  })

  it('does not trust options that are not shaped as they should be', () => {
    expect(readViewOptions(null)).toBeNull()
    expect(readViewOptions('details')).toBeNull()
    expect(readViewOptions({ version: VIEW_OPTIONS_SCHEMA_VERSION })).toBeNull()
    expect(readViewOptions({ version: VIEW_OPTIONS_SCHEMA_VERSION, options: [] })).toBeNull()
    expect(readViewOptions({ version: VIEW_OPTIONS_SCHEMA_VERSION, options: { showDetails: 'yes' } })).toBeNull()
    expect(readViewOptions({ version: VIEW_OPTIONS_SCHEMA_VERSION, options: { showDetails: true } })).toBeNull()
  })
})
