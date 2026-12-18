/**
 * When a task is due, and the lists that follow from it.
 *
 * There is one question underneath everything here — which day is this task due,
 * as of now? A one-off answers with its date. A repeating task answers with the
 * occurrence in play, so a daily task is due today every day and a weekly one
 * missed on Monday is still due Monday on Tuesday, until its week is over and it
 * waits for the new week's Monday. Everything else — overdue, in
 * Today, Tomorrow, Week or Month — is that day read against today and against
 * whether the task is done.
 *
 * Like the rest of ./repeat, nothing is stored or rolled over: the answer is
 * derived from `now`, so a page left open picks up the new day on its own.
 */

import { atLocalTime, offsetDay, startOfLocalDay, toLocalDay, type LocalDay } from './day'
import { periodRange, type Period } from './progress'
import { currentOccurrence, nextOccurrence, repeatsEveryDay, type Repeat } from './repeat'
import { hasDueDay, isComplete, isDeleted, startedOn, type Task, type TaskId } from './task'

/**
 * The day the task is due as of `now`, or null when it has none.
 *
 * A repeating task's occurrence from before its rule started asked nothing of
 * it. What that leaves depends on where the start came from. A day **picked**
 * for it (`startDay`) is the day the owner wants it done, so the task is due on
 * that day itself until the rule comes round after it: a Monday task given a
 * Thursday is due the Thursday, and the Monday after. A rule with no day picked
 * starts where the task was written, and there is simply no occurrence in play
 * yet — a weekly Monday task written on a Tuesday is next due on Monday, not
 * due from the day before it was thought of.
 *
 * An occurrence still to do when its **own period** closes — the week for a
 * weekly rule, the month for a monthly one — is let go of: the task is due on
 * the rule's next day, in the new period, with nothing carried over (DUE-30).
 *
 * A skipped occurrence hands the task on to the next one the rule gives, and
 * that one on again while it was skipped too — unless the task was done after
 * all, which reads as done on the occurrence in play.
 */
export function dueDay(task: Task, now: Date = new Date()): LocalDay | null {
  if (task.repeat === null) {
    return task.dueDate
  }

  let occurrence = currentOccurrence(task.repeat, now)
  if (toLocalDay(occurrence) < startedOn(task)) {
    if (task.startDay === null) {
      return null
    }
    occurrence = startOfLocalDay(task.startDay)
  }

  if (!isComplete(task, now)) {
    if (occurrence < periodRange(ownPeriod(task.repeat), now).start) {
      occurrence = nextOccurrence(task.repeat, occurrence)
    }
    while (task.skippedDays.includes(toLocalDay(occurrence))) {
      occurrence = nextOccurrence(task.repeat, occurrence)
    }
  }
  return toLocalDay(occurrence)
}

/**
 * The period an occurrence of the rule can still be done in once its day has
 * gone by. A daily rule's occurrence is always today's, so it never has one
 * from a week gone by.
 */
function ownPeriod(repeat: Repeat): Period {
  return repeat.kind === 'monthly' ? 'month' : 'week'
}

/**
 * The day a repeating task done for its occurrence in play is due again: the
 * rule's first day after that occurrence that was not passed over already. Null
 * for a task still to do, whose day is `dueDay`, and for a one-off, which has no
 * day to come round again. It is what the schedule says in place of days to pick
 * once the occurrence is done (DUE-27).
 */
export function dueAgainOn(task: Task, now: Date = new Date()): LocalDay | null {
  if (task.repeat === null || !isComplete(task, now)) {
    return null
  }

  const done = dueDay(task, now) ?? toLocalDay(currentOccurrence(task.repeat, now))
  let next = nextOccurrence(task.repeat, startOfLocalDay(done))
  while (task.skippedDays.includes(toLocalDay(next))) {
    next = nextOccurrence(task.repeat, next)
  }
  return toLocalDay(next)
}

/**
 * The day a repeating task with no occurrence in play yet is first asked for:
 * the rule's first day after the one it was written past, and on past any
 * already passed over. A task for the 31st written on the 12th is first due on
 * the 31st, a Friday task written on a Wednesday that Friday (DUE-11). Null for
 * a task that has a day in play (`dueDay`), for one done (`dueAgainOn`) and
 * for a one-off.
 *
 * It is what puts such a task in the lists that look ahead — Tomorrow, Week and
 * Month — the way an occurrence of its rule inside a period already puts it in
 * that period's count (PROG-4). Nothing else reads it as due: it is not
 * overdue, has nothing to skip, and its schedule button reads the rule alone
 * (DUE-12).
 */
export function dueFirstOn(task: Task, now: Date = new Date()): LocalDay | null {
  if (task.repeat === null || isComplete(task, now) || dueDay(task, now) !== null) {
    return null
  }

  let first = nextOccurrence(task.repeat, currentOccurrence(task.repeat, now))
  while (task.skippedDays.includes(toLocalDay(first))) {
    first = nextOccurrence(task.repeat, first)
  }
  return toLocalDay(first)
}

/**
 * Whether the task has an occurrence to pass over: it repeats, is still to do,
 * and is due on a day. A one-off has no next day to move on to, and a done
 * occurrence was not skipped.
 *
 * **A habit only ever rests today** (HAB-32). Its rule comes round every day, so
 * the day it moves on to after a skip is tomorrow, and passing that over would
 * store a rest for a day nobody has reached yet: the next day would arrive
 * already resting, having asked nothing of the habit and never having been
 * passed over on purpose. So a habit can skip only while the day it is due on
 * is today — which also leaves a rule still to start alone, nothing being asked
 * of it yet. A rule with gaps in it has somewhere further to go, and skipping
 * again passes over its next occurrence too: a Monday task skipped twice is away
 * for two Mondays (RPT-35).
 */
export function canSkipOccurrence(task: Task, now: Date = new Date()): boolean {
  if (task.repeat === null || isDeleted(task) || isComplete(task, now)) {
    return false
  }

  const day = dueDay(task, now)
  if (day === null) {
    return false
  }

  return !repeatsEveryDay(task.repeat) || day === toLocalDay(now)
}

/**
 * Passes over the occurrence the task is due on, so it is due on the rule's next
 * day instead — without being done, so nothing is recorded or earned for it.
 * Skipping again passes over that one too, except on a habit, which rests today
 * and no further (`canSkipOccurrence`). Ticking the task off afterwards is
 * doing the occurrence in play after all (see `Task.skippedDays`).
 *
 * Returns a new task; the one passed in is never modified.
 */
export function skipOccurrence(task: Task, now: Date = new Date()): Task {
  const day = dueDay(task, now)
  if (!canSkipOccurrence(task, now) || day === null) {
    return task
  }

  return { ...task, skippedDays: [...task.skippedDays, day].sort() }
}

/** Whether today was passed over: what a habit's card asks before offering a skip, or the way back from one (HAB-31). */
export function isSkippedToday(task: Task, now: Date = new Date()): boolean {
  return task.skippedDays.includes(toLocalDay(now))
}

/**
 * Takes back a skip of today, so the task is due today again — a habit card's
 * way of undoing its own skip (HAB-31); the schedule panel's is picking the day
 * again (DUE-26). Nothing else recorded is touched: a skip of another day
 * stands. Returns the task itself when today was not skipped.
 */
export function unskipToday(task: Task, now: Date = new Date()): Task {
  const today = toLocalDay(now)
  if (!task.skippedDays.includes(today)) {
    return task
  }

  return { ...task, skippedDays: task.skippedDays.filter((day) => day !== today) }
}

/**
 * The exact moment the task is due, or null where there is no such moment: a
 * task with no day, or one due on a day with no hour to it (`dueTime`), which is
 * due some time that day rather than at a time.
 *
 * A repeating task's moment is its hour on the occurrence in play, so it moves
 * with the occurrence the way the day does: a daily 9:00 task is due at nine
 * every morning, without anything being stored or rolled over.
 */
export function dueMoment(task: Task, now: Date = new Date()): Date | null {
  if (task.dueTime === null) return null

  const day = dueDay(task, now)
  return day === null ? null : atLocalTime(day, task.dueTime)
}

/** A task whose hour has just come round, and the moment it was due at. */
export interface Reminder {
  readonly taskId: TaskId
  /** The title as it stands, so a task renamed since is named as it is now. */
  readonly title: string
  readonly at: Date
}

/**
 * The tasks whose due moment fell in the stretch just watched — after `since`,
 * up to and including `now` — and which are still to do. These are the ones
 * worth saying something about: an hour that has come round on a task nobody has
 * finished.
 *
 * The stretch is half-open at its start so that a moment is only ever reminded
 * of once, however often the clock is read: the tick that catches 9:00 carries
 * its own moment forward as the next `since`.
 *
 * Nothing is stored against the task. Which tasks these are is derived from the
 * clock and the tasks as they stand, so a task finished, deleted, moved or
 * renamed on another device is read as it is now rather than as it was when its
 * hour was set. A task due at an hour that went by while nothing was watching is
 * not here: the list it is in says it is still to do.
 *
 * Ordered by the moment they were due, earliest first.
 */
export function dueReminders(tasks: readonly Task[], since: Date, now: Date = new Date()): Reminder[] {
  return tasks
    .flatMap((task) => {
      if (isDeleted(task) || task.inactive || isComplete(task, now)) return []

      const at = dueMoment(task, now)
      if (at === null || at.getTime() <= since.getTime() || at.getTime() > now.getTime()) return []

      return [{ taskId: task.id, title: task.title, at }]
    })
    .sort((one, other) => one.at.getTime() - other.at.getTime())
}

/**
 * The reminders that still have something to say, read from the tasks as they
 * stand, and named as they are named now. One drops out once its task is done,
 * deleted or gone — a reminder saying to do something already done is worse
 * than none — so finishing the task on another device takes the notice away
 * here too, and a task renamed meanwhile is named afresh.
 *
 * The moment each was due is kept as it was: that is when the hour struck, and
 * moving the task's day afterwards does not unsay it. Order is kept.
 */
export function standingReminders(
  standing: readonly Reminder[],
  tasks: readonly Task[],
  now: Date = new Date(),
): Reminder[] {
  return standing.flatMap((reminder) => {
    const task = tasks.find((candidate) => candidate.id === reminder.taskId)
    if (task === undefined || isDeleted(task) || task.inactive || isComplete(task, now)) return []

    return [{ ...reminder, title: task.title }]
  })
}

/**
 * Past the moment it was wanted, and still not done: a day already gone, or —
 * where the task is due at an hour (`dueTime`) — that hour already struck. A
 * task due today at nine is late at ten rather than at midnight, which is the
 * whole point of having named the hour; one due today at six this evening is
 * not late all morning for having a day in common with it.
 *
 * Only a one-off is ever late. A repeating task comes round again, so one missed
 * is simply still to do, or waiting for its next day (DUE-11).
 */
export function isOverdue(task: Task, now: Date = new Date()): boolean {
  // Set aside, a task is late for nothing (TASK-76).
  if (task.inactive || task.repeat !== null) return false
  const due = dueDay(task, now)
  if (due === null || isComplete(task, now)) return false

  const at = dueMoment(task, now)
  return at === null ? due < toLocalDay(now) : at.getTime() < now.getTime()
}

/** The overdue tasks and everything else, the two runs a list is drawn in. */
export interface OverdueSplit {
  readonly overdue: readonly Task[]
  readonly rest: readonly Task[]
}

/**
 * The tasks split into the overdue ones and the rest, so a list can draw the
 * overdue under a heading of their own. Each run keeps the order it was given,
 * so tasks sorted by `sortForDisplay` — which already floats the overdue to the
 * top — stay sorted inside their run.
 *
 * Nothing is rewritten when the day turns: which run a task is in follows from
 * `now`, so a page left open moves a task that has just fallen behind on its
 * next render.
 */
export function splitOverdue(tasks: readonly Task[], now: Date = new Date()): OverdueSplit {
  return {
    overdue: tasks.filter((task) => isOverdue(task, now)),
    rest: tasks.filter((task) => !isOverdue(task, now)),
  }
}

/**
 * Whether the task belongs in the list for a period — Today, Week or Month —
 * the periods the progress bars count, a week running Monday to Sunday.
 *
 * To do, it belongs when it is due by the period's last day, overdue included —
 * a day missed does not let a task drop out of sight, and whatever is in Today
 * is in Week and Month too. A task with **no day at all** — no date and no rule —
 * is in Week and Month: nothing asks for it on a particular day, which leaves
 * every day of them as good as the next, and a task nobody is ever shown is a
 * task nobody ever does. Still to do, it is not in Today, which holds only what
 * has a day: Today is the day's own work, not the backlog.
 *
 * Done, it is in when it was due inside the period, whenever it was finished,
 * and when it was finished inside the period, whenever it was due — the day it
 * was finished is a day of the period's work too, as its bar counts it. So
 * ticking something off does not make it vanish: an overdue task finished today
 * stays in today's list, and one finished ahead of a later day, or with no day
 * at all, joins it. One finished ahead is on its own day as well.
 *
 * A repeating task is in on its occurrence in play, so a Friday task done last
 * week joins this one on Friday. One missed last week is in from Monday, on the
 * Friday it is now due (`dueDay`). One written since its rule last came round has no such occurrence,
 * and is in from the start on the day it is first due (`dueFirstOn`): a task
 * for the 31st written on the 12th is in this month's list.
 */
export function isInPeriod(task: Task, period: Period, now: Date = new Date()): boolean {
  // Set aside, a task belongs to no period, done or not (TASK-76).
  if (isDeleted(task) || task.inactive) {
    return false
  }

  const due = dueDay(task, now)
  const first = toLocalDay(periodRange(period, now).start)
  const last = lastDayOf(period, now)
  if (!isComplete(task, now)) {
    // No day and no rule: due by any day the period ends on, bar today.
    // A repeating task whose rule has not come round yet has a day — just not
    // one in play — and is in when that first day falls by the period's end.
    if (!hasDueDay(task)) return period !== 'today'
    const day = due ?? dueFirstOn(task, now)
    return day !== null && day <= last
  }

  if (due !== null && due >= first && due <= last) {
    return true
  }

  const finished = task.completedAt === null ? null : toLocalDay(new Date(task.completedAt))
  return finished !== null && finished >= first && finished <= last
}

/**
 * Whether the task belongs in Tomorrow's list: due tomorrow, done or not.
 *
 * Tomorrow is a look ahead, not a period still running, so it gathers nothing
 * up. Overdue is not in it — that is still today's to do — and nor is a task
 * with no day at all, which Week shows. A task finished ahead of its
 * day stays on its own day, as anywhere else.
 *
 * A repeating task is in when its occurrence in play falls tomorrow: one skipped
 * today, or one whose picked start day is tomorrow — and so is one written
 * since its rule last came round whose first day is tomorrow (`dueFirstOn`). A
 * daily task is not, its occurrence in play being today's — ticking it off in
 * Tomorrow would be doing today's.
 */
export function isDueTomorrow(task: Task, now: Date = new Date()): boolean {
  if (isDeleted(task) || task.inactive) return false

  const day = dueDay(task, now) ?? dueFirstOn(task, now)
  return day === tomorrowDueDay(now)
}

/** The day "Tomorrow" sets, and the day a task added to Tomorrow's list starts on. */
export function tomorrowDueDay(now: Date = new Date()): LocalDay {
  return offsetDay(toLocalDay(now), 1)
}

/**
 * The last day of the period `now` falls in — today, this Sunday, the end of
 * this month — and so the day a task added to that period's list starts on.
 */
export function lastDayOf(period: Period, now: Date = new Date()): LocalDay {
  return offsetDay(toLocalDay(periodRange(period, now).end), -1)
}

/**
 * The day "Next week" sets: the Sunday that closes next week. Weeks run Monday
 * to Sunday, as ./progress counts them, so from any day of this week — Sunday
 * included — it is the Sunday after the coming Monday.
 */
export function nextWeekDueDay(now: Date = new Date()): LocalDay {
  return offsetDay(lastDayOf('week', now), 7)
}
