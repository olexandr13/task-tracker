import { describe, expect, it } from 'vitest'
import { createTask, setDueDate } from '../core'
import { migrateTasks, readStoredTask, SCHEMA_VERSION, toStoredTask } from './taskSchema'

/* The saved shape of a task and the upgrades into it. STORE ids refer to wiki/storage.md. */

const NOW = new Date(2026, 8, 16, 9, 0)

/** A task as it stood before priorities, with the fields an older version had yet to have stripped back off it. */
function saved(...without: string[]): Record<string, unknown> {
  const task: Record<string, unknown> = { ...setDueDate(createTask('file taxes', null, NOW), '2026-09-20') }
  delete task.priority
  task.urgent = false
  for (const field of without) delete task[field]
  return task
}

describe('migrateTasks', () => {
  it('reads an urgent task as high priority, and any other as normal (STORE-1, TASK-60)', () => {
    const [urgent, plain] = migrateTasks(23, [{ ...saved(), urgent: true }, saved()]) ?? []

    expect(urgent?.priority).toBe('high')
    expect(plain?.priority).toBe('normal')
    expect(urgent).not.toHaveProperty('urgent')
  })

  it('asks for every checklist item saved before one could be optional (STORE-1, CHK-33)', () => {
    const item = { id: 'a', title: 'Find the card', createdAt: NOW.toISOString(), completedAt: null }

    expect(migrateTasks(22, [{ ...saved(), subtasks: [item] }])?.[0]?.subtasks).toEqual([{ ...item, optional: false }])
    expect(migrateTasks(21, [{ ...saved('inactive'), subtasks: [item] }])?.[0]?.subtasks).toEqual([
      { ...item, optional: false },
    ])
  })

  it('starts a task saved before tasks could be set aside as active (STORE-1, TASK-76)', () => {
    const [task] = migrateTasks(21, [saved('inactive')]) ?? []

    expect(task?.inactive).toBe(false)
    expect(task?.dueDate).toBe('2026-09-20')
  })

  it('starts a task from an older shape as active too (STORE-1, TASK-76)', () => {
    const [task] = migrateTasks(20, [saved('inactive', 'putOffDays')]) ?? []

    expect(task?.inactive).toBe(false)
    expect(task?.putOffDays).toEqual([])
  })

  it('starts a task saved before put-offs were kept as never put off (STORE-1, DUE-28)', () => {
    const [task] = migrateTasks(20, [saved('putOffDays')]) ?? []

    expect(task?.putOffDays).toEqual([])
    expect(task?.dueDate).toBe('2026-09-20')
  })

  it('links a task saved before there were goals to none (STORE-1, GOAL-2)', () => {
    const [task] = migrateTasks(19, [saved('goalId', 'putOffDays')]) ?? []

    expect(task?.goalId).toBeNull()
    expect(task?.putOffDays).toEqual([])
    expect(task?.dueDate).toBe('2026-09-20')
  })

  it('gives each session of a task saved before comments none (STORE-1, TIME-23)', () => {
    const [task] = migrateTasks(18, [{ ...saved('goalId'), timeLog: [{ id: 'a', seconds: 600, loggedAt: NOW.toISOString() }] }]) ?? []

    expect(task?.timeLog).toEqual([{ id: 'a', seconds: 600, loggedAt: NOW.toISOString(), comment: null }])
    expect(task?.goalId).toBeNull()
  })

  it('carries comments through from an older shape still (STORE-1)', () => {
    const v15 = { ...saved('dueTime', 'startDay'), timeLog: [{ id: 'a', minutes: 10, loggedAt: NOW.toISOString() }] }
    const [task] = migrateTasks(15, [v15]) ?? []

    expect(task?.timeLog).toEqual([{ id: 'a', seconds: 600, loggedAt: NOW.toISOString(), comment: null }])
  })

  it('gives a task saved before there were hours no hour to be due at (STORE-1)', () => {
    const [task] = migrateTasks(17, [saved('dueTime')]) ?? []

    expect(task?.dueTime).toBeNull()
    expect(task?.dueDate).toBe('2026-09-20')
  })

  it('carries the hour through from an older shape still (STORE-1)', () => {
    // Every step chains into the next, so one saved before start days comes out
    // with both of the fields added since.
    const [task] = migrateTasks(16, [saved('dueTime', 'startDay')]) ?? []

    expect(task?.dueTime).toBeNull()
    expect(task?.startDay).toBeNull()
  })

  it('leaves a task already in today\'s shape as it is', () => {
    const task = { ...setDueDate(createTask('file taxes', null, NOW), '2026-09-20'), dueTime: '09:00' }

    expect(migrateTasks(SCHEMA_VERSION, [task])?.[0]).toEqual(task)
  })

  it('refuses a version it does not know', () => {
    expect(migrateTasks(SCHEMA_VERSION + 1, [saved()])).toBeNull()
    expect(migrateTasks(17, 'not an array')).toBeNull()
  })
})

describe('readStoredTask', () => {
  it('reads a task back under the version it was saved at', () => {
    const task = { ...setDueDate(createTask('file taxes', null, NOW), '2026-09-20'), dueTime: '09:00' }

    expect(readStoredTask(toStoredTask(task))).toEqual(task)
  })

  it('upgrades one saved before there were hours', () => {
    expect(readStoredTask({ version: 17, task: saved('dueTime') })?.dueTime).toBeNull()
  })

  it('refuses anything with no task or no id to file it under', () => {
    expect(readStoredTask({ version: SCHEMA_VERSION })).toBeNull()
    expect(readStoredTask({ version: SCHEMA_VERSION, task: { ...saved(), id: '' } })).toBeNull()
  })
})
