import { createLocalStorageSetting } from './localStorageSetting'
import {
  TASK_TIMER_IDLE,
  type TaskTimerRepository,
  type TaskTimerState,
  type TimerTarget,
} from './taskTimerRepository'

/**
 * - 1: a timer on a task, by `taskId` alone.
 * - 2: on a task or a Balance category, saying which by `kind` (BAL-21).
 */
const SCHEMA_VERSION = 2

function readTarget(record: Record<string, unknown>): TimerTarget | null {
  const kind = record.version === 1 ? 'task' : record.kind
  if (kind === 'task' && typeof record.taskId === 'string' && record.taskId !== '') {
    return { kind, taskId: record.taskId }
  }
  if (kind === 'category' && typeof record.categoryId === 'string' && record.categoryId !== '') {
    return { kind, categoryId: record.categoryId }
  }
  return null
}

function readState(value: unknown): TaskTimerState | null {
  if (value === null || typeof value !== 'object') return null
  const record = value as Record<string, unknown>
  if (record.version !== 1 && record.version !== SCHEMA_VERSION) return null
  if (record.status === 'idle') return TASK_TIMER_IDLE
  if (record.status !== 'running') return null
  const target = readTarget(record)
  if (target === null) return null
  if (typeof record.startedAt !== 'string' || Number.isNaN(Date.parse(record.startedAt))) return null
  return {
    status: 'running',
    ...target,
    startedAt: record.startedAt,
    goalNotified: record.goalNotified === true,
  }
}

/**
 * The running timer in this browser's `localStorage`, so a refresh keeps it.
 * Anything unreadable is treated as idle.
 */
export const localStorageTaskTimerRepository: TaskTimerRepository = createLocalStorageSetting({
  key: 'task-tracker/task-timer',
  read: readState,
  write: (state) => (state.status === 'idle' ? null : { version: SCHEMA_VERSION, ...state }),
  fallback: TASK_TIMER_IDLE,
})
