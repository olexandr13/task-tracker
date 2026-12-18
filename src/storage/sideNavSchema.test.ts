import { describe, expect, it } from 'vitest'
import { readSideNavState, SIDE_NAV_SCHEMA_VERSION, toStoredSideNavState } from './sideNavSchema'

/* Reading the sidebar's saved layout back (STORE-31 in wiki/storage.md). */

describe('readSideNavState', () => {
  it('reads back what was saved', () => {
    const folded = { listsOpen: false, rewardsOpen: false, modesOpen: false, organizeOpen: false, reflectOpen: false, settingsOpen: false }
    const open = { listsOpen: true, rewardsOpen: true, modesOpen: true, organizeOpen: true, reflectOpen: true, settingsOpen: true }

    expect(readSideNavState(toStoredSideNavState(folded))).toEqual(folded)
    expect(readSideNavState(toStoredSideNavState(open))).toEqual(open)
  })

  it('reads a layout saved before there were pages under Rewards as leaving them open (STORE-31)', () => {
    expect(readSideNavState({ version: 1, state: { listsOpen: false } })).toEqual({
      listsOpen: false,
      rewardsOpen: true,
      modesOpen: true,
      organizeOpen: true,
      reflectOpen: true,
      settingsOpen: false,
    })
  })

  it('reads a layout saved before the modes were listed as leaving them open (STORE-31)', () => {
    expect(readSideNavState({ version: 2, state: { listsOpen: false, rewardsOpen: false } })).toEqual({
      listsOpen: false,
      rewardsOpen: false,
      modesOpen: true,
      organizeOpen: true,
      reflectOpen: true,
      settingsOpen: false,
    })
  })

  it('reads a layout saved before Organize as leaving it open (STORE-31, UI-81)', () => {
    expect(
      readSideNavState({ version: 3, state: { listsOpen: false, rewardsOpen: false, modesOpen: false } }),
    ).toEqual({ listsOpen: false, rewardsOpen: false, modesOpen: false, organizeOpen: true, reflectOpen: true, settingsOpen: false })
  })

  it('reads a layout saved before Reflect as leaving it open (STORE-31, UI-83)', () => {
    expect(
      readSideNavState({
        version: 4,
        state: { listsOpen: false, rewardsOpen: false, modesOpen: false, organizeOpen: false },
      }),
    ).toEqual({ listsOpen: false, rewardsOpen: false, modesOpen: false, organizeOpen: false, reflectOpen: true, settingsOpen: false })
  })

  it('reads a layout saved before Settings had pages as leaving them folded (STORE-31, UI-35)', () => {
    const state = { listsOpen: false, rewardsOpen: false, modesOpen: false, organizeOpen: false, reflectOpen: false }

    expect(readSideNavState({ version: 5, state })).toEqual({ ...state, settingsOpen: false })
    expect(readSideNavState({ version: 6, state })).toBeNull()
  })

  it('does not trust a version it does not know', () => {
    expect(readSideNavState({ version: SIDE_NAV_SCHEMA_VERSION + 1, state: { listsOpen: false } })).toBeNull()
  })

  it('does not trust a layout that is not shaped as it should be', () => {
    expect(readSideNavState(null)).toBeNull()
    expect(readSideNavState('closed')).toBeNull()
    expect(readSideNavState({ version: SIDE_NAV_SCHEMA_VERSION })).toBeNull()
    expect(readSideNavState({ version: SIDE_NAV_SCHEMA_VERSION, state: [] })).toBeNull()
    expect(readSideNavState({ version: SIDE_NAV_SCHEMA_VERSION, state: { listsOpen: 'no' } })).toBeNull()
    expect(readSideNavState({ version: SIDE_NAV_SCHEMA_VERSION, state: { listsOpen: true } })).toBeNull()
    expect(
      readSideNavState({ version: SIDE_NAV_SCHEMA_VERSION, state: { listsOpen: true, rewardsOpen: true } }),
    ).toBeNull()
    expect(
      readSideNavState({
        version: SIDE_NAV_SCHEMA_VERSION,
        state: { listsOpen: true, rewardsOpen: true, modesOpen: true },
      }),
    ).toBeNull()
    expect(
      readSideNavState({
        version: SIDE_NAV_SCHEMA_VERSION,
        state: { listsOpen: true, rewardsOpen: true, modesOpen: true, organizeOpen: true },
      }),
    ).toBeNull()
  })
})
