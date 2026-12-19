import type { CategoryId, TaskId } from '../core'

/** What a timer runs on: a task (TIME-15), or a Balance category with no task behind it (BAL-21). */
export type TimerTarget =
  | { readonly kind: 'task'; readonly taskId: TaskId }
  | { readonly kind: 'category'; readonly categoryId: CategoryId }

/**
 * The one timer running on this device, against a task or a Balance category. Elapsed time is derived
 * from `startedAt`; `goalNotified` remembers that this run already told the
 * owner the goal was reached; a category has no goal, so it stays false there.
 */
export type TaskTimerState =
  | { readonly status: 'idle' }
  | (TimerTarget & {
      readonly status: 'running'
      /** ISO 8601 timestamp when this run began. */
      readonly startedAt: string
      /** Whether a goal-reached notice has already been shown for this run. */
      readonly goalNotified: boolean
    })

export const TASK_TIMER_IDLE: TaskTimerState = { status: 'idle' }

/**
 * Where the running timer is kept between visits on this device. Not the
 * account: it is a clock here, not data to sync.
 */
export interface TaskTimerRepository {
  load(): TaskTimerState
  save(state: TaskTimerState): void
}
