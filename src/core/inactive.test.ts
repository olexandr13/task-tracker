import { describe, expect, it } from 'vitest'
import { dueReminders, isDueTomorrow, isInPeriod, isOverdue } from './due'
import { habitsToday } from './habit'
import { isInactive, setInactive } from './inactive'
import { summarize } from './progress'
import { completeTask, createTask, duplicateTask, setDueDate, setDueTime } from './task'
import { settleXp, startXp } from './xp'

/* Setting a task aside. TASK ids refer to wiki/tasks.md. */

const NOW = new Date(2026, 8, 16, 12, 0)
const TODAY = '2026-09-16'

describe('inactive', () => {
  it('starts off (TASK-76)', () => {
    const task = createTask('learn Spanish', null, NOW)

    expect(task.inactive).toBe(false)
    expect(isInactive(task)).toBe(false)
  })

  it('sets a task aside and brings it back, touching nothing else (TASK-76)', () => {
    const task = setDueDate(createTask('learn Spanish', null, NOW), TODAY, NOW)
    const aside = setInactive(task, true)

    expect(isInactive(aside)).toBe(true)
    expect(aside).toEqual({ ...task, inactive: true })
    expect(setInactive(aside, false)).toEqual(task)
    expect(task.inactive).toBe(false)
  })

  it('leaves the task as it is when nothing changes', () => {
    const task = setInactive(createTask('learn Spanish', null, NOW), true)

    expect(setInactive(task, true)).toBe(task)
  })

  it('makes a copy of a task set aside active (TASK-79)', () => {
    const task = setInactive(createTask('learn Spanish', null, NOW), true)

    expect(duplicateTask(task, NOW).inactive).toBe(false)
  })
})

describe('an inactive task asks nothing of any day (TASK-77)', () => {
  it('is in no period and not in Tomorrow, whatever its day', () => {
    const due = setDueDate(createTask('learn Spanish', null, NOW), TODAY, NOW)
    const undated = createTask('read a book', null, NOW)
    const tomorrow = setDueDate(createTask('call mum', null, NOW), '2026-09-17', NOW)

    for (const task of [due, undated]) {
      expect(isInPeriod(setInactive(task, true), 'today', NOW)).toBe(false)
      expect(isInPeriod(setInactive(task, true), 'week', NOW)).toBe(false)
      expect(isInPeriod(setInactive(task, true), 'month', NOW)).toBe(false)
    }
    expect(isInPeriod(due, 'today', NOW)).toBe(true)
    expect(isDueTomorrow(tomorrow, NOW)).toBe(true)
    expect(isDueTomorrow(setInactive(tomorrow, true), NOW)).toBe(false)
  })

  it('leaves a done task out of the period too', () => {
    const done = completeTask(setDueDate(createTask('learn Spanish', null, NOW), TODAY, NOW), NOW)

    expect(isInPeriod(setInactive(done, true), 'today', NOW)).toBe(false)
  })

  it('is never overdue', () => {
    const late = setDueDate(createTask('learn Spanish', null, NOW), '2026-09-10', NOW)

    expect(isOverdue(late, NOW)).toBe(true)
    expect(isOverdue(setInactive(late, true), NOW)).toBe(false)
  })

  it('counts in no bar, done or not', () => {
    const open = setDueDate(createTask('learn Spanish', null, NOW), TODAY, NOW)
    const done = completeTask(setDueDate(createTask('read', null, NOW), TODAY, NOW), NOW)
    const daily = createTask('stretch', { kind: 'daily' }, NOW)

    expect(summarize([open, done, daily], 'today', NOW).total).toBe(3)
    expect(
      summarize([setInactive(open, true), setInactive(done, true), setInactive(daily, true)], 'today', NOW).total,
    ).toBe(0)
  })

  it('is not reminded of when its hour comes round', () => {
    const task = setDueTime(setDueDate(createTask('learn Spanish', null, NOW), TODAY, NOW), '11:30')
    const since = new Date(2026, 8, 16, 11, 0)

    expect(dueReminders([task], since, NOW)).toHaveLength(1)
    expect(dueReminders([setInactive(task, true)], since, NOW)).toHaveLength(0)
  })

  it('leaves a habit out of today’s count', () => {
    const habit = createTask('stretch', { kind: 'daily' }, new Date(2026, 8, 1))

    expect(habitsToday([habit], NOW)).toEqual({ done: 0, due: 1 })
    expect(habitsToday([setInactive(habit, true)], NOW)).toEqual({ done: 0, due: 0 })
  })

  it('costs no XP for a habit day missed or a task overdue while it is set aside', () => {
    const habit = createTask('stretch', { kind: 'daily' }, new Date(2026, 8, 1))
    const late = setDueDate(createTask('learn Spanish', null, new Date(2026, 8, 1)), '2026-09-10')
    const progress = startXp('2026-09-14')
    const active = settleXp([habit, late], progress, NOW)
    const aside = settleXp([setInactive(habit, true), setInactive(late, true)], progress, NOW)

    expect(active?.xp).toBeLessThan(aside?.xp ?? 0)
  })
})
