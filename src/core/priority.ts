/**
 * How much a task matters: high, normal or low.
 *
 * Most tasks are normal, and none has to be ranked: high and low are for the few
 * worth telling apart. The priority floats a task up, or sinks it, inside its run
 * of tasks still to do — the overdue, or the rest (`sortForDisplay` in ./order) —
 * and says which block of Today it is in (./todayBlocks). It earns nothing.
 */

import type { Task } from './task'

export type Priority = 'high' | 'normal' | 'low'

/** Every priority, the most pressing first: the order they are offered in, and sorted by. */
export const PRIORITIES: readonly Priority[] = ['high', 'normal', 'low']

/** What every task is until it is given another. */
export const DEFAULT_PRIORITY: Priority = 'normal'

export function isPriority(value: unknown): value is Priority {
  return PRIORITIES.includes(value as Priority)
}

/** Gives the task a priority. Returns a new task; the one passed in is never modified. */
export function setPriority(task: Task, priority: Priority): Task {
  return priority === task.priority ? task : { ...task, priority }
}

/** The more pressing first; two of one priority keep the order they were given. */
export function comparePriority(a: Task, b: Task): number {
  return PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority)
}
