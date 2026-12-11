/**
 * Whether a task is set aside for now (TASK-76).
 *
 * Inactive is for a task that is not wanted at the moment but is worth keeping:
 * deleting would lose it, and leaving it due would nag about it. An inactive
 * task asks nothing of any day — `isInPeriod`, `isDueTomorrow`, `isOverdue` and
 * the reminders in ./due pass it by, and so do the bars (./progress), a habit's
 * count for today (./habit) and the XP a missed day costs (./xp). Nothing it
 * holds is touched, so making it active again brings it back as it was.
 */

import type { Task } from './task'

/**
 * Sets the task aside, or brings it back. Returns a new task; the one passed in
 * is never modified.
 */
export function setInactive(task: Task, inactive: boolean): Task {
  return inactive === task.inactive ? task : { ...task, inactive }
}

export function isInactive(task: Task): boolean {
  return task.inactive
}
