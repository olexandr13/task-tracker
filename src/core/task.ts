/**
 * The rules of a task.
 *
 * This layer is pure TypeScript: no React, no browser APIs, no saving or loading.
 * Everything here is a pure function over plain data, so it stays testable and
 * reusable if the app ever grows a second front end. See CLAUDE.md.
 */

import {
  InvalidDayError,
  InvalidTimeOfDayError,
  isLocalDay,
  isLocalTime,
  offsetDay,
  toLocalDay,
  type LocalDay,
  type LocalTime,
} from './day'
// Type-only: ./list and ./goal read the task's rules, so nothing is imported back from them.
import type { GoalId } from './goal'
import type { ListId } from './list'
import type { Placement } from './placement'
import { DEFAULT_PRIORITY, type Priority } from './priority'
import {
  assertValidRepeat,
  countsForCurrentOccurrence,
  currentOccurrence,
  nextOccurrence,
  repeatsEveryDay,
  type Repeat,
} from './repeat'
import { createSubtask, isSubtaskComplete, reorderSubtasks, type Subtask, type SubtaskId } from './subtask'
import { currentEntries, type TimeEntry } from './timeLog'
import { normalizeTitle } from './title'

export type TaskId = string

export type TaskStatus = 'todo' | 'done'

export interface Task {
  readonly id: TaskId
  readonly title: string
  /**
   * Free text about the task, or `''` when there is none. Unlike a title, an
   * empty description is a fair thing to want — clearing one is ordinary — so
   * emptiness is spelled a single way rather than being split between `''` and
   * `null`, which would only invite one of them to be forgotten.
   */
  readonly description: string
  /**
   * The last thing that happened to the task. For a repeating task this is the
   * record of its most recent completion, not the answer to "is it done now" —
   * that answer is `isComplete`, which takes the current occurrence into account.
   */
  readonly status: TaskStatus
  /** ISO 8601 timestamp. */
  readonly createdAt: string
  /** ISO 8601 timestamp, or null while the task is still todo. */
  readonly completedAt: string | null
  /** A recurrence rule, or null for a task that happens once. */
  readonly repeat: Repeat | null
  /**
   * The local days a repeating task was done on, oldest first — its history,
   * which `completedAt` alone cannot be, since that holds only the latest one.
   * Kept in step with whether the task reads as done; see `settleHistory`. A
   * task that happens once needs no history and records none, but keeps what it
   * gathered while it repeated, should it repeat again.
   */
  readonly doneDays: readonly LocalDay[]
  /**
   * The local days of a repeating task's occurrences passed over without being
   * done, oldest first — see `skipOccurrence` in ./due. A skipped occurrence
   * hands the task on to its next one, so it is not due, overdue or counted on
   * that day. A day is passed over by being skipped outright, or by reopening a
   * task whose occurrence has gone by (`passOverMissedOccurrence`). Done wins:
   * an occurrence ticked off after all reads as done, and the day stays here
   * only so that taking the tick back passes it over again. Picking a day for
   * the task puts the days from it on back in play (`setStartDay`).
   * A habit holds none for a day still to come (`forgetRestsAhead`).
   */
  readonly skippedDays: readonly LocalDay[]
  /**
   * The local day a one-off is due, or null for one that has no day. Always null
   * on a repeating task: its rule is what says which days it falls on. See ./due.
   */
  readonly dueDate: LocalDay | null
  /**
   * The local days a one-off was put off on, oldest first, each once: its day
   * had come — today, or gone by — and it was moved to a day after today rather
   * than done. Moving a day still ahead of it is planning, not putting off, and
   * a day it is moved back to on the same day takes that day's put-off back. See
   * `setDueDate`. Like `doneDays`, what it gathered stays through a change of
   * shape, and only a one-off gathers any.
   */
  readonly putOffDays: readonly LocalDay[]
  /**
   * The local day picked for a repeating task, or null for one whose rule runs
   * from where it was written. The task is due on that day itself, and the rule
   * takes over again from the first of its days after it: a Monday task given a
   * Thursday is due the Thursday and then the Monday after, and a daily task
   * given next Monday starts there. The rule's days before it asked nothing of
   * the task. Always null on a one-off, which has a date of its own instead. See
   * `dueDay` in ./due, and `pickableDays` for which days can be picked.
   */
  readonly startDay: LocalDay | null
  /**
   * The time of day the task is due at, or null for one due on the day with no
   * hour to it — which is most of them. It reads the same way whichever shape
   * the task is: a one-off is due at it on its date, a repeating task at it on
   * whichever day its rule gives. A time needs a day to hang on, so it is always
   * null on a task that has neither a date nor a rule; see `setDueTime`.
   */
  readonly dueTime: LocalTime | null
  /**
   * The checklist, in the order it was written. Empty for a task that has no
   * parts worth naming — which is most of them. Ticking every part does not
   * finish the task: it clears the way for the task's own box, which is what
   * finishes it. What the list will not allow is a part left open under a task
   * already reading done, unless that part is optional (CHK-33); see
   * `reopenForOpenSubtasks`. The items are not tasks:
   * they never reach a period's count, and they have no trash of their own.
   * See ./subtask.
   */
  readonly subtasks: readonly Subtask[]
  /**
   * The tags the task carries, in the order they were put on it, each once
   * whatever its case. Empty for a task with none. See ./tag.
   */
  readonly tags: readonly string[]
  /**
   * The list the task is filed under, or null for one in no list — the Inbox.
   * One at a time, unlike tags: a list is where a task lives rather than
   * something it is about. Named by id, so renaming a list leaves its tasks
   * alone. See ./list.
   */
  readonly listId: ListId | null
  /**
   * The goal the task is done for, or null for one serving none. One at a time,
   * like a list, so a task counts once towards the one thing it brings closer.
   * Named by id, so renaming a goal leaves its tasks alone. See ./goal.
   */
  readonly goalId: GoalId | null
  /**
   * The points each completion of the task earns, or null for a task that earns
   * none — which is every task until it is given some. Only the amount for the
   * next completion lives here; what completions already earned is kept apart
   * from the task, so it outlives a change of amount and the task itself. See ./reward.
   */
  readonly reward: number | null
  /**
   * How much the task matters: normal for every task until it is given another.
   * Of the open tasks the high float to the top of their run — the overdue, or
   * the rest — and the low sink to its foot; see ./priority and `sortForDisplay`
   * in ./order.
   */
  readonly priority: Priority
  /**
   * Whether the task is set aside for now: not deleted, not done, just not
   * wanted at the moment. False for every task until it is marked. An inactive
   * task asks nothing of any day — it is in no period's list or count, never
   * overdue and never reminded of — yet stays in Tasks, its list, its tags and
   * its goal, faded, until it is made active again. See ./inactive.
   */
  readonly inactive: boolean
  /**
   * The minutes the task asks for, or null for a task that is not an amount of
   * time — which is most of them. Reaching it says the task is ready to be
   * ticked off; it never ticks it. See ./timeLog.
   */
  readonly timeGoal: number | null
  /**
   * The sessions logged against the task, oldest first. Under a repeating task
   * only those of the occurrence in play count; those gone by are kept a while
   * as history for the Balance page, and let go of once older. See ./timeLog.
   */
  readonly timeLog: readonly TimeEntry[]
  /**
   * ISO 8601 timestamp of when the task went to the trash, or null while it is
   * live. Deleting is reversible, so a deleted task is still a task — it is just
   * no longer part of the list, or of any period's count. See ./trash.
   */
  readonly deletedAt: string | null
  /**
   * Where the task sits in the list: lower comes first. Overdue tasks still
   * float above the rest and done ones sink below; this orders each band of the
   * tasks still to do. The done are ordered by `completedAt` instead, latest
   * first, so this says nothing about where one of them sits. See ./order.
   */
  readonly order: number
}

/**
 * `now` is injectable so tests stay deterministic, and so future rules that care
 * about time (streaks, daily quotas) have a seam to hook into.
 *
 * A task on its own is first in nothing: `appendTask` is what gives it its place
 * at the end of a list.
 */
export function createTask(title: string, repeat: Repeat | null = null, now: Date = new Date()): Task {
  const trimmed = normalizeTitle(title)

  if (repeat !== null) {
    assertValidRepeat(repeat)
  }

  return {
    id: crypto.randomUUID(),
    title: trimmed,
    description: '',
    status: 'todo',
    createdAt: now.toISOString(),
    completedAt: null,
    repeat,
    doneDays: [],
    skippedDays: [],
    dueDate: null,
    putOffDays: [],
    startDay: null,
    dueTime: null,
    subtasks: [],
    tags: [],
    listId: null,
    goalId: null,
    reward: null,
    priority: DEFAULT_PRIORITY,
    inactive: false,
    timeGoal: null,
    timeLog: [],
    deletedAt: null,
    order: 0,
  }
}

/**
 * A new task carrying what this one says — title, description, rule, due date
 * and hour, checklist, tags, list, goal, reward, priority, time goal — and none of what has happened
 * to it. It is not done, nor set aside (a copy is made to be done), its checklist is unticked, it has no time logged, a
 * repeating one has no history, it has never been put off, and it is not in the
 * trash: a copy is another go at the same thing, not a second record of the first.
 *
 * Its place in the list is the caller's to give, as with `createTask`; see
 * `insertTask` in ./order. Returns a new task; the one passed in is never modified.
 */
export function duplicateTask(task: Task, now: Date = new Date()): Task {
  const at = now.toISOString()

  return {
    ...task,
    id: crypto.randomUUID(),
    status: 'todo',
    createdAt: at,
    completedAt: null,
    doneDays: [],
    skippedDays: [],
    putOffDays: [],
    subtasks: task.subtasks.map((subtask) => ({ ...subtask, id: crypto.randomUUID(), createdAt: at, completedAt: null })),
    timeLog: [],
    inactive: false,
    deletedAt: null,
  }
}

/**
 * Changes the title and nothing else. The task keeps its id, its completion
 * record and its rule, so a rename stays a rename: nothing counting tasks or
 * deriving progress from them sees a different task afterwards.
 *
 * Returns a new task; the one passed in is never modified.
 */
export function renameTask(task: Task, title: string): Task {
  const trimmed = normalizeTitle(title)
  if (trimmed === task.title) {
    return task
  }

  return { ...task, title: trimmed }
}

/**
 * Writes the description, or clears it with an empty string. Like a rename this
 * changes one field and leaves the rest of the record alone, so a task that has
 * had something written about it is still the same task.
 *
 * Returns a new task; the one passed in is never modified.
 */
export function setDescription(task: Task, description: string): Task {
  // Trimming the ends and not the middle: the blank lines *between* paragraphs
  // are part of what was written, the ones around it are not.
  const trimmed = description.trim()
  if (trimmed === task.description) {
    return task
  }

  return { ...task, description: trimmed }
}

export function hasDescription(task: Task): boolean {
  return task.description.length > 0
}

/**
 * Ticking the task off, which a checklist with an open item on it **refuses**
 * (CHK-11): the parts are the task, so the box cannot speak past them. Ticking
 * the parts is what clears the way — all but the optional ones, which are not
 * waited for (CHK-33) — and the box is still what finishes the task
 * (CHK-9) — the list never finishes one on its own. Whoever asked is told
 * nothing here — the task simply comes back as it was, and saying so is the
 * screen's job.
 *
 * With no checklist, or with every item already ticked for the occurrence in
 * play, the box answers for the task as it always did.
 *
 * Returns a new task; the one passed in is never modified.
 */
export function completeTask(task: Task, now: Date = new Date()): Task {
  if (isComplete(task, now) || hasOpenSubtasks(task, now)) {
    return task
  }

  return settleHistory({ ...task, status: 'done', completedAt: now.toISOString() }, now)
}

/**
 * The inverse of completing: the task goes back to todo and forgets when it was
 * done. Its checklist is **left exactly as it was** (CHK-12) — a task whose
 * parts are all ticked while the task itself is not is the ordinary state of a
 * checklisted task, the one every one of them passes through on the way to
 * being finished, so reopening lands back in it rather than throwing away work
 * nobody undid. Un-ticking the task is not un-ticking one item of five, which
 * `setSubtaskDone` does and which leaves the other four alone (CHK-10).
 *
 * For a repeating task that undoes the occurrence in play, and where that
 * occurrence has gone by, hands the task on to the rule's next day rather than
 * back onto a day it can no longer do anything about (RPT-38).
 *
 * Returns a new task; the one passed in is never modified.
 */
export function uncompleteTask(task: Task, now: Date = new Date()): Task {
  if (!isComplete(task, now)) {
    return task
  }

  return reopen({ ...task, status: 'todo', completedAt: null }, now)
}

/**
 * Whether the task is done *as of `now`*. A task that happens once is simply
 * done or not. A repeating task is done when its last completion falls within
 * the occurrence currently in play, so a daily task ticked off yesterday reads
 * as todo again today without anything having to rewrite it at midnight.
 */
export function isComplete(task: Task, now: Date = new Date()): boolean {
  if (task.repeat === null) {
    return task.status === 'done'
  }

  if (task.completedAt === null) {
    return false
  }

  return countsForCurrentOccurrence(task.completedAt, task.repeat, now)
}

/**
 * Brings a repeating task's history into line with whether it reads as done:
 * while it is, the day its completion was stamped on is in the history; while
 * it is not, nothing from the occurrence in play is, so taking a tick back takes
 * its day back with it (RPT-11). Days from occurrences that have gone by are
 * never touched — they are what happened.
 *
 * Every rule that can finish or reopen a task ends here, so the history can
 * never disagree with the task's own box. Returns the task itself when there is
 * nothing to change.
 */
function settleHistory(task: Task, now: Date): Task {
  if (task.repeat === null) {
    return task
  }

  if (task.completedAt !== null && isComplete(task, now)) {
    const day = toLocalDay(new Date(task.completedAt))
    return task.doneDays.includes(day) ? task : { ...task, doneDays: [...task.doneDays, day].sort() }
  }

  const occurrence = toLocalDay(currentOccurrence(task.repeat, now))
  const kept = task.doneDays.filter((day) => day < occurrence)
  return kept.length === task.doneDays.length ? task : { ...task, doneDays: kept }
}

/**
 * What every way of reopening a task ends with: its history settled behind it,
 * and an occurrence that has gone by passed over rather than left sitting on a
 * day already missed.
 */
function reopen(task: Task, now: Date): Task {
  return passOverMissedOccurrence(settleHistory(task, now), now)
}

/**
 * Hands a reopened repeating task on to the rule's next day where the occurrence
 * in play has gone by, so taking a tick back cannot drop it onto a day that is
 * already missed (RPT-38). The day is only ever recorded, never taken away:
 * ticking the task off again does that occurrence after all (RPT-36).
 *
 * The three guards are what makes an occurrence missed — the occurrence has gone by, the task already existed on it,
 * and it was not passed over already — so nothing is ever skipped that was not.
 * A whole day is the measure here whatever hour the task is due at: an hour
 * struck is a task running late, not an occurrence there is no longer any point
 * doing. This writes the same record `skipOccurrence` there does; it cannot call
 * it, since ./due is the layer above this one.
 */
function passOverMissedOccurrence(task: Task, now: Date): Task {
  if (task.repeat === null) {
    return task
  }

  // A day picked stands in for the rule's own until the rule comes round after
  // it (`startDay`), so it is that day that has gone by.
  const natural = toLocalDay(currentOccurrence(task.repeat, now))
  const occurrence = task.startDay !== null && natural < task.startDay ? task.startDay : natural
  if (occurrence >= toLocalDay(now) || occurrence < toLocalDay(new Date(task.createdAt))) {
    return task
  }

  return task.skippedDays.includes(occurrence)
    ? task
    : { ...task, skippedDays: [...task.skippedDays, occurrence].sort() }
}

/**
 * Moves the task to the trash. Nothing else about it changes: a restored task
 * comes back exactly as it was, down to a repeating task's current occurrence.
 *
 * Returns a new task; the one passed in is never modified.
 */
export function deleteTask(task: Task, now: Date = new Date()): Task {
  if (isDeleted(task)) {
    return task
  }

  return { ...task, deletedAt: now.toISOString() }
}

/** Takes the task back out of the trash. Returns a new task; the one passed in is never modified. */
export function restoreTask(task: Task): Task {
  if (!isDeleted(task)) {
    return task
  }

  return { ...task, deletedAt: null }
}

export function isDeleted(task: Task): boolean {
  return task.deletedAt !== null
}

/**
 * Gives a task a recurrence rule, drops it, or swaps one for another.
 *
 * The completion record is kept, because how a task reads is derived from it:
 * a one-off ticked off this morning that becomes a daily task is still done
 * today. The one case that needs a hand is the reverse — a repeating task that
 * had already come round again would suddenly read as a finished one-off, since
 * its stored status is still the `done` of an occurrence that has passed. Its
 * checklist and its logged time need the same hand for the same reason: a tick
 * or a session from an occurrence that has gone by would harden into a permanent one.
 * A one-off counts every session it holds, so the sessions kept as history
 * (`keptEntries`) go too: the Balance page loses them rather than the goal
 * counting them.
 */
export function setRepeat(task: Task, repeat: Repeat | null, now: Date = new Date()): Task {
  if (repeat !== null) {
    assertValidRepeat(repeat)
  }

  if (repeat === null) {
    const subtasks = task.subtasks.map((subtask) => forgetStaleTick(subtask, task.repeat, now))
    const timeLog = currentEntries(task.timeLog, task.repeat, now)

    // The rule was the only thing giving this task days — a repeating task
    // carries no date of its own — so dropping it leaves the hour nothing to
    // fall on (`setDueTime`), and the hour goes with it.
    if (!isComplete(task, now)) {
      return { ...task, repeat: null, startDay: null, dueTime: null, status: 'todo', completedAt: null, subtasks, timeLog }
    }

    return { ...task, repeat: null, startDay: null, dueTime: null, subtasks, timeLog }
  }

  // The rule decides the days from here on, so a date set before it would only
  // be a second, disagreeing answer: a one-off's day goes rather than becoming
  // the day the rule starts on, which is a choice of its own (`setStartDay`). A
  // rule swapped for another keeps the day it starts on: what it comes round on
  // changed, not when it began. The hour stays through all of it: the rule gives
  // the task days to fall on, so "9:00" survives becoming a daily 9:00. A
  // completion that still stands under the new rule goes into the history, the
  // way ticking it off under the rule would have. A rule with gaps skipped ahead
  // and made daily is a habit, which rests today and no further (HAB-33).
  return forgetRestsAhead(settleHistory({ ...task, repeat, dueDate: null }, now), now)
}

/**
 * Lets go of the rests a habit holds for days still to come (HAB-33). A habit
 * rests today and no further (HAB-32), so a rest stored ahead of its day was
 * never a day passed over on purpose: it was left by skipping again before that
 * rule, by a device still running an app from before it, or by a rule with gaps
 * that was skipped ahead and then made daily. Kept, it would arrive with its day
 * reading as a rest nobody took. Rests up to today stand, and a task that is not
 * a habit keeps every skip it has: its rule has further occurrences to pass over
 * (RPT-35).
 *
 * Returns the task itself when there is nothing to let go.
 */
export function forgetRestsAhead(task: Task, now: Date = new Date()): Task {
  if (task.repeat === null || !repeatsEveryDay(task.repeat)) {
    return task
  }

  const today = toLocalDay(now)
  const skippedDays = task.skippedDays.filter((day) => day <= today)
  return skippedDays.length === task.skippedDays.length ? task : { ...task, skippedDays }
}

export class DueDateOnRepeatingTaskError extends Error {
  constructor() {
    super('A repeating task is due on the days its rule gives it, not on a date of its own.')
    this.name = 'DueDateOnRepeatingTaskError'
  }
}

/**
 * Gives a one-off the day it is due, moves it, or takes the day away with null.
 * A task finished early or late keeps its completion, so moving the date is
 * never a way to undo a tick.
 *
 * A task still to do whose day has come — today, or gone by — and is moved to a
 * day after today has been **put off**, and today joins `putOffDays`. Moving it
 * back to today or earlier on the same day takes that back, so a mis-click on
 * "Tomorrow" leaves nothing behind. Taking the date away is not putting it off:
 * the task then asks for no day at all, which is a different thing to say.
 *
 * Returns a new task; the one passed in is never modified.
 */
export function setDueDate(task: Task, dueDate: LocalDay | null, now: Date = new Date()): Task {
  if (dueDate !== null && !isLocalDay(dueDate)) {
    throw new InvalidDayError(dueDate)
  }

  if (dueDate === task.dueDate) {
    return task
  }

  if (dueDate !== null && task.repeat !== null) {
    throw new DueDateOnRepeatingTaskError()
  }

  // An hour hangs on a day (`setDueTime`). Reaching here with no date is a
  // one-off losing the only day it had — a repeating task's date is null
  // already, so it never gets this far — and its hour has nothing left to fall
  // on, so it goes too.
  const putOffDays = settlePutOff(task, dueDate, toLocalDay(now))
  return { ...task, dueDate, dueTime: dueDate === null ? null : task.dueTime, putOffDays }
}

/** Today added to the days the task was put off on, or taken back off them, as moving it to `dueDate` says. */
function settlePutOff(task: Task, dueDate: LocalDay | null, today: LocalDay): readonly LocalDay[] {
  if (dueDate === null || task.status === 'done') {
    return task.putOffDays
  }

  if (dueDate <= today) {
    return task.putOffDays.includes(today) ? task.putOffDays.filter((day) => day !== today) : task.putOffDays
  }

  const due = task.dueDate !== null && task.dueDate <= today
  return !due || task.putOffDays.includes(today) ? task.putOffDays : [...task.putOffDays, today].sort()
}

/** How many days the task was put off on (`putOffDays`): what its row reads as "Put off 3×". */
export function timesPutOff(task: Task): number {
  return task.putOffDays.length
}

export class StartDayOnOneOffError extends Error {
  constructor() {
    super('A task that happens once is due on a date of its own, not on a day a rule starts.')
    this.name = 'StartDayOnOneOffError'
  }
}

/**
 * Gives a repeating task the day picked for it, moves it, or lets it go with
 * null — where the rule runs from the day the task was written. The task is due
 * on that day, and the rule itself is untouched: a Monday task given a Thursday
 * is still a Monday task, due the Thursday and then the Monday after (see
 * `dueDay` in ./due). Whether a day may be picked at all is `scheduleOn`'s to
 * ask; this only writes it.
 *
 * A day picked is a day the owner wants the task due from, so an occurrence
 * passed over from that day on — skipped, or missed and reopened — is back in
 * play: a day skipped and then picked again is due again. Occurrences passed
 * over before it stay passed over, and letting the start go touches none of them.
 *
 * Returns a new task; the one passed in is never modified.
 */
export function setStartDay(task: Task, startDay: LocalDay | null): Task {
  if (startDay !== null && !isLocalDay(startDay)) {
    throw new InvalidDayError(startDay)
  }

  if (startDay !== null && task.repeat === null) {
    throw new StartDayOnOneOffError()
  }

  const skippedDays = startDay === null ? task.skippedDays : task.skippedDays.filter((day) => day < startDay)
  if (startDay === task.startDay && skippedDays.length === task.skippedDays.length) {
    return task
  }

  return { ...task, startDay, skippedDays }
}

/**
 * Gives the task the day picked for it, or takes it away with null: either way
 * the task is due on that day — a one-off as its date, a repeating task as the
 * occurrence in play, its rule carrying on after it (`setStartDay`). One day
 * picked, read by whichever of the two the task is, which is what the schedule
 * button offers.
 *
 * A repeating task takes only a day `pickableDays` holds; anything else leaves
 * it as it is.
 *
 * Returns a new task; the one passed in is never modified.
 */
export function scheduleOn(task: Task, day: LocalDay | null, now: Date = new Date()): Task {
  if (task.repeat === null) {
    return setDueDate(task, day, now)
  }

  if (day !== null && isLocalDay(day) && !isPickable(pickableDays(task, now), day)) {
    return task
  }

  return setStartDay(task, day)
}

/** The days that can be picked: from `first` to `last`, each end open where it is null. */
export interface PickableDays {
  readonly first: LocalDay | null
  readonly last: LocalDay | null
}

/**
 * The days that can be picked for the task now (DUE-27), or null where none can.
 *
 * Any day suits a one-off. A repeating task takes a day only for an occurrence
 * still to do: once it is done, a day picked could not tell a tick ahead of that
 * day from the tick of the occurrence before it. Then it is the rule's own days
 * that decide (`pickableDaysFor`), and a **habit** takes a day only until its
 * first one has gone by. Its rule asks for every day, so a later start would
 * read every day it had already been asked for as never asked — its misses
 * wiped (HAB-12) — and from then on it has a skip instead (HAB-31). Today counts
 * only once it is done, so a habit begun today can still start tomorrow.
 */
export function pickableDays(task: Task, now: Date = new Date()): PickableDays | null {
  if (task.repeat === null) {
    return pickableDaysFor(null, now)
  }

  if (isComplete(task, now)) {
    return null
  }

  if (repeatsEveryDay(task.repeat) && startedOn(task) < toLocalDay(now)) {
    return null
  }

  return pickableDaysFor(task.repeat, now)
}

/**
 * The days a task under this rule — or none — can be given, before anything has
 * happened to it: what the add row offers (DUE-6), and what `pickableDays`
 * narrows for a task that has a history.
 *
 * A one-off takes any day. A repeating task takes today or a later one, a day
 * gone by being one the rule has already come round over. A daily rule's day is
 * the day it starts, so any later day will do. Any other rule's day is the day
 * the occurrence in play is done instead of its own, so it reaches only as far
 * as the day before the rule comes round again: a Monday task on a Wednesday
 * moves to Wednesday up to Sunday. Further than that would be doing next
 * Monday's in its place, and a tick made before that Monday could not say which
 * of the two it was for — passing it over is what a skip is for (RPT-34).
 */
export function pickableDaysFor(repeat: Repeat | null, now: Date = new Date()): PickableDays {
  if (repeat === null) {
    return { first: null, last: null }
  }

  const today = toLocalDay(now)
  if (repeatsEveryDay(repeat)) {
    return { first: today, last: null }
  }

  const next = nextOccurrence(repeat, currentOccurrence(repeat, now))
  return { first: today, last: offsetDay(toLocalDay(next), -1) }
}

/** Whether a day is one of those that can be picked; never, where none can. */
export function isPickable(days: PickableDays | null, day: LocalDay): boolean {
  if (days === null) {
    return false
  }

  return (days.first === null || day >= days.first) && (days.last === null || day <= days.last)
}

/**
 * Whether the task falls on any day at all: a date of its own, or a rule that
 * gives it days. It is what a time of day needs to hang on — see `setDueTime`.
 */
export function hasDueDay(task: Task): boolean {
  return task.dueDate !== null || task.repeat !== null
}

export class DueTimeWithoutDayError extends Error {
  constructor() {
    super('A time of day needs a day to fall on: give the task a date or a repeat rule first.')
    this.name = 'DueTimeWithoutDayError'
  }
}

/**
 * Gives the task the hour it is due at, moves it, or takes it away with null.
 * The day is untouched: setting an hour never gives a task a date it did not
 * have, and moving the hour is not moving the day.
 *
 * An hour needs a day to fall on, since "09:00" on no day is due at no moment
 * at all — so a task with neither a date nor a rule refuses one. That also means
 * the hour leaves with the day: taking a one-off's date away, or a repeating
 * task's rule, takes the hour with it rather than leaving it behind to be
 * inherited by the next date picked.
 *
 * Returns a new task; the one passed in is never modified.
 */
export function setDueTime(task: Task, dueTime: LocalTime | null): Task {
  if (dueTime !== null && !isLocalTime(dueTime)) {
    throw new InvalidTimeOfDayError(dueTime)
  }

  if (dueTime === task.dueTime) {
    return task
  }

  if (dueTime !== null && !hasDueDay(task)) {
    throw new DueTimeWithoutDayError()
  }

  return { ...task, dueTime }
}

/**
 * The day the task's rule starts counting from: the day chosen for it, or the
 * day the task was written when none was. Occurrences before it are not the
 * task's to answer for — see `dueDay` in ./due and the Habits page in ./habit.
 */
export function startedOn(task: Task): LocalDay {
  return task.startDay ?? toLocalDay(new Date(task.createdAt))
}

/** Lets go of a tick that no longer counts, leaving live ones — and blanks — alone. */
function forgetStaleTick(subtask: Subtask, repeat: Repeat | null, now: Date): Subtask {
  if (subtask.completedAt === null || isSubtaskComplete(subtask, repeat, now)) {
    return subtask
  }

  return { ...subtask, completedAt: null }
}

export function isRepeating(task: Task): boolean {
  return task.repeat !== null
}

/**
 * Puts a task back to todo where its checklist has a part still to tick.
 *
 * This runs after every change to the list, and it works in **one direction
 * only**: a checklist can reopen a task and can never finish one. Ticking the
 * last part says the parts are done, not that the task is (CHK-9) — the last
 * word is the task's own box, which a full list lets through (CHK-11) and which
 * is where a completion is stamped, earned and undone. What the list cannot be
 * allowed to leave behind is a task reading done with a part still open: taking
 * a tick back (CHK-10), or giving something already finished another part
 * (CHK-13), reopens it, so the box's refusal never has to argue with a tick
 * that is already there.
 *
 * It settles the task and never the list, so unticking one item of five leaves
 * the other four alone. A task with no checklist, and one whose parts are all
 * ticked, are both left to their own box.
 */
function reopenForOpenSubtasks(task: Task, now: Date): Task {
  if (!isComplete(task, now) || !hasOpenSubtasks(task, now)) {
    return task
  }

  return reopen({ ...task, status: 'todo', completedAt: null }, now)
}

/**
 * Adds an item to the end of the checklist. The new item is not done, so a task
 * that was finished is not any more — you have just given it another part.
 *
 * Returns a new task; the one passed in is never modified.
 */
export function addSubtask(task: Task, title: string, now: Date = new Date()): Task {
  return insertSubtask(task, task.subtasks.length, title, now)
}

/**
 * Adds an item at `index`, pushing the ones from there down — the line opened
 * under an item. An index past either end is held to it. Reopens a finished
 * task, as ./addSubtask does.
 *
 * Returns a new task; the one passed in is never modified.
 */
export function insertSubtask(task: Task, index: number, title: string, now: Date = new Date()): Task {
  const at = Math.min(Math.max(index, 0), task.subtasks.length)
  const subtasks = [...task.subtasks.slice(0, at), createSubtask(title, now), ...task.subtasks.slice(at)]
  return reopenForOpenSubtasks({ ...task, subtasks }, now)
}

/**
 * Changes one item's title and nothing else — same id, same tick — so renaming
 * can neither finish a task nor reopen one.
 *
 * Returns a new task; the one passed in is never modified.
 */
export function renameSubtask(task: Task, subtaskId: SubtaskId, title: string): Task {
  const trimmed = normalizeTitle(title)
  const target = task.subtasks.find((subtask) => subtask.id === subtaskId)
  if (target === undefined || target.title === trimmed) {
    return task
  }

  return {
    ...task,
    subtasks: task.subtasks.map((subtask) => (subtask === target ? { ...subtask, title: trimmed } : subtask)),
  }
}

/**
 * Takes an item off the list. Removing the last one that was still open leaves
 * the task ready to be ticked off rather than ticking it off (CHK-14); emptying
 * the list altogether hands the decision back to the task's own box, which is
 * the only thing left to answer it.
 *
 * Returns a new task; the one passed in is never modified.
 */
export function removeSubtask(task: Task, subtaskId: SubtaskId, now: Date = new Date()): Task {
  const kept = task.subtasks.filter((subtask) => subtask.id !== subtaskId)
  if (kept.length === task.subtasks.length) {
    return task
  }

  return reopenForOpenSubtasks({ ...task, subtasks: kept }, now)
}

/**
 * Moves one item on the checklist to just before or just after another. The
 * rule is `reorderSubtasks` in ./subtask, and it is the one change to a
 * checklist that cannot change the task: the task is handed back untouched
 * where nothing moved, and never settled afresh where something did.
 *
 * Returns a new task; the one passed in is never modified.
 */
export function moveSubtask(task: Task, subtaskId: SubtaskId, targetId: SubtaskId, placement: Placement): Task {
  const subtasks = reorderSubtasks(task.subtasks, subtaskId, targetId, placement)
  return subtasks === task.subtasks ? task : { ...task, subtasks }
}

/**
 * Ticks one item, or unticks it. A tick never finishes the task, not even the
 * last one (CHK-9); an untick reopens a task that was reading done (CHK-10).
 *
 * Returns a new task; the one passed in is never modified.
 */
export function setSubtaskDone(
  task: Task,
  subtaskId: SubtaskId,
  done: boolean,
  now: Date = new Date(),
): Task {
  const target = task.subtasks.find((subtask) => subtask.id === subtaskId)
  if (target === undefined || isSubtaskComplete(target, task.repeat, now) === done) {
    return task
  }

  const subtasks = task.subtasks.map((subtask) =>
    subtask === target ? { ...subtask, completedAt: done ? now.toISOString() : null } : subtask,
  )

  return reopenForOpenSubtasks({ ...task, subtasks }, now)
}

/**
 * Makes one item optional, or asks for it again. Asking again for one left open
 * under a finished task reopens the task, as giving it another part does
 * (CHK-13); making the last open one optional clears the way for the task's own
 * box and, like a tick, never finishes the task (CHK-34).
 *
 * Returns a new task; the one passed in is never modified.
 */
export function setSubtaskOptional(
  task: Task,
  subtaskId: SubtaskId,
  optional: boolean,
  now: Date = new Date(),
): Task {
  const target = task.subtasks.find((subtask) => subtask.id === subtaskId)
  if (target === undefined || target.optional === optional) {
    return task
  }

  const subtasks = task.subtasks.map((subtask) => (subtask === target ? { ...subtask, optional } : subtask))
  return reopenForOpenSubtasks({ ...task, subtasks }, now)
}

/** How the checklist stands as of `now`, optional items included — what a row reads out as "2/5". */
export function countSubtasks(task: Task, now: Date = new Date()): { done: number; total: number } {
  return {
    done: task.subtasks.filter((subtask) => isSubtaskComplete(subtask, task.repeat, now)).length,
    total: task.subtasks.length,
  }
}

export function hasSubtasks(task: Task): boolean {
  return task.subtasks.length > 0
}

/** The items the task cannot be finished without: every one not marked optional (CHK-33). */
export function requiredSubtasks(task: Task): readonly Subtask[] {
  return task.subtasks.filter((subtask) => !subtask.optional)
}

/** The required items still to tick for the occurrence in play. */
export function openSubtasks(task: Task, now: Date = new Date()): readonly Subtask[] {
  return requiredSubtasks(task).filter((subtask) => !isSubtaskComplete(subtask, task.repeat, now))
}

/**
 * Whether the checklist still has a required item to tick for the occurrence in
 * play — which is what stops the task's own box from finishing it (CHK-11). A
 * task with no checklist, or an optional one, has nothing open and answers for
 * itself.
 *
 * Asked by `completeTask`, which refuses, and by the screen, which says so.
 * A repeating task starts each occurrence with every item open again (CHK-16),
 * so a daily routine is ticked item by item every day.
 */
export function hasOpenSubtasks(task: Task, now: Date = new Date()): boolean {
  return openSubtasks(task, now).length > 0
}

/**
 * Whether everything the checklist asks for is ticked, so the task is one click
 * from finished (CHK-32). A checklist asking for nothing, every item of it
 * optional, has nothing to have got through.
 */
export function isChecklistThrough(task: Task, now: Date = new Date()): boolean {
  return requiredSubtasks(task).length > 0 && !hasOpenSubtasks(task, now)
}
