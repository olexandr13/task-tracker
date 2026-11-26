/**
 * Skipping a habit costs points: **twice** what doing it would have earned
 * (HAB-34) — unless one of the habit's rests pays for it (HAB-36, ./habitRest).
 *
 * A rest is allowed (HAB-31), but beyond the few a habit earns it is not free.
 * Were it free, skipping would be the cheaper way to clear Today; costing only
 * what the day was worth, it would still lose nothing next to a miss. Twice the
 * reward makes doing it the better deal by far, and a rest something taken on
 * purpose. While rests are limited, a skip spends a rest first, and costs
 * points only once there is none left (HAB-40).
 *
 * What a skip cost is kept beside the redemptions, as points off the balance
 * (./redemption): one record per habit and day, under an id named for the two,
 * so the same skip written by two devices is written once, and giving it back
 * finds it without looking. It keeps what it was taken at, so giving it back
 * gives back exactly that, whatever the reward is now.
 *
 * Like what a completion earns (./reward), it is written from the difference a
 * change makes to the tasks (`penaltyChanges`), so every way a habit's day comes
 * to rest or stops resting costs and gives back through the same rule: a skip,
 * the skip taken back, the day done after all (RPT-36) and that tick taken back
 * again.
 */

import { startOfLocalDay, toLocalDay, type LocalDay } from './day'
import { habitRestDays, isHabit } from './habit'
import { isOutOfRests, restsOf, spendsRest, type HabitRests } from './habitRest'
import type { Redemption, RedemptionId, SkippedDay } from './redemption'
import { repeatsEveryDay, sameRepeat } from './repeat'
import type { Task } from './task'

/** How many times its reward a habit's skipped day costs. */
export const SKIP_PENALTY_FACTOR = 2

/**
 * What skipping the habit today would cost: twice its reward, or 0 for a task
 * that is not a habit or has no reward — nothing to lose where nothing is earned.
 */
export function skipPenalty(task: Task): number {
  return task.repeat !== null && repeatsEveryDay(task.repeat) && task.reward !== null
    ? task.reward * SKIP_PENALTY_FACTOR
    : 0
}

/**
 * What skipping the habit now would cost: nothing while one of its rests pays
 * for it (HAB-36), twice its reward otherwise (`skipPenalty`).
 */
export function skipCost(task: Task, rests: HabitRests, now: Date = new Date()): number {
  return spendsRest(task, rests, now) ? 0 : skipPenalty(task)
}

/**
 * Whether a skip on offer is turned down (HAB-38): no rest left to spend, and
 * no reward to pay for it with instead. Free, it would make the limit nothing.
 */
export function isSkipRefused(task: Task, rests: HabitRests, now: Date = new Date()): boolean {
  return isOutOfRests(task, rests, now) && skipPenalty(task) === 0
}

/**
 * The days a habit rests on that points pay for: every rest day
 * (`habitRestDays`), less the ones a rest paid for while rests are limited.
 */
export function chargedSkipDays(task: Task, rests: HabitRests, now: Date = new Date()): LocalDay[] {
  const days = habitRestDays(task, now)
  if (rests === null || !isHabit(task)) return days
  const { covered } = restsOf(task, rests, now)
  return days.filter((day) => !covered.has(day))
}

/**
 * The id a skip's penalty is kept under. Named for the habit and the day rather
 * than random, so one skip is one record however many devices write it, and
 * taking it back needs no lookup. A redemption's id is a `crypto.randomUUID()`,
 * which never begins this way.
 */
export function skipPenaltyId({ taskId, day }: SkippedDay): RedemptionId {
  return `skip-${taskId}-${day}`
}

/** What one change to the tasks cost in skips and gave back. */
export interface PenaltyChanges {
  readonly charged: readonly Redemption[]
  readonly refunded: readonly RedemptionId[]
}

export function hasPenaltyChanges(changes: PenaltyChanges): boolean {
  return changes.charged.length > 0 || changes.refunded.length > 0
}

/**
 * What a change to the tasks cost and gave back in skips, habit by habit.
 *
 * A day a habit newly rests on that no rest paid for (`chargedSkipDays`) costs
 * twice the habit's reward as it is now, and one without a reward costs
 * nothing. A day that no longer costs — the skip taken back, the day done after
 * all, or a rest come to pay for it once an earlier skip was taken back — gives
 * back whatever it cost; a day that cost nothing has nothing to give back, and
 * the id names no record.
 *
 * `rests` is the account's limit (./habitRest) as it is now, so a change and
 * what it is weighed against are read under the same limit: switching it on or
 * off changes no tasks, and costs or gives back nothing.
 *
 * The record's note is the habit's title as it stands, so the history reads the
 * same after the habit is renamed or gone, as a redemption keeps the name of
 * what it bought.
 *
 * Only a change of rest counts, as only a completion counts for earning: a task
 * added or purged, or a change of rule, costs and gives back nothing. A task
 * handed back as the very same object was not changed.
 */
export function penaltyChanges(
  before: readonly Task[],
  after: readonly Task[],
  now: Date = new Date(),
  rests: HabitRests = null,
): PenaltyChanges {
  const previous = new Map(before.map((task) => [task.id, task]))
  const charged: Redemption[] = []
  const refunded: RedemptionId[] = []

  for (const task of after) {
    const was = previous.get(task.id)
    // A change of rule costs nothing, as it earns nothing (RWD-12).
    if (was === undefined || was === task || !sameRepeat(was.repeat, task.repeat)) continue

    const then = new Set(chargedSkipDays(was, rests, now))
    const charging = chargedSkipDays(task, rests, now)
    const points = skipPenalty(task)

    if (points > 0) {
      for (const day of charging) {
        if (then.has(day)) continue
        const skip = { taskId: task.id, day }
        charged.push({ id: skipPenaltyId(skip), points, note: task.title, redeemedAt: takenAt(day, now), skip })
      }
    }

    for (const day of then) {
      if (!charging.includes(day)) refunded.push(skipPenaltyId({ taskId: task.id, day }))
    }
  }

  return { charged, refunded }
}

/**
 * When a skip's penalty is made out: now, for today; the start of the day, for a
 * day gone by coming to rest again — a tick taken back on the Habits page
 * (HAB-16). Either way it counts on the day that rests (RWD-21).
 */
function takenAt(day: LocalDay, now: Date): string {
  return (day === toLocalDay(now) ? now : startOfLocalDay(day)).toISOString()
}
