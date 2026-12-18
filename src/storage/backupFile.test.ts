import { describe, expect, it } from 'vitest'
import {
  bindTag,
  completeTask,
  createActivityEntry,
  createArea,
  createCategory,
  createGoal,
  createList,
  createNote,
  createPointValue,
  createPrize,
  priceInPoints,
  createRedemption,
  createTag,
  createJournalEntry,
  createTask,
  DEFAULT_TODAY_RULES,
  deleteTask,
  NO_BONUSES,
  setBlockTag,
  startWarmUp,
  type PeriodBonuses,
  type RewardEntry,
  type CaseSettings,
} from '../core'
import { backupFileName, BACKUP_FORMAT, BACKUP_VERSION, readBackupFile, writeBackupFile } from './backupFile'
import { ACTIVITY_SCHEMA_VERSION } from './activitySchema'
import { AREA_SCHEMA_VERSION } from './areaSchema'
import type { AccountData } from './backupRepository'
import { CATEGORY_SCHEMA_VERSION } from './categorySchema'
import type { CheckInPreference } from './checkInRepository'
import { CHECK_IN_SCHEMA_VERSION } from './checkInSchema'
import { FEATURES_SCHEMA_VERSION } from './featureSchema'
import { GOAL_SCHEMA_VERSION } from './goalSchema'
import { HABIT_SETTINGS_SCHEMA_VERSION } from './habitSettingsSchema'
import { JOURNAL_SCHEMA_VERSION } from './journalSchema'
import { LANGUAGE_SCHEMA_VERSION } from './languageSchema'
import { TODAY_RULES_SCHEMA_VERSION } from './todayRulesSchema'
import { LIST_SCHEMA_VERSION } from './listSchema'
import { NOTE_SCHEMA_VERSION } from './noteSchema'
import type { NudgePreference } from './nudgeRepository'
import { NUDGE_SCHEMA_VERSION } from './nudgeSchema'
import { PRIZE_SCHEMA_VERSION } from './prizeSchema'
import { REWARD_SCHEMA_VERSION } from './rewardSchema'
import { TAG_SCHEMA_VERSION } from './tagSchema'
import { SCHEMA_VERSION } from './taskSchema'
import { XP_SCHEMA_VERSION } from './xpSchema'

/* The backup file: what it holds, and reading one back. BAK ids refer to wiki/backup.md. */

const AT = new Date('2026-09-19T09:00:00.000Z')

const DONE = completeTask(createTask('Write report', null, AT), AT)
const TRASHED = deleteTask(createTask('Old idea', null, AT), AT)
const WORK = createList('Work', AT)
const FIT = createGoal('Get fit', AT)
const ERRANDS = createTag('errands', AT)
const ENTRIES: RewardEntry[] = [
  { taskId: DONE.id, day: '2026-09-18', points: 5 },
  { taskId: 'other-task', day: '2026-09-18', points: 2 },
  { taskId: DONE.id, day: '2026-09-19', points: 5 },
]
const TREAT = createRedemption(3, 'Coffee', 12, AT)
const CHOCOLATE = createPrize('Chocolate', priceInPoints(20), 'prize', AT)
const BONUSES: PeriodBonuses = { today: 10, week: 40, month: null }
const UAH = createPointValue(2.5)
const WARMING_UP = startWarmUp(AT)
const NUDGING: NudgePreference = { on: true, quietHours: 3, window: { from: '09:00', to: '22:00' } }
const ASKING: CaseSettings = { countUnpaid: false }
const REST = bindTag(createCategory('Rest', AT), 'walk')
const HEALTH = bindTag(createArea('Health', AT), 'gym')
const READING = createActivityEntry('Reading', 900, { day: '2026-09-18', hour: 14 }, AT)
const WORKING = createActivityEntry('Work', 2700, { day: '2026-09-18', hour: 14 }, AT)
const CHECKING_IN: CheckInPreference = { on: true, window: { from: '08:00', to: '20:00' } }
const SUNNY = createJournalEntry('good', 'Sun came out', '2026-09-18', AT)
const THANKS = createJournalEntry('gratitude', 'A friend called', '2026-09-18', AT)
const FILMS = createNote('Films to watch\n- *Heat*', AT)

const TODAY_RULES = setBlockTag(DEFAULT_TODAY_RULES, 'must', 'health', true)

const DATA: AccountData = {
  tasks: [DONE, TRASHED],
  lists: [WORK],
  goals: [FIT],
  tags: [ERRANDS],
  prizes: [CHOCOLATE],
  categories: [REST],
  areas: [HEALTH],
  activities: [READING, WORKING],
  journal: [SUNNY, THANKS],
  notes: [FILMS],
  entries: ENTRIES,
  redemptions: [TREAT],
  bonuses: BONUSES,
  pointValue: UAH,
  cases: ASKING,
  newTaskReward: 3,
  warmUp: WARMING_UP,
  nudge: NUDGING,
  checkIn: CHECKING_IN,
  features: ['rewards', 'quote'],
  language: 'uk',
  todayRules: TODAY_RULES,
  habitRests: { since: '2026-09-01' },
  xpProgress: { xp: 42, startedOn: '2026-09-15', settledThrough: '2026-09-18', addsOn: '2026-09-19', adds: 2 },
}

/** What a file from before the language reads as (BAK-28), and so before Today's blocks (BAK-29). */
const BEFORE_LANGUAGE = { language: null, todayRules: null }

/** What a file from before the areas of life reads as (BAK-27), and so before the language too. */
const BEFORE_AREAS = { areas: [], ...BEFORE_LANGUAGE }

/** What a file from before goals reads as (BAK-25), and so before the areas too. */
const BEFORE_GOALS = { goals: [], ...BEFORE_AREAS }

/** What a file from before XP reads as (BAK-24), and so before goals too. */
const BEFORE_XP = { xpProgress: null, ...BEFORE_GOALS }

/** What a file from before the habits' settings reads as (BAK-23), and so before XP too. */
const BEFORE_HABIT_SETTINGS = { habitRests: null, ...BEFORE_XP }

/** What a file from before the notes reads as (BAK-22), and so before the habits' settings too. */
const BEFORE_NOTES = { notes: [], ...BEFORE_HABIT_SETTINGS }

/** What a file from before the journal reads as (BAK-21), and so before the notes too. */
const BEFORE_JOURNAL = { journal: [], ...BEFORE_NOTES }

/** What a file from before the feature switches reads as (BAK-20), and so before the journal too. */
const BEFORE_FEATURES = { features: null, ...BEFORE_JOURNAL }

/** What a file from before the activity log and the check-in reads as (BAK-18, BAK-19), and so before the switches too. */
const BEFORE_ACTIVITIES = { activities: [], checkIn: null, ...BEFORE_FEATURES }

function fileWith(changes: Record<string, unknown>): string {
  return JSON.stringify({ ...(JSON.parse(writeBackupFile(DATA, AT)) as object), ...changes })
}

describe('writing a backup', () => {
  it('holds every kind of record the account keeps, the trash too (BAK-2)', () => {
    const read = readBackupFile(writeBackupFile(DATA, AT))

    expect(read).toEqual({ data: DATA, unreadable: 0 })
  })

  it('says what it is and when it was made, and keeps each record under its saved version (BAK-3)', () => {
    const file = JSON.parse(writeBackupFile(DATA, AT)) as Record<string, unknown>

    expect(file).toMatchObject({
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: AT.toISOString(),
      tasks: [{ version: SCHEMA_VERSION, task: DONE }, { version: SCHEMA_VERSION, task: TRASHED }],
      // Whom it is shared with is between accounts, not this one's to back up (BAK-26).
      lists: [{ version: LIST_SCHEMA_VERSION, list: { id: WORK.id, name: 'Work', createdAt: WORK.createdAt, order: WORK.order } }],
      goals: [{ version: GOAL_SCHEMA_VERSION, goal: FIT }],
      tags: [{ version: TAG_SCHEMA_VERSION, tag: ERRANDS }],
      prizes: [{ version: PRIZE_SCHEMA_VERSION, prize: CHOCOLATE }],
      categories: [{ version: CATEGORY_SCHEMA_VERSION, category: REST }],
      areas: [{ version: AREA_SCHEMA_VERSION, area: HEALTH }],
      redemptions: [{ version: REWARD_SCHEMA_VERSION, redemption: TREAT }],
      rewardGoals: [
        { version: REWARD_SCHEMA_VERSION, goal: { period: 'today', points: 10 } },
        { version: REWARD_SCHEMA_VERSION, goal: { period: 'week', points: 40 } },
      ],
      rewardSettings: [
        { version: REWARD_SCHEMA_VERSION, name: 'pointValue', value: UAH },
        { version: REWARD_SCHEMA_VERSION, name: 'chest', settings: ASKING },
        { version: REWARD_SCHEMA_VERSION, name: 'newTaskReward', points: 3 },
      ],
      nudge: [{ version: NUDGE_SCHEMA_VERSION, name: 'nudge', nudge: NUDGING }],
      checkIn: [{ version: CHECK_IN_SCHEMA_VERSION, name: 'checkIn', checkIn: CHECKING_IN }],
      features: [{ version: FEATURES_SCHEMA_VERSION, name: 'features', off: ['rewards', 'quote'] }],
      preferences: [
        { version: LANGUAGE_SCHEMA_VERSION, name: 'language', language: 'uk' },
        { version: TODAY_RULES_SCHEMA_VERSION, name: 'today', rules: TODAY_RULES },
      ],
      notes: [{ version: NOTE_SCHEMA_VERSION, note: FILMS }],
      habitSettings: [{ version: HABIT_SETTINGS_SCHEMA_VERSION, name: 'rests', since: '2026-09-01' }],
      xpProgress: [
        { version: XP_SCHEMA_VERSION, name: 'progress', xp: 42, startedOn: '2026-09-15', settledThrough: '2026-09-18', addsOn: '2026-09-19', adds: 2 },
      ],
    })
  })

  it('keeps no record of the limit on rests while it is off (BAK-23)', () => {
    const file = JSON.parse(writeBackupFile({ ...DATA, habitRests: null }, AT)) as { habitSettings: unknown }

    expect(file.habitSettings).toEqual([])
  })

  it('keeps no record of the language while none is picked, nor of Today’s rules while none are set (BAK-28, BAK-29)', () => {
    const file = JSON.parse(writeBackupFile({ ...DATA, language: null, todayRules: null }, AT)) as { preferences: unknown }

    expect(file.preferences).toEqual([])
  })

  it('keeps no record of the switches while every feature is on (BAK-20)', () => {
    const file = JSON.parse(writeBackupFile({ ...DATA, features: [] }, AT)) as { features: unknown }

    expect(file.features).toEqual([])
  })

  it('keeps the activity log a day at a time, as the account does (BAK-18)', () => {
    const file = JSON.parse(writeBackupFile(DATA, AT)) as { activityDays: unknown }

    expect(file.activityDays).toEqual([
      {
        version: ACTIVITY_SCHEMA_VERSION,
        day: '2026-09-18',
        entries: {
          [READING.id]: { activity: 'Reading', seconds: 900, hour: 14, startSecond: null, session: null, loggedAt: AT.toISOString() },
          [WORKING.id]: { activity: 'Work', seconds: 2700, hour: 14, startSecond: null, session: null, loggedAt: AT.toISOString() },
        },
      },
    ])
  })

  it('keeps the journal a day at a time, as the account does (BAK-21)', () => {
    const file = JSON.parse(writeBackupFile(DATA, AT)) as { journalDays: unknown }

    expect(file.journalDays).toEqual([
      {
        version: JOURNAL_SCHEMA_VERSION,
        day: '2026-09-18',
        entries: {
          [SUNNY.id]: { section: 'good', text: 'Sun came out', writtenAt: AT.toISOString() },
          [THANKS.id]: { section: 'gratitude', text: 'A friend called', writtenAt: AT.toISOString() },
        },
      },
    ])
  })

  it('holds no check-in record for one at its defaults (BAK-19)', () => {
    const file = JSON.parse(writeBackupFile({ ...DATA, checkIn: { on: false, window: { from: '09:00', to: '22:00' } } }, AT)) as {
      checkIn: unknown
    }

    expect(file.checkIn).toEqual([])
  })

  it('keeps the points a day at a time, as the account does (BAK-3)', () => {
    const file = JSON.parse(writeBackupFile(DATA, AT)) as { rewardDays: unknown }

    expect(file.rewardDays).toEqual([
      { version: REWARD_SCHEMA_VERSION, day: '2026-09-18', entries: { [DONE.id]: { points: 5 }, 'other-task': { points: 2 } } },
      { version: REWARD_SCHEMA_VERSION, day: '2026-09-19', entries: { [DONE.id]: { points: 5 } } },
    ])
  })

  it('is named for the day it was made (BAK-1)', () => {
    expect(backupFileName(new Date(2026, 8, 19, 23, 30))).toBe('task-tracker-backup-2026-09-19.json')
  })
})

describe('reading a backup', () => {
  it('turns away a file that is not JSON (BAK-9)', () => {
    expect(readBackupFile('not json at all')).toBe('not-a-backup')
  })

  it('turns away JSON that is not a backup (BAK-9)', () => {
    expect(readBackupFile('{"tasks": []}')).toBe('not-a-backup')
    expect(readBackupFile('[]')).toBe('not-a-backup')
    expect(readBackupFile('null')).toBe('not-a-backup')
  })

  it('turns away a backup missing a kind of record (BAK-9)', () => {
    expect(readBackupFile(fileWith({ lists: undefined }))).toBe('not-a-backup')
    expect(readBackupFile(fileWith({ tags: undefined }))).toBe('not-a-backup')
    expect(readBackupFile(fileWith({ prizes: undefined }))).toBe('not-a-backup')
    expect(readBackupFile(fileWith({ categories: undefined }))).toBe('not-a-backup')
    expect(readBackupFile(fileWith({ activityDays: undefined }))).toBe('not-a-backup')
    expect(readBackupFile(fileWith({ checkIn: undefined }))).toBe('not-a-backup')
    expect(readBackupFile(fileWith({ features: undefined }))).toBe('not-a-backup')
    expect(readBackupFile(fileWith({ journalDays: undefined }))).toBe('not-a-backup')
    expect(readBackupFile(fileWith({ notes: undefined }))).toBe('not-a-backup')
  })

  it('reads a file from before tags were backed up as keeping none (BAK-12)', () => {
    const read = readBackupFile(
      fileWith({
        version: 1,
        tags: undefined,
        prizes: undefined,
        rewardGoals: undefined,
        rewardSettings: undefined,
        warmUp: undefined,
        nudge: undefined,
        categories: undefined,
        activityDays: undefined,
        checkIn: undefined,
      }),
    )

    expect(read).toEqual({
      data: {
        ...DATA,
        ...BEFORE_ACTIVITIES,
        tags: [],
        prizes: [],
        categories: [],
        bonuses: NO_BONUSES,
        pointValue: null,
        cases: null,
        newTaskReward: null,
        warmUp: null,
        nudge: null,
      },
      unreadable: 0,
    })
  })

  it('reads a file from before there was a bonus as setting none (BAK-13)', () => {
    const read = readBackupFile(
      fileWith({
        version: 2,
        prizes: undefined,
        rewardGoals: undefined,
        rewardSettings: undefined,
        warmUp: undefined,
        nudge: undefined,
        categories: undefined,
        activityDays: undefined,
        checkIn: undefined,
      }),
    )

    expect(read).toEqual({
      data: { ...DATA, ...BEFORE_ACTIVITIES, prizes: [], categories: [], bonuses: NO_BONUSES, pointValue: null, cases: null, newTaskReward: null, warmUp: null, nudge: null },
      unreadable: 0,
    })
  })

  it('reads a file from before the wishlist as holding no prizes and no point value (BAK-14)', () => {
    const read = readBackupFile(
      fileWith({
        version: 3,
        prizes: undefined,
        rewardSettings: undefined,
        warmUp: undefined,
        nudge: undefined,
        categories: undefined,
        activityDays: undefined,
        checkIn: undefined,
      }),
    )

    expect(read).toEqual({
      data: { ...DATA, ...BEFORE_ACTIVITIES, prizes: [], categories: [], pointValue: null, cases: null, newTaskReward: null, warmUp: null, nudge: null },
      unreadable: 0,
    })
  })

  it('reads a file from before there was a warm-up as having none under way (BAK-15)', () => {
    const read = readBackupFile(
      fileWith({ version: 4, warmUp: undefined, nudge: undefined, categories: undefined, activityDays: undefined, checkIn: undefined }),
    )

    expect(read).toEqual({
      data: { ...DATA, ...BEFORE_ACTIVITIES, categories: [], warmUp: null, nudge: null },
      unreadable: 0,
    })
  })

  it('reads a warm-up saved before it could be paused as not paused (BAK-15)', () => {
    const read = readBackupFile(
      fileWith({
        warmUp: [{ version: 1, name: 'warmUp', warmUp: { startedOn: '2026-09-01' } }],
      }),
    )

    expect(read).toEqual({
      data: { ...DATA, warmUp: { startedOn: '2026-09-01', pausedOn: null, pausedDays: 0 } },
      unreadable: 0,
    })
  })

  it('reads a file from before the nudge synced as asking for none (BAK-16)', () => {
    // Version 5 kept the nudge on the device, so no file made then holds one.
    const read = readBackupFile(
      fileWith({ version: 5, nudge: undefined, categories: undefined, activityDays: undefined, checkIn: undefined }),
    )

    expect(read).toEqual({ data: { ...DATA, ...BEFORE_ACTIVITIES, categories: [], nudge: null }, unreadable: 0 })
  })

  it('reads a file from before there were Balance categories as holding none (BAK-17)', () => {
    const read = readBackupFile(fileWith({ version: 6, categories: undefined, activityDays: undefined, checkIn: undefined }))

    expect(read).toEqual({ data: { ...DATA, ...BEFORE_ACTIVITIES, categories: [] }, unreadable: 0 })
  })

  it('reads a file from before the activity log as holding none and asking for no check-in (BAK-18, BAK-19)', () => {
    const read = readBackupFile(fileWith({ version: 7, activityDays: undefined, checkIn: undefined }))

    expect(read).toEqual({ data: { ...DATA, ...BEFORE_ACTIVITIES }, unreadable: 0 })
  })

  it('reads a file from before the feature switches as switching nothing off (BAK-20)', () => {
    const read = readBackupFile(fileWith({ version: 8, features: undefined, journalDays: undefined }))

    expect(read).toEqual({ data: { ...DATA, ...BEFORE_FEATURES }, unreadable: 0 })
  })

  it('reads a file from before the journal as holding no lines (BAK-21)', () => {
    const read = readBackupFile(fileWith({ version: 9, journalDays: undefined, notes: undefined }))

    expect(read).toEqual({ data: { ...DATA, ...BEFORE_JOURNAL }, unreadable: 0 })
  })

  it('reads a file from before the notes as holding none (BAK-22)', () => {
    const read = readBackupFile(fileWith({ version: 10, notes: undefined, habitSettings: undefined }))

    expect(read).toEqual({ data: { ...DATA, ...BEFORE_NOTES }, unreadable: 0 })
  })

  it('reads a file from before the habits\u2019 settings as leaving rests unlimited (BAK-23)', () => {
    const read = readBackupFile(fileWith({ version: 11, habitSettings: undefined, xpProgress: undefined }))

    expect(read).toEqual({ data: { ...DATA, ...BEFORE_HABIT_SETTINGS }, unreadable: 0 })
  })

  it('reads a file from before XP as holding none, and XP not begun (BAK-24)', () => {
    const read = readBackupFile(fileWith({ version: 12, xpProgress: undefined, goals: undefined }))

    expect(read).toEqual({ data: { ...DATA, ...BEFORE_XP }, unreadable: 0 })
  })

  it('reads a file from before goals as holding none (BAK-25)', () => {
    const read = readBackupFile(fileWith({ version: 13, goals: undefined }))

    expect(read).toEqual({ data: { ...DATA, ...BEFORE_GOALS }, unreadable: 0 })
  })

  it('reads a file from before the areas of life as holding none (BAK-27)', () => {
    const read = readBackupFile(fileWith({ version: 14, areas: undefined }))

    expect(read).toEqual({ data: { ...DATA, ...BEFORE_AREAS }, unreadable: 0 })
  })

  it('reads a file from before the language as picking none (BAK-28)', () => {
    const read = readBackupFile(fileWith({ version: 15, preferences: undefined }))

    expect(read).toEqual({ data: { ...DATA, ...BEFORE_LANGUAGE }, unreadable: 0 })
  })

  it('reads the language and Today’s rules apart, whichever of them a file holds (BAK-29)', () => {
    const language = { version: LANGUAGE_SCHEMA_VERSION, name: 'language', language: 'uk' }
    const read = readBackupFile(fileWith({ preferences: [language] }))

    expect(read).toEqual({ data: { ...DATA, todayRules: null }, unreadable: 0 })
  })

  it('says so when a backup was made by a newer version of the app (BAK-9)', () => {
    expect(readBackupFile(fileWith({ version: BACKUP_VERSION + 1 }))).toBe('newer-version')
  })

  it('upgrades a task saved in an older shape, as the account would (BAK-8)', () => {
    const { skippedDays: _, ...older } = DONE
    const read = readBackupFile(fileWith({ tasks: [{ version: 12, task: older }] }))

    expect(read).toEqual({ data: { ...DATA, tasks: [{ ...older, skippedDays: [] }] }, unreadable: 0 })
  })

  it('leaves out and counts the records it cannot read, keeping the rest (BAK-8)', () => {
    const read = readBackupFile(
      fileWith({
        tasks: [{ version: SCHEMA_VERSION, task: DONE }, { version: 99, task: TRASHED }, { version: SCHEMA_VERSION, task: {} }],
        lists: [{ version: LIST_SCHEMA_VERSION, list: { ...WORK, name: '' } }],
        goals: [{ version: GOAL_SCHEMA_VERSION, goal: { ...FIT, name: 'x'.repeat(61) } }],
        tags: [{ version: TAG_SCHEMA_VERSION, tag: { ...ERRANDS, name: 'two words' } }],
        rewardDays: [{ version: REWARD_SCHEMA_VERSION, day: 'someday', entries: {} }],
        redemptions: ['coffee', { version: REWARD_SCHEMA_VERSION, redemption: TREAT }],
        categories: [{ version: CATEGORY_SCHEMA_VERSION, category: { ...REST, tags: ['two words'] } }],
        areas: [{ version: AREA_SCHEMA_VERSION, area: { ...HEALTH, name: '' } }],
        activityDays: [{ version: ACTIVITY_SCHEMA_VERSION, day: '2026-09-18', entries: { x: { activity: '', seconds: 60, hour: 9 } } }],
        checkIn: [{ version: CHECK_IN_SCHEMA_VERSION, name: 'checkIn', checkIn: { on: true, window: { from: '09:30', to: '22:00' } } }],
        features: [{ version: FEATURES_SCHEMA_VERSION + 1, name: 'features', off: ['quote'] }],
        preferences: [{ version: LANGUAGE_SCHEMA_VERSION, name: 'language', language: 'ru' }],
        journalDays: [{ version: JOURNAL_SCHEMA_VERSION, day: '2026-09-18', entries: { x: { section: 'regrets', text: 'No', writtenAt: AT.toISOString() } } }],
        notes: [{ version: NOTE_SCHEMA_VERSION, note: { ...FILMS, text: '- ' } }],
        habitSettings: [{ version: HABIT_SETTINGS_SCHEMA_VERSION + 1, name: 'rests', since: '2026-09-01' }],
        xpProgress: [{ version: XP_SCHEMA_VERSION, name: 'progress', xp: 1, startedOn: 'someday' }],
      }),
    )

    expect(read).toEqual({
      data: {
        tasks: [DONE],
        lists: [],
        goals: [],
        tags: [],
        prizes: [CHOCOLATE],
        categories: [],
        areas: [],
        activities: [],
        journal: [],
        notes: [],
        entries: [],
        redemptions: [TREAT],
        bonuses: BONUSES,
        pointValue: UAH,
        cases: ASKING,
        newTaskReward: 3,
        warmUp: WARMING_UP,
        nudge: NUDGING,
        checkIn: null,
        features: null,
        language: null,
        todayRules: null,
        habitRests: null,
        xpProgress: null,
      },
      unreadable: 17,
    })
  })
})
