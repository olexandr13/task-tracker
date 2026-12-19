// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { localStorageTaskTimerRepository } from './localStorageTaskTimerRepository'
import { TASK_TIMER_IDLE } from './taskTimerRepository'

const KEY = 'task-tracker/task-timer'

afterEach(() => {
  localStorage.removeItem(KEY)
})

describe('localStorageTaskTimerRepository', () => {
  it('keeps a running timer across a load after save', () => {
    localStorageTaskTimerRepository.save({
      status: 'running',
      kind: 'task',
      taskId: 'task-1',
      startedAt: '2026-09-21T10:00:00.000Z',
      goalNotified: false,
    })
    expect(localStorageTaskTimerRepository.load()).toEqual({
      status: 'running',
      kind: 'task',
      taskId: 'task-1',
      startedAt: '2026-09-21T10:00:00.000Z',
      goalNotified: false,
    })
  })

  it('keeps a timer running on a Balance category (BAL-21)', () => {
    const running = {
      status: 'running',
      kind: 'category',
      categoryId: 'rest',
      startedAt: '2026-09-21T10:00:00.000Z',
      goalNotified: false,
    } as const
    localStorageTaskTimerRepository.save(running)

    expect(localStorageTaskTimerRepository.load()).toEqual(running)
  })

  it('reads a timer saved before there were any on categories as one on its task', () => {
    const before = { status: 'running', taskId: 'task-1', startedAt: '2026-09-21T10:00:00.000Z', goalNotified: true }
    localStorage.setItem(KEY, JSON.stringify({ version: 1, ...before }))

    expect(localStorageTaskTimerRepository.load()).toEqual({ ...before, kind: 'task' })
  })

  it('clears storage when idle', () => {
    localStorageTaskTimerRepository.save({
      status: 'running',
      kind: 'task',
      taskId: 'task-1',
      startedAt: '2026-09-21T10:00:00.000Z',
      goalNotified: true,
    })
    localStorageTaskTimerRepository.save(TASK_TIMER_IDLE)
    expect(localStorage.getItem(KEY)).toBeNull()
    expect(localStorageTaskTimerRepository.load()).toEqual(TASK_TIMER_IDLE)
  })

  it('treats corrupt or empty storage as idle', () => {
    expect(localStorageTaskTimerRepository.load()).toEqual(TASK_TIMER_IDLE)

    localStorage.setItem(KEY, '{')
    expect(localStorageTaskTimerRepository.load()).toEqual(TASK_TIMER_IDLE)

    localStorage.setItem(KEY, JSON.stringify({ version: 99, status: 'running', taskId: 'a' }))
    expect(localStorageTaskTimerRepository.load()).toEqual(TASK_TIMER_IDLE)

    localStorage.setItem(
      KEY,
      JSON.stringify({
        version: 1,
        status: 'running',
        taskId: 'a',
        startedAt: 'not-a-date',
        goalNotified: false,
      }),
    )
    expect(localStorageTaskTimerRepository.load()).toEqual(TASK_TIMER_IDLE)
  })
})
