import { describe, expect, it } from 'vitest'
import { createList, moveToList, nestList } from './list'
import { sortForDisplay, appendTask } from './order'
import { setPriority } from './priority'
import { addTag } from './tag'
import { completeTask, createTask, setDueDate, setDueTime, type Task } from './task'
import {
  DEFAULT_TODAY_RULES,
  isMustCleared,
  removeRulesTag,
  renameRulesTag,
  rulesInPlay,
  setBlockList,
  setBlockTag,
  summarizeBlocks,
  todayBlockOf,
  type TodayRules,
} from './todayBlocks'

/* Today's blocks. LIST ids refer to wiki/views.md. */

const NOW = new Date(2026, 8, 16, 12, 0)

const due = (title: string, day = '2026-09-16'): Task => setDueDate(createTask(title, null, NOW), day)
const blockOf = (task: Task, rules: TodayRules = DEFAULT_TODAY_RULES, lists: Parameters<typeof todayBlockOf>[1]['lists'] = []) =>
  todayBlockOf(task, { rules, lists }, NOW)

const overdue = due('taxes', '2026-09-14')
const high = setPriority(due('call'), 'high')
const timed = setDueTime(due('dentist'), '15:00')
const low = setPriority(due('tidy'), 'low')

describe('todayBlockOf', () => {
  it('puts the overdue, the high priority and the timed in what must be done (LIST-28)', () => {
    expect([overdue, high, timed].map((task) => blockOf(task))).toEqual(['must', 'must', 'must'])
  })

  it('puts the low priority in what is left for spare energy, and the rest between (LIST-28)', () => {
    expect(blockOf(low)).toBe('spare')
    expect(blockOf(due('write'))).toBe('nice')
  })

  it('keeps a task both blocks would take in what must be done (LIST-28)', () => {
    expect(blockOf(setPriority(overdue, 'low'))).toBe('must')
  })

  it('keeps a done task in the block it was finished in (PROG-18)', () => {
    expect([overdue, high, timed, low].map((task) => blockOf(completeTask(task, NOW)))).toEqual(['must', 'must', 'must', 'spare'])
    // Finished on its day, it was never late, however long ago that is.
    expect(blockOf(completeTask(overdue, new Date(2026, 8, 14, 10, 0)))).toBe('nice')
  })

  it('leaves each kind out once its rule is off (LIST-30)', () => {
    const none: TodayRules = {
      must: { ...DEFAULT_TODAY_RULES.must, overdue: false, highPriority: false, timed: false },
      spare: { ...DEFAULT_TODAY_RULES.spare, lowPriority: false },
    }

    expect([overdue, high, timed, low].map((task) => blockOf(task, none))).toEqual(['nice', 'nice', 'nice', 'nice'])
  })

  it('goes by a list, the lists inside it, and a tag however it is spelled (LIST-30)', () => {
    const work = createList('Work', NOW)
    const client = createList('Client', NOW)
    const lists = nestList([work, client], client.id, work.id)
    const rules = setBlockTag(setBlockList(DEFAULT_TODAY_RULES, 'must', work.id, true), 'spare', 'Someday', true)

    expect(blockOf(moveToList(due('report'), work.id), rules, lists)).toBe('must')
    expect(blockOf(moveToList(due('invoice'), client.id), rules, lists)).toBe('must')
    expect(blockOf(addTag(due('read'), 'someday'), rules, lists)).toBe('spare')
  })
})

describe('isMustCleared', () => {
  const cleared = (...tasks: Task[]) => isMustCleared(tasks, { rules: DEFAULT_TODAY_RULES, lists: [] }, NOW)
  const done = (task: Task, at = NOW) => completeTask(task, at)

  it('is so once only optional tasks are open and one was finished today (LIST-32)', () => {
    expect(cleared(done(high), due('write'))).toBe(true)
    expect(cleared(done(overdue), low)).toBe(true)
    expect(cleared(done(due('read')), due('write'))).toBe(true)
  })

  it('is not while something that must be done is open (LIST-32)', () => {
    expect(cleared(done(high), timed, due('write'))).toBe(false)
  })

  it('is not when nothing was finished today (LIST-32)', () => {
    expect(cleared(due('write'), low)).toBe(false)
    expect(cleared(done(high, new Date(2026, 8, 15, 18, 0)), due('write'))).toBe(false)
  })

  it('leaves a day with nothing open to the praise for all of it (TASK-50)', () => {
    expect(cleared(done(high))).toBe(false)
    expect(cleared()).toBe(false)
  })
})

describe('the rules', () => {
  it('keep a list or a tag in one block at most (LIST-30)', () => {
    const rules = setBlockList(setBlockList(DEFAULT_TODAY_RULES, 'must', 'work', true), 'spare', 'work', true)
    expect([rules.must.lists, rules.spare.lists]).toEqual([[], ['work']])

    const tagged = setBlockTag(setBlockTag(DEFAULT_TODAY_RULES, 'spare', 'home', true), 'must', 'Home', true)
    expect([tagged.must.tags, tagged.spare.tags]).toEqual([['Home'], []])
    expect(setBlockTag(tagged, 'must', 'home', false).must.tags).toEqual([])
  })

  it('follow a tag renamed or deleted, and stay the same when none named it (LIST-31)', () => {
    const rules = setBlockTag(DEFAULT_TODAY_RULES, 'spare', 'someday', true)

    expect(renameRulesTag(rules, 'Someday', 'later').spare.tags).toEqual(['later'])
    expect(removeRulesTag(rules, 'Someday').spare.tags).toEqual([])
    expect(renameRulesTag(rules, 'work', 'job')).toBe(rules)
    expect(removeRulesTag(rules, 'work')).toBe(rules)
  })

  it('ask nothing about a feature switched off (FEAT-3)', () => {
    const rules = setBlockTag(setBlockList(DEFAULT_TODAY_RULES, 'must', 'work', true), 'must', 'home', true)

    expect(rulesInPlay(rules, ['lists']).must).toMatchObject({ lists: [], tags: ['home'] })
    expect(rulesInPlay(rules, ['tags']).must).toMatchObject({ lists: ['work'], tags: [] })
  })
})

describe('sorting Today', () => {
  it('goes block by block, the overdue and the high priority first in each (LIST-28)', () => {
    const tasks = [low, due('write'), timed, high, overdue].reduce<Task[]>((list, task) => appendTask(list, task), [])

    expect(sortForDisplay(tasks, NOW, { rules: DEFAULT_TODAY_RULES, lists: [] }).map((task) => task.title)).toEqual([
      'taxes',
      'call',
      'dentist',
      'write',
      'tidy',
    ])
  })
})

describe('summarizeBlocks', () => {
  const plan = { rules: DEFAULT_TODAY_RULES, lists: [] }
  const counts = (tasks: Task[]) =>
    summarizeBlocks(tasks, 'today', plan, NOW).map(({ block, completed, total }) => [block, completed, total])

  it('counts each block by itself, most pressing first, leaving out the empty ones (PROG-18)', () => {
    expect(counts([low, completeTask(high, NOW), timed])).toEqual([['must', 1, 2], ['spare', 0, 1]])
    expect(counts([])).toEqual([])
  })

  it('fills what must be done when an overdue task is finished, rather than shrinking it (PROG-18)', () => {
    expect(counts([overdue, high])).toEqual([['must', 0, 2]])
    expect(counts([completeTask(overdue, NOW), high])).toEqual([['must', 1, 2]])
  })
})
