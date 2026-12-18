import { describe, expect, it } from 'vitest'
import { comparePriority, isPriority, setPriority } from './priority'
import { createTask } from './task'

/* TASK ids refer to wiki/tasks.md. */

const NOW = new Date(2026, 8, 16, 12, 0)

describe('priority', () => {
  it('starts normal (TASK-61)', () => {
    expect(createTask('buy milk', null, NOW).priority).toBe('normal')
  })

  it('is set to any of the three, leaving the task passed in alone (TASK-60)', () => {
    const task = createTask('buy milk', null, NOW)

    expect(setPriority(task, 'high')).toEqual({ ...task, priority: 'high' })
    expect(setPriority(task, 'low').priority).toBe('low')
    expect(task.priority).toBe('normal')
  })

  it('leaves the task as it is when the priority has not changed', () => {
    const task = setPriority(createTask('buy milk', null, NOW), 'high')

    expect(setPriority(task, 'high')).toBe(task)
  })

  it('sorts high before normal before low (TASK-17)', () => {
    const task = createTask('buy milk', null, NOW)
    const sorted = (['low', 'high', 'normal'] as const).map((priority) => setPriority(task, priority)).sort(comparePriority)

    expect(sorted.map(({ priority }) => priority)).toEqual(['high', 'normal', 'low'])
  })

  it('knows a priority from anything else', () => {
    expect(isPriority('low')).toBe(true)
    expect(isPriority('urgent')).toBe(false)
    expect(isPriority(true)).toBe(false)
  })
})
