/**
 * Where a task sits in the list.
 *
 * Each task carries a number of its own rather than taking its place from where
 * it happens to fall in an array. Moving a task then rewrites that one task — it
 * takes a number between its new neighbours — so records from two devices could
 * still be merged one by one, the same reason ids are UUIDs. Numbers are handed
 * out with gaps, so there is room to move into.
 *
 * The number is only half of what the screen shows: overdue tasks float to the
 * top, then high priority before normal before low, and done ones sink to the
 * bottom (`sortForDisplay`). Each band of open tasks keeps this order inside it; the done are ordered by when
 * they were finished instead, so the number says nothing there.
 */

import { sinksWhenDone } from './completed'
import { isOverdue } from './due'
import type { Placement } from './placement'
import { comparePriority } from './priority'
import type { Task, TaskId } from './task'
import { TODAY_BLOCKS, todayBlockOf, type TodayPlan } from './todayBlocks'

/** The gap left between neighbours whenever numbers are handed out. */
export const ORDER_STEP = 1024

/**
 * Lower numbers first. Ties, which only a merge could produce, fall back to age
 * and then id, so the order is never left to chance.
 */
export function compareOrder(a: Task, b: Task): number {
  if (a.order !== b.order) return a.order - b.order
  if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? -1 : 1
  if (a.id === b.id) return 0
  return a.id < b.id ? -1 : 1
}

/** Returns a new list in order; the one passed in is never modified. */
export function sortByOrder(tasks: readonly Task[]): Task[] {
  return [...tasks].sort(compareOrder)
}

/**
 * The order a list draws: the overdue still to do first — the run a list heads
 * with **Overdue** (`splitOverdue`) — then the rest still to do, then done.
 * Inside each of the two open runs high priority comes first and low last, so an
 * overdue task of high priority leads the overdue rather than leaving its run.
 * Within each open band the stored order is kept. Sort is stable, so a priority
 * changed or a day turning overdue does not shuffle the others inside their band.
 *
 * Today is drawn in blocks, and gives the `plan` that says which task is in
 * which: the open tasks then go block by block, sorted as above inside each.
 *
 * The done are ordered by when they were finished, latest first: the last thing
 * ticked off leads them, so a list read from the top says what has just been
 * done rather than where the work once sat. Completing a task therefore sends it
 * to the head of the done run, not to wherever its number falls among them.
 *
 * With `repeatsStay`, a done repeating task does not sink: it keeps its place
 * among the tasks to do, by its priority and its number (`sinksWhenDone`).
 *
 * Returns a new list; the one passed in is never modified.
 */
export function sortForDisplay(
  tasks: readonly Task[],
  now: Date = new Date(),
  plan: TodayPlan | null = null,
  repeatsStay = false,
): Task[] {
  const blockAt = (task: Task) => (plan === null ? 0 : TODAY_BLOCKS.indexOf(todayBlockOf(task, plan, now)))

  return sortByOrder(tasks).sort((a, b) => {
    const aDone = sinksWhenDone(a, now, repeatsStay)
    const bDone = sinksWhenDone(b, now, repeatsStay)
    if (aDone !== bDone) return Number(aDone) - Number(bDone)
    if (aDone) return compareCompletion(a, b)

    const byBlock = blockAt(a) - blockAt(b)
    if (byBlock !== 0) return byBlock

    const aOverdue = isOverdue(a, now)
    const bOverdue = isOverdue(b, now)
    if (aOverdue !== bOverdue) return Number(bOverdue) - Number(aOverdue)

    return comparePriority(a, b)
  })
}

/**
 * Latest completion first. A done task with nothing saying when — one finished
 * before anything recorded the moment — comes last, and two stamped alike keep
 * the order they were given.
 *
 * A repeating task's stamp is its latest completion, which is the one that has
 * it reading as done, so it sits by that rather than by any earlier round.
 */
function compareCompletion(a: Task, b: Task): number {
  const first = finishedAt(a)
  const second = finishedAt(b)
  if (first === second) return 0
  return first > second ? -1 : 1
}

/** When a task was finished, or before everything when nothing says. */
function finishedAt(task: Task): number {
  if (task.completedAt === null) return -Infinity
  const at = Date.parse(task.completedAt)
  return Number.isNaN(at) ? -Infinity : at
}

/**
 * Adds a task at the end of the list. Trashed tasks count when finding the end,
 * so one restored later never lands on the number of a task added while it was
 * away.
 */
export function appendTask(tasks: readonly Task[], task: Task): Task[] {
  const order = tasks.length === 0 ? 0 : Math.max(...tasks.map((existing) => existing.order)) + ORDER_STEP

  return [...tasks, { ...task, order }]
}

/**
 * Adds a task just before or just after another — where a copy of a task goes.
 * The same as adding it at the end and moving it there, so it takes a number
 * between its neighbours by the same rule a move does. A target that is not in
 * the list leaves the task at the end.
 *
 * Returns a new list; the one passed in is never modified.
 */
export function insertTask(tasks: readonly Task[], task: Task, targetId: TaskId, placement: Placement): Task[] {
  return moveTask(appendTask(tasks, task), task.id, targetId, placement)
}

/**
 * Moves a task to just before or just after another. Only the moved task
 * changes — unless its new neighbours' numbers have grown too close to split,
 * in which case the whole list is numbered afresh, once, in its new order.
 *
 * Neighbours are found across every task, done and trashed ones included, so
 * the task lands next to its target in any view that shows the two of them.
 *
 * Returns a new list; the one passed in is never modified.
 */
export function moveTask(tasks: readonly Task[], id: TaskId, targetId: TaskId, placement: Placement): Task[] {
  const moving = tasks.find((task) => task.id === id)
  const rest = sortByOrder(tasks.filter((task) => task.id !== id))
  const at = rest.findIndex((task) => task.id === targetId)
  if (moving === undefined || at === -1) {
    return [...tasks]
  }

  const index = placement === 'before' ? at : at + 1
  const previous = index > 0 ? rest[index - 1] : undefined
  const next = index < rest.length ? rest[index] : undefined

  const alreadyThere =
    (previous === undefined || compareOrder(previous, moving) < 0) &&
    (next === undefined || compareOrder(moving, next) < 0)
  if (alreadyThere) {
    return [...tasks]
  }

  const order = orderBetween(previous?.order, next?.order)
  if (order !== null) {
    return tasks.map((task) => (task === moving ? { ...task, order } : task))
  }

  return renumber(tasks, [...rest.slice(0, index), moving, ...rest.slice(index)])
}

/**
 * A number strictly between two neighbours' — either missing at an end — or
 * null when halving has run out and the run wants numbering afresh. Shared by
 * everything that keeps an order of its own number (lists, goals, areas).
 */
export function orderBetween(low: number | undefined, high: number | undefined): number | null {
  if (low === undefined) return (high ?? 0) - ORDER_STEP
  if (high === undefined) return low + ORDER_STEP

  const middle = low + (high - low) / 2
  // A number equal to either neighbour would tie with it rather than sit between.
  return low < middle && middle < high ? middle : null
}

/** Hands out fresh, evenly spaced numbers in the given sequence, touching only tasks whose number changes. */
function renumber(tasks: readonly Task[], sequence: readonly Task[]): Task[] {
  const orders = new Map(sequence.map((task, index) => [task.id, index * ORDER_STEP]))

  return tasks.map((task) => {
    const order = orders.get(task.id) ?? task.order
    return order === task.order ? task : { ...task, order }
  })
}
