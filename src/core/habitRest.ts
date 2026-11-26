/**
 * Limited rests: a habit's skip is free only while there is a rest to spend on
 * it, and rests are earned by keeping the habit (HAB-36 to HAB-40).
 *
 * Unlimited and free, a skip (HAB-31) could keep a streak going for ever
 * without the habit ever being done. With the limit on, each habit starts with
 * `REST_START` rests, earns one more for every `REST_EVERY` days done in a
 * row, and holds `REST_MAX` at most. A skip spends one and costs nothing; a
 * skip with none to spend is paid for in points instead (./penalty), and is a
 * rest all the same.
 *
 * The limit is the account's, switched on and off on Settings, and off it is
 * the app as it was: every skip paid for in points. What it holds is the day it
 * was switched on, and only skips from that day on can spend a rest, so the
 * skips made before stay paid for as they were.
 *
 * Like the rest of a habit's record (./habit), nothing is stored for the rests
 * themselves: how many a habit has, and which skips they covered, is walked
 * from its days each time it is asked. Taking a skip back gives its rest back
 * without anything to undo, and a skip arriving from another device finds its
 * place in the walk like any other: covered if a rest was there for it.
 */

import { startOfLocalDay, toLocalDay, type LocalDay } from './day'
import { canSkipOccurrence } from './due'
import { repeatsEveryDay } from './repeat'
import { startedOn, type Task } from './task'

/** How many rests a habit starts with, the day the limit or the habit begins. */
export const REST_START = 1
/** How many days done in a row earn a habit one more rest. */
export const REST_EVERY = 7
/** The most rests a habit holds; one earned past it is not kept. */
export const REST_MAX = 2

/** The limit, switched on: the day it was, from which skips can spend a rest. */
export interface RestLimit {
  readonly since: LocalDay
}

/** The account's limit on rests, or null while it is off and every skip is paid for in points. */
export type HabitRests = RestLimit | null

/** How a habit stands for rests, as of today. */
export interface RestStanding {
  /** Rests there are to spend now, today's skip already paid for if today is one. */
  readonly left: number
  /** Days still to be done in a row before the next rest is earned, 1 to `REST_EVERY`. */
  readonly nextIn: number
  /** Days skipped since the limit began that a rest paid for: they cost no points. */
  readonly covered: ReadonlySet<LocalDay>
}

/**
 * How many rests a habit has, and which skips they covered, walked day by day from the later of the day the limit began and the day the
 * habit started (`startedOn`) up to today:
 *
 * - A day done adds one to the run. At `REST_EVERY` a rest is earned, up to
 *   `REST_MAX`, and the run starts again.
 * - A day skipped with a rest left spends it. A day skipped with none left is
 *   paid for in points (HAB-40). Either way it leaves the run as it was: the
 *   streak runs on across a rest, and so does the count towards the next.
 * - A day gone by without the habit ends the run. Rests already earned are kept.
 *
 * Done wins over a skip (RPT-36). Today counts once it is done or skipped;
 * still to do, it is in play and ends nothing. Skips before the walk starts
 * spend no rest: they were paid for in points, as they always were.
 */
export function restsOf(task: Task, limit: RestLimit, now: Date = new Date()): RestStanding {
  const today = toLocalDay(now)
  const started = startedOn(task)
  const from = limit.since > started ? limit.since : started
  const done = new Set(task.doneDays)
  const skipped = new Set(task.skippedDays)
  const covered = new Set<LocalDay>()
  let left = REST_START
  let run = 0

  // A date stepped a day at a time, rather than a day parsed back each step:
  // the walk can run a year or more for every habit on the page.
  const cursor = startOfLocalDay(from)
  for (let day = from; day <= today; cursor.setDate(cursor.getDate() + 1), day = toLocalDay(cursor)) {
    if (done.has(day)) {
      run += 1
      if (run === REST_EVERY) {
        left = Math.min(left + 1, REST_MAX)
        run = 0
      }
    } else if (skipped.has(day)) {
      if (left > 0) {
        left -= 1
        covered.add(day)
      }
    } else if (day !== today) {
      run = 0
    }
  }

  return { left, nextIn: REST_EVERY - run, covered }
}

/**
 * Whether skipping the occurrence in play now (`canSkipOccurrence`) would spend
 * one of the habit's rests: the limit is on and one is left. Off, or on a task
 * that is not a habit, no skip spends a rest — a habit's is paid for in points
 * (./penalty), and any other task skips as often as it likes (RPT-34).
 */
export function spendsRest(task: Task, rests: HabitRests, now: Date = new Date()): boolean {
  return restsToSpend(task, rests, now) !== null
}

/** The rests a skip now would spend one of (`spendsRest`), or null where it would spend none. */
export function restsToSpend(task: Task, rests: HabitRests, now: Date = new Date()): number | null {
  if (!isLimited(task, rests, now)) return null
  const { left } = restsOf(task, rests, now)
  return left > 0 ? left : null
}

/** Whether a habit's skip on offer finds no rest left to spend, so is paid for in points (HAB-40). */
export function isOutOfRests(task: Task, rests: HabitRests, now: Date = new Date()): boolean {
  return isLimited(task, rests, now) && restsOf(task, rests, now).left === 0
}

function isLimited(task: Task, rests: HabitRests, now: Date): rests is RestLimit {
  return rests !== null && task.repeat !== null && repeatsEveryDay(task.repeat) && canSkipOccurrence(task, now)
}
