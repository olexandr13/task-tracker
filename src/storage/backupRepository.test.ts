import { describe, expect, it } from 'vitest'
import {
  DEFAULT_TODAY_RULES,
  setBlockTag,
  createActivityEntry,
  createArea,
  createCategory,
  createGoal,
  createJournalEntry,
  createList,
  createNote,
  createPointValue,
  createPrize,
  priceInPoints,
  createRedemption,
  createTag,
  createTask,
  deleteTask,
  NO_BONUSES,
  renameTask,
  startWarmUp,
  TRASH_RETENTION_MS,
  type CaseSettings,
} from '../core'
import type { CheckInPreference } from './checkInRepository'
import type { NudgePreference } from './nudgeRepository'
import { countRecords, newRecords, type AccountData, type KnownRecords } from './backupRepository'

/* What an import adds to the account. BAK ids refer to wiki/backup.md. */

const AT = new Date('2026-09-19T09:00:00.000Z')

const WRITE = createTask('Write report', null, AT)
const CALL = createTask('Call mum', null, AT)
const WORK = createList('Work', AT)
const HOME = createList('Home', AT)
const FIT = createGoal('Get fit', AT)
const COFFEE = createRedemption(3, 'Coffee', 12, AT)
const ERRANDS = createTag('errands', AT)
const GARDEN = createTag('garden', AT)
const CHOCOLATE = createPrize('Chocolate', priceInPoints(20), 'prize', AT)
const UAH = createPointValue(2.5)
const WARMING_UP = startWarmUp(AT)
const NUDGING: NudgePreference = { on: true, quietHours: 3, window: null }
const ASKING: CaseSettings = { countUnpaid: false }
const REST = createCategory('Rest', AT)
const HEALTH = createArea('Health', AT)
const READING = createActivityEntry('Reading', 900, { day: '2026-09-18', hour: 14 }, AT)
const CHECKING_IN: CheckInPreference = { on: true, window: { from: '08:00', to: '20:00' } }
// Written the day before AT, so still kept a week later (JRN-8).
const SUNNY = createJournalEntry('good', 'Sun came out', '2026-09-18', AT)
const FILMS = createNote('Films to watch\n- *Heat*', AT)
const XP_BEGUN = { xp: 12, startedOn: '2026-09-15', settledThrough: null, addsOn: null, adds: 0 }

const EMPTY: AccountData = {
  tasks: [],
  lists: [],
  goals: [],
  tags: [],
  prizes: [],
  categories: [],
  areas: [],
  activities: [],
  journal: [],
  notes: [],
  entries: [],
  redemptions: [],
  bonuses: NO_BONUSES,
  pointValue: null,
  cases: null,
  newTaskReward: null,
  warmUp: null,
  nudge: null,
  checkIn: null,
  features: null,
  language: null,
  todayRules: null,
  habitRests: null,
  xpProgress: null,
}

const NOTHING_KNOWN: KnownRecords = {
  taskIds: new Set(),
  listIds: new Set(),
  goalIds: new Set(),
  tagIds: new Set(),
  tagNames: [],
  prizeIds: new Set(),
  categoryIds: new Set(),
  areaIds: new Set(),
  activityIds: new Set(),
  unreadableActivityDays: new Set(),
  journalIds: new Set(),
  unreadableJournalDays: new Set(),
  noteIds: new Set(),
  redemptionIds: new Set(),
  bonuses: NO_BONUSES,
  pointValue: null,
  cases: null,
  newTaskReward: null,
  warmUp: null,
  nudge: null,
  checkIn: null,
  features: null,
  language: null,
  todayRules: null,
  habitRests: null,
  xpProgress: null,
  days: new Map(),
}

describe('what an import adds', () => {
  it('adds everything to an account that has none of it (BAK-5)', () => {
    const incoming: AccountData = {
      tasks: [WRITE, CALL],
      lists: [WORK],
      goals: [FIT],
      tags: [ERRANDS],
      prizes: [CHOCOLATE],
      categories: [REST],
      areas: [HEALTH],
      activities: [READING],
      journal: [SUNNY],
      notes: [FILMS],
      entries: [{ taskId: WRITE.id, day: '2026-09-19', points: 5 }],
      redemptions: [COFFEE],
      bonuses: { today: 10, week: 40, month: null },
      pointValue: UAH,
      cases: ASKING,
      newTaskReward: 3,
      warmUp: WARMING_UP,
      nudge: NUDGING,
      checkIn: CHECKING_IN,
      features: ['quote'],
      language: 'uk',
      todayRules: DEFAULT_TODAY_RULES,
      habitRests: { since: '2026-09-01' },
      xpProgress: XP_BEGUN,
    }

    expect(newRecords(incoming, NOTHING_KNOWN, AT)).toEqual({ fresh: incoming, alreadyHere: 0 })
  })

  it('adds a tag only when no tag of its name is kept, whatever the case (BAK-6)', () => {
    const incoming: AccountData = { ...EMPTY, tags: [ERRANDS, GARDEN, createTag('Garden', AT)] }
    const known: KnownRecords = { ...NOTHING_KNOWN, tagNames: ['Errands'] }

    expect(newRecords(incoming, known, AT)).toEqual({ fresh: { ...EMPTY, tags: [GARDEN] }, alreadyHere: 1 })
  })

  it('leaves a tag whose record the account has, even one it cannot read (BAK-6)', () => {
    const known: KnownRecords = { ...NOTHING_KNOWN, tagIds: new Set([ERRANDS.id]) }

    expect(newRecords({ ...EMPTY, tags: [ERRANDS] }, known, AT)).toEqual({ fresh: EMPTY, alreadyHere: 1 })
  })

  it('never writes over a record the account has, however it differs (BAK-6)', () => {
    const incoming: AccountData = {
      ...EMPTY,
      tasks: [renameTask(WRITE, 'Write the report again'), CALL],
      lists: [WORK, HOME],
      redemptions: [COFFEE],
    }
    const known: KnownRecords = {
      ...NOTHING_KNOWN,
      taskIds: new Set([WRITE.id]),
      listIds: new Set([WORK.id]),
      redemptionIds: new Set([COFFEE.id]),
    }

    expect(newRecords(incoming, known, AT)).toEqual({
      fresh: { ...EMPTY, tasks: [CALL], lists: [HOME] },
      alreadyHere: 3,
    })
  })

  it('adds a completion to a day that is there, unless the day already holds it (BAK-6)', () => {
    const incoming: AccountData = {
      ...EMPTY,
      entries: [
        { taskId: WRITE.id, day: '2026-09-19', points: 9 },
        { taskId: CALL.id, day: '2026-09-19', points: 2 },
        { taskId: CALL.id, day: '2026-09-18', points: 2 },
      ],
    }
    const known: KnownRecords = { ...NOTHING_KNOWN, days: new Map([['2026-09-19', new Set([WRITE.id])]]) }

    expect(newRecords(incoming, known, AT)).toEqual({
      fresh: {
        ...EMPTY,
        entries: [
          { taskId: CALL.id, day: '2026-09-19', points: 2 },
          { taskId: CALL.id, day: '2026-09-18', points: 2 },
        ],
      },
      alreadyHere: 1,
    })
  })

  it('adds nothing to a day the app cannot read (BAK-6)', () => {
    const incoming: AccountData = { ...EMPTY, entries: [{ taskId: CALL.id, day: '2026-09-19', points: 2 }] }
    const known: KnownRecords = { ...NOTHING_KNOWN, days: new Map([['2026-09-19', null]]) }

    expect(newRecords(incoming, known, AT)).toEqual({ fresh: EMPTY, alreadyHere: 1 })
  })

  it('takes a record that is in the file twice once', () => {
    const incoming: AccountData = { ...EMPTY, tasks: [WRITE, WRITE] }

    expect(newRecords(incoming, NOTHING_KNOWN, AT).fresh.tasks).toEqual([WRITE])
  })

  it('brings back a task still in the trash, but not one whose time there has run out (BAK-7)', () => {
    const trashed = deleteTask(WRITE, AT)
    const expired = deleteTask(CALL, new Date(AT.getTime() - TRASH_RETENTION_MS))

    expect(newRecords({ ...EMPTY, tasks: [trashed, expired] }, NOTHING_KNOWN, AT).fresh.tasks).toEqual([trashed])
  })

  it('does the same the second time: importing a file twice adds nothing more (BAK-6)', () => {
    const incoming: AccountData = { ...EMPTY, tasks: [WRITE], lists: [WORK], goals: [FIT] }
    const known: KnownRecords = {
      ...NOTHING_KNOWN,
      taskIds: new Set([WRITE.id]),
      listIds: new Set([WORK.id]),
      goalIds: new Set([FIT.id]),
    }

    expect(newRecords(incoming, known, AT)).toEqual({ fresh: EMPTY, alreadyHere: 3 })
  })
})

describe('what an import does with the bonuses and the point value', () => {
  it('takes the file\u2019s bonus where the account has none (BAK-14)', () => {
    const incoming: AccountData = { ...EMPTY, bonuses: { today: 10, week: 40, month: null } }

    expect(newRecords(incoming, NOTHING_KNOWN, AT)).toEqual({ fresh: incoming, alreadyHere: 0 })
  })

  it('leaves the account\u2019s own bonus as it is, and counts it as no record (BAK-14)', () => {
    const incoming: AccountData = { ...EMPTY, bonuses: { today: 10, week: 40, month: null } }
    const known: KnownRecords = { ...NOTHING_KNOWN, bonuses: { today: 3, week: null, month: null } }

    expect(newRecords(incoming, known, AT)).toEqual({
      fresh: { ...EMPTY, bonuses: { today: null, week: 40, month: null } },
      alreadyHere: 0,
    })
  })

  it('takes the point value only where the account says nothing (BAK-14)', () => {
    const incoming: AccountData = { ...EMPTY, pointValue: UAH }

    expect(newRecords(incoming, NOTHING_KNOWN, AT)).toEqual({ fresh: incoming, alreadyHere: 0 })
    expect(newRecords(incoming, { ...NOTHING_KNOWN, pointValue: createPointValue(1) }, AT)).toEqual({
      fresh: EMPTY,
      alreadyHere: 0,
    })
  })

  it('takes the reward for new tasks only where the account has none (BAK-14)', () => {
    const incoming: AccountData = { ...EMPTY, newTaskReward: 3 }

    expect(newRecords(incoming, NOTHING_KNOWN, AT)).toEqual({ fresh: incoming, alreadyHere: 0 })
    expect(newRecords(incoming, { ...NOTHING_KNOWN, newTaskReward: 1 }, AT)).toEqual({ fresh: EMPTY, alreadyHere: 0 })
  })

  it('takes the file\u2019s warm-up only where the account has none (BAK-15)', () => {
    const incoming: AccountData = { ...EMPTY, warmUp: WARMING_UP }

    expect(newRecords(incoming, NOTHING_KNOWN, AT)).toEqual({ fresh: incoming, alreadyHere: 0 })
    // A warm-up of the account's own is left as it is: a file cannot start a month over.
    expect(newRecords(incoming, { ...NOTHING_KNOWN, warmUp: { startedOn: '2026-09-01', pausedOn: null, pausedDays: 0 } }, AT)).toEqual({
      fresh: EMPTY,
      alreadyHere: 0,
    })
  })

  it('adds a prize the account does not have, and leaves one it does (BAK-5, BAK-6)', () => {
    const incoming: AccountData = { ...EMPTY, prizes: [CHOCOLATE] }

    expect(newRecords(incoming, NOTHING_KNOWN, AT)).toEqual({ fresh: incoming, alreadyHere: 0 })
    expect(newRecords(incoming, { ...NOTHING_KNOWN, prizeIds: new Set([CHOCOLATE.id]) }, AT)).toEqual({
      fresh: EMPTY,
      alreadyHere: 1,
    })
  })

  it('adds a Balance category the account does not have, and leaves one it does (BAK-5, BAK-6)', () => {
    const incoming: AccountData = { ...EMPTY, categories: [REST, REST] }

    expect(newRecords(incoming, NOTHING_KNOWN, AT)).toEqual({ fresh: { ...EMPTY, categories: [REST] }, alreadyHere: 0 })
    expect(newRecords(incoming, { ...NOTHING_KNOWN, categoryIds: new Set([REST.id]) }, AT)).toEqual({
      fresh: EMPTY,
      alreadyHere: 2,
    })
  })

  it('adds an activity record the account does not have, and leaves one it does (BAK-18)', () => {
    const incoming: AccountData = { ...EMPTY, activities: [READING, READING] }

    expect(newRecords(incoming, NOTHING_KNOWN, AT)).toEqual({ fresh: { ...EMPTY, activities: [READING] }, alreadyHere: 0 })
    expect(newRecords(incoming, { ...NOTHING_KNOWN, activityIds: new Set([READING.id]) }, AT)).toEqual({
      fresh: EMPTY,
      alreadyHere: 2,
    })
  })

  it('adds nothing to a day of the log the account cannot read (BAK-18)', () => {
    const known: KnownRecords = { ...NOTHING_KNOWN, unreadableActivityDays: new Set(['2026-09-18']) }

    expect(newRecords({ ...EMPTY, activities: [READING] }, known, AT)).toEqual({ fresh: EMPTY, alreadyHere: 1 })
  })

  it('takes the file\u2019s check-in only where the account has none (BAK-19)', () => {
    const incoming: AccountData = { ...EMPTY, checkIn: CHECKING_IN }

    expect(newRecords(incoming, NOTHING_KNOWN, AT)).toEqual({ fresh: incoming, alreadyHere: 0 })
    expect(newRecords(incoming, { ...NOTHING_KNOWN, checkIn: { on: false, window: CHECKING_IN.window } }, AT)).toEqual({
      fresh: EMPTY,
      alreadyHere: 0,
    })
  })

  it('takes the file\u2019s feature switches only where the account has none (BAK-20)', () => {
    const incoming: AccountData = { ...EMPTY, features: ['rewards'] }

    expect(newRecords(incoming, NOTHING_KNOWN, AT)).toEqual({ fresh: incoming, alreadyHere: 0 })
    expect(newRecords(incoming, { ...NOTHING_KNOWN, features: ['quote'] }, AT)).toEqual({ fresh: EMPTY, alreadyHere: 0 })
  })

  it('takes the file\u2019s language only where the account has none (BAK-28)', () => {
    const incoming: AccountData = { ...EMPTY, language: 'uk' }

    expect(newRecords(incoming, NOTHING_KNOWN, AT)).toEqual({ fresh: incoming, alreadyHere: 0 })
    expect(newRecords(incoming, { ...NOTHING_KNOWN, language: 'en' }, AT)).toEqual({ fresh: EMPTY, alreadyHere: 0 })
  })

  it('takes the file\u2019s rules for Today only where the account has none (BAK-29)', () => {
    const incoming: AccountData = { ...EMPTY, todayRules: DEFAULT_TODAY_RULES }
    const own = setBlockTag(DEFAULT_TODAY_RULES, 'must', 'health', true)

    expect(newRecords(incoming, NOTHING_KNOWN, AT)).toEqual({ fresh: incoming, alreadyHere: 0 })
    expect(newRecords(incoming, { ...NOTHING_KNOWN, todayRules: own }, AT)).toEqual({ fresh: EMPTY, alreadyHere: 0 })
  })

  it('takes the file\u2019s limit on rests only where the account has none (BAK-23)', () => {
    const incoming: AccountData = { ...EMPTY, habitRests: { since: '2026-09-01' } }

    expect(newRecords(incoming, NOTHING_KNOWN, AT)).toEqual({ fresh: incoming, alreadyHere: 0 })
    expect(newRecords(incoming, { ...NOTHING_KNOWN, habitRests: { since: '2026-09-15' } }, AT)).toEqual({
      fresh: EMPTY,
      alreadyHere: 0,
    })
  })
})

describe('importing the journal (BAK-21)', () => {
  it('adds the lines the account does not hold, and none on a day it cannot read', () => {
    const THANKS = createJournalEntry('gratitude', 'A friend called', '2026-09-17', AT)
    const incoming: AccountData = { ...EMPTY, journal: [SUNNY, THANKS] }
    const known: KnownRecords = { ...NOTHING_KNOWN, journalIds: new Set([SUNNY.id]) }

    expect(newRecords(incoming, known, AT)).toEqual({ fresh: { ...EMPTY, journal: [THANKS] }, alreadyHere: 1 })
    expect(newRecords(incoming, { ...NOTHING_KNOWN, unreadableJournalDays: new Set(['2026-09-17']) }, AT)).toEqual({
      fresh: { ...EMPTY, journal: [SUNNY] },
      alreadyHere: 1,
    })
  })

  it('leaves out a line about a day the journal no longer keeps (JRN-8)', () => {
    const later = new Date('2026-09-28T09:00:00.000Z')

    expect(newRecords({ ...EMPTY, journal: [SUNNY] }, NOTHING_KNOWN, later)).toEqual({ fresh: EMPTY, alreadyHere: 0 })
  })
})

describe('importing the notes (BAK-22)', () => {
  it('adds the notes the account does not hold, and leaves the ones it does as they are', () => {
    const DENTIST = createNote('**Dentist** in May', AT)
    const incoming: AccountData = { ...EMPTY, notes: [FILMS, DENTIST] }
    const known: KnownRecords = { ...NOTHING_KNOWN, noteIds: new Set([FILMS.id]) }

    expect(newRecords(incoming, known, AT)).toEqual({ fresh: { ...EMPTY, notes: [DENTIST] }, alreadyHere: 1 })
  })
})

describe('importing XP (BAK-24)', () => {
  it('takes where XP stands only where the account has not begun its own', () => {
    const incoming: AccountData = { ...EMPTY, xpProgress: XP_BEGUN }
    const known: KnownRecords = { ...NOTHING_KNOWN, xpProgress: { ...XP_BEGUN, xp: 3 } }

    expect(newRecords(incoming, known, AT)).toEqual({ fresh: EMPTY, alreadyHere: 0 })
    expect(newRecords(incoming, NOTHING_KNOWN, AT).fresh.xpProgress).toEqual(XP_BEGUN)
  })
})

describe('counting records', () => {
  it('counts each kind, a completion being one entry of the ledger', () => {
    const data: AccountData = {
      tasks: [WRITE, CALL],
      lists: [WORK],
      goals: [FIT],
      tags: [ERRANDS],
      prizes: [CHOCOLATE],
      categories: [REST],
      areas: [HEALTH],
      activities: [READING],
      journal: [SUNNY],
      notes: [FILMS],
      entries: [
        { taskId: WRITE.id, day: '2026-09-19', points: 5 },
        { taskId: WRITE.id, day: '2026-09-18', points: 5 },
      ],
      redemptions: [],
      bonuses: { today: 10, week: null, month: null },
      pointValue: UAH,
      cases: ASKING,
      newTaskReward: 3,
      warmUp: WARMING_UP,
      nudge: NUDGING,
      checkIn: CHECKING_IN,
      features: ['quote'],
      language: 'uk',
      todayRules: DEFAULT_TODAY_RULES,
      habitRests: { since: '2026-09-01' },
      xpProgress: XP_BEGUN,
    }

    // The bonuses, the point value and the warm-up are settings rather than records, and are counted as none.
    expect(countRecords(data)).toEqual({
      tasks: 2,
      lists: 1,
      goals: 1,
      tags: 1,
      prizes: 1,
      categories: 1,
      areas: 1,
      activities: 1,
      journal: 1,
      notes: 1,
      completions: 2,
      redemptions: 0,
    })
  })
})
