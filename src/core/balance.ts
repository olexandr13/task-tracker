/**
 * Where the time went: logged time divided between categories the owner names
 * themselves — Work, Chores, Rest, any number of them — so a day spent all on
 * one of them shows as that (BAL-1).
 *
 * A category is **bound to tags** that already exist, and holds nothing else of
 * its own: a task's logged time counts toward a category when the task carries
 * one of its tags. So a task is put in a category the way it is put anywhere
 * else, by tagging it, and a category never has to be chosen on the task.
 *
 * A category keeps the tags **by name**, as a task does (./tag), so renaming or
 * deleting a tag is written through to the categories the same way it is
 * written through to the tasks.
 *
 * The totals come from every session a task keeps, not only those counting for
 * its occurrence: a daily walk logged on Monday is still Monday's rest on
 * Wednesday. How long sessions are kept is ./timeLog's (`TIME_HISTORY_DAYS`).
 *
 * Time can also be logged **straight to a category**, with no task behind it
 * (BAL-14): an evening's reading logged to Rest. Such sessions are the
 * category's own, kept on it the way a task keeps its sessions, for as long as
 * the page can show them, and they count toward it whole.
 *
 * The tasks **completed** divide between the categories the same way (BAL-17):
 * a completion counts as one, where time counts its seconds, so the two charts
 * are worked out by the same tally.
 */

import { offsetDay, startOfLocalDay, toLocalDay, type LocalDay } from './day'
import { ORDER_STEP, orderBetween } from './order'
import { periodRange, type Period } from './progress'
import { distinctTags, normalizeTag, sameTag } from './tag'
import type { Task } from './task'
import {
  changedEntry,
  historyEntries,
  minutesEntry,
  secondsEntry,
  type TimeEntry,
  type TimeEntryChange,
  type TimeEntryId,
} from './timeLog'

export type CategoryId = string

export interface Category {
  readonly id: CategoryId
  /** What it is called, as it was written: `Work`, `Rest`. */
  readonly name: string
  /** The tags whose tasks' time counts toward it, each once, alphabetically. */
  readonly tags: readonly string[]
  /**
   * Sessions logged straight to it, with no task behind them (BAL-14), oldest
   * first: only those recent enough for the page to show (`historyEntries`).
   */
  readonly timeLog: readonly TimeEntry[]
  /** ISO 8601 timestamp. */
  readonly createdAt: string
  /**
   * Where it sits among the others (BAL-20): lower comes first. Its own number
   * rather than its place in an array, so records from two devices merge one by
   * one, as an area's do.
   */
  readonly order: number
}

/** As long a name as a category is given room for on screen. */
export const MAX_CATEGORY_NAME_LENGTH = 40

/**
 * The most categories there can be: one for each colour the chart has, so no
 * two are ever told apart by a colour made up on the spot (BAL-7).
 */
export const MAX_CATEGORIES = 8

export class InvalidCategoryError extends Error {
  constructor(name: string) {
    super(
      `"${name}" is not a category name: a category needs a name, on one line, of at most ${String(MAX_CATEGORY_NAME_LENGTH)} characters.`,
    )
    this.name = 'InvalidCategoryError'
  }
}

function squeezed(name: string): string {
  return name.trim().replace(/\s+/gu, ' ')
}

/** Whether `name` can name a category: something other than space, on one line, short enough to read. */
export function isCategoryName(name: string): boolean {
  const trimmed = name.trim()
  return trimmed.length > 0 && trimmed.length <= MAX_CATEGORY_NAME_LENGTH && !/[\r\n]/u.test(trimmed)
}

/** The stored form of a category's name: trimmed, with the spaces inside it squeezed to one. */
export function normalizeCategoryName(name: string): string {
  const normalized = squeezed(name)
  if (!isCategoryName(normalized)) throw new InvalidCategoryError(name)
  return normalized
}

/** Whether there are as many categories as there can be (BAL-7). */
export function isCategoryLimitReached(categories: readonly Category[]): boolean {
  return categories.length >= MAX_CATEGORIES
}

/**
 * A category of the given name, bound to no tag yet and with no time logged to
 * it. `appendCategory` is what puts it last among the others.
 */
export function createCategory(name: string, now: Date = new Date()): Category {
  return { id: crypto.randomUUID(), name: normalizeCategoryName(name), tags: [], timeLog: [], createdAt: now.toISOString(), order: 0 }
}

/** Adds a category last, where a new one goes (BAL-7). Returns a new list. */
export function appendCategory(categories: readonly Category[], category: Category): Category[] {
  const order = categories.length === 0 ? 0 : Math.max(...categories.map((existing) => existing.order)) + ORDER_STEP
  return [...categories, { ...category, order }]
}

/** Whether any category is called this already, whatever its case — `except` aside, which is its own. */
export function isCategoryNameTaken(
  categories: readonly Category[],
  name: string,
  except: CategoryId | null = null,
): boolean {
  const wanted = squeezed(name).toLowerCase()
  return categories.some((category) => category.id !== except && category.name.toLowerCase() === wanted)
}

/**
 * Renames a category. Returns a new category; the one passed in is never
 * modified, and is handed back as it is when the name does not change.
 */
export function renameCategory(category: Category, name: string): Category {
  const renamed = normalizeCategoryName(name)
  return renamed === category.name ? category : { ...category, name: renamed }
}

/**
 * Whatever is bound to tags by name — a Balance category, an area of life
 * (./area) — so the binding is written once for all of them.
 */
export interface TagBound {
  /** The tags bound, each once, alphabetically. */
  readonly tags: readonly string[]
}

/**
 * Binds a tag to the category (or area), so every task carrying it counts
 * there. A name already known — `known` is every tag there is — keeps the
 * spelling it has there, as on a task (`addTag`). One bound to it already
 * is handed back as it is.
 */
export function bindTag<T extends TagBound>(bound: T, name: string, known: readonly string[] = []): T {
  const bare = normalizeTag(name)
  if (bound.tags.some((tag) => sameTag(tag, bare))) return bound

  const spelled = known.find((tag) => sameTag(tag, bare)) ?? bare
  return { ...bound, tags: distinctTags([...bound.tags, spelled]) }
}

/** Unbinds a tag, whatever case it is named in. One without it is handed back as it is. */
export function unbindTag<T extends TagBound>(bound: T, name: string): T {
  const kept = bound.tags.filter((tag) => !sameTag(tag, name))
  return kept.length === bound.tags.length ? bound : { ...bound, tags: kept }
}

/**
 * A tag renamed (TAG-24), written through to every category bound to it, which
 * stays bound under the new name (BAL-11) — or every area (AREA-12). One bound
 * to both names is left with the tag once. One without the tag is handed back
 * as it was, so only the ones that change are saved.
 */
export function renameTagInCategories<T extends TagBound>(categories: readonly T[], from: string, to: string): T[] {
  const name = normalizeTag(to)

  return categories.map((category) => {
    if (!category.tags.some((tag) => sameTag(tag, from))) return category
    return { ...category, tags: distinctTags(category.tags.map((tag) => (sameTag(tag, from) ? name : tag))) }
  })
}

/**
 * A tag deleted (TAG-22), unbound from every category bound to it (BAL-11), or
 * every area (AREA-12). One without the tag is handed back as it was.
 */
export function removeTagFromCategories<T extends TagBound>(categories: readonly T[], name: string): T[] {
  return categories.map((category) => unbindTag(category, name))
}

/** The older first, and then by id, so two merged devices never leave it to chance. */
function compareAge(a: Category, b: Category): number {
  const byAge = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  if (byAge !== 0) return byAge
  if (a.id === b.id) return 0
  return a.id < b.id ? -1 : 1
}

/**
 * The categories in the order they are shown: the one the owner dragged them
 * into (BAL-20). Two with the same number, which only a merge could produce,
 * go by age. Returns a new array.
 */
export function sortCategories(categories: readonly Category[]): Category[] {
  return [...categories].sort((a, b) => a.order - b.order || compareAge(a, b))
}

/**
 * Each category's place in the order they were made, from 0, wherever they have
 * been dragged since: what its colour goes by (BAL-6), so moving a category
 * never recolours the charts.
 */
export function categoryAges(categories: readonly Category[]): Map<CategoryId, number> {
  return new Map([...categories].sort(compareAge).map((category, index) => [category.id, index]))
}

/**
 * Moves a category to where another is, as a dragged card lands (BAL-20): moved
 * down, it goes just after `overId`; moved up, just before. Only the moved one
 * changes — unless its new neighbours' numbers are too close to split, when
 * every category is numbered afresh, once, in the new order. An id that is not
 * there, or the category onto itself, changes nothing.
 *
 * Returns the categories in their new order; none passed in is modified.
 */
export function moveCategory(categories: readonly Category[], id: CategoryId, overId: CategoryId): Category[] {
  const sorted = sortCategories(categories)
  const from = sorted.findIndex((category) => category.id === id)
  const to = sorted.findIndex((category) => category.id === overId)
  if (from === -1 || to === -1 || from === to) return sorted

  const moving = sorted[from]
  const rest = sorted.filter((category) => category.id !== id)
  const sequence = [...rest.slice(0, to), moving, ...rest.slice(to)]
  const order = orderBetween(sequence[to - 1]?.order, sequence[to + 1]?.order)
  if (order !== null) return sequence.map((category) => (category === moving ? { ...category, order } : category))

  return sequence.map((category, index) => {
    const renumbered = index * ORDER_STEP
    return category.order === renumbered ? category : { ...category, order: renumbered }
  })
}

export function findCategory(categories: readonly Category[], id: CategoryId): Category | null {
  return categories.find((category) => category.id === id) ?? null
}

/**
 * Logs a session of whole minutes straight to the category, with what it went
 * on when that is said (BAL-14). Sessions too old for any period the page shows
 * are let go of as it is logged, as a task lets go of its history (TIME-8).
 *
 * Returns a new category; the one passed in is never modified.
 */
export function logCategoryTime(
  category: Category,
  minutes: number,
  now: Date = new Date(),
  comment: string | null = null,
): Category {
  return withEntry(category, minutesEntry(minutes, now, comment), now)
}

/**
 * Logs a session to the second straight to the category, as a timer ran it
 * (BAL-21), with what it went on when that is said.
 *
 * Returns a new category; the one passed in is never modified.
 */
export function logCategorySeconds(
  category: Category,
  seconds: number,
  now: Date = new Date(),
  comment: string | null = null,
): Category {
  return withEntry(category, secondsEntry(seconds, now, comment), now)
}

function withEntry(category: Category, entry: TimeEntry, now: Date): Category {
  return { ...category, timeLog: [...historyEntries(category.timeLog, now), entry] }
}

/**
 * Takes back a session logged straight to the category (BAL-15). One without
 * it is handed back as it is.
 *
 * Returns a new category; the one passed in is never modified.
 */
export function removeCategoryTime(category: Category, entryId: TimeEntryId): Category {
  const kept = category.timeLog.filter((entry) => entry.id !== entryId)
  return kept.length === category.timeLog.length ? category : { ...category, timeLog: kept }
}

/**
 * Changes how long a session logged straight to the category was and what it
 * went on, as a task's session is changed (BAL-15, TIME-24). One without it, or
 * nothing changed, hands back the category as it is.
 *
 * Returns a new category; the one passed in is never modified.
 */
export function changeCategoryTime(category: Category, entryId: TimeEntryId, change: TimeEntryChange): Category {
  const was = category.timeLog.find((entry) => entry.id === entryId)
  if (was === undefined) return category

  const changed = changedEntry(was, change)
  return changed === was
    ? category
    : { ...category, timeLog: category.timeLog.map((entry) => (entry === was ? changed : entry)) }
}

/**
 * The sessions logged straight to the category that the page still shows as of
 * `now`, the latest first (BAL-15): an older one counts in no period any more.
 */
export function recentCategoryTime(category: Category, now: Date = new Date()): TimeEntry[] {
  return historyEntries(category.timeLog, now).reverse()
}

export interface CategoryTotal {
  readonly category: Category
  /** The seconds logged toward it (`balanceTotals`), or the tasks completed (`completionTotals`). */
  readonly amount: number
}

/**
 * How a period or a day divides between the categories: in seconds logged
 * (BAL-3 to BAL-5), or in tasks completed (BAL-17).
 */
export interface BalanceTotals {
  /** Each category, in the order given, with the amount counted toward it. */
  readonly categories: readonly CategoryTotal[]
  /** The amount on tasks none of whose tags is bound to any category (BAL-5). */
  readonly other: number
  /** Everything counted, the categories and other added up (BAL-5). */
  readonly total: number
}

/** One day's share of a period, as `balanceByDay` hands them out. */
export interface DayBalance extends BalanceTotals {
  readonly day: LocalDay
}

/** What has been counted so far — seconds or completions: per category, other, and the total. */
interface Tally {
  readonly amounts: Map<CategoryId, number>
  other: number
  total: number
}

function emptyTally(categories: readonly Category[]): Tally {
  return { amounts: new Map(categories.map((category) => [category.id, 0])), other: 0, total: 0 }
}

function totalsOf(categories: readonly Category[], tally: Tally): BalanceTotals {
  return {
    categories: categories.map((category) => ({ category, amount: tally.amounts.get(category.id) ?? 0 })),
    other: tally.other,
    total: tally.total,
  }
}

/** The categories one of the task's tags is bound to, in the order given. */
function boundCategories(categories: readonly Category[], task: Pick<Task, 'tags'>): Category[] {
  return categories.filter((category) =>
    category.tags.some((tag) => task.tags.some((carried) => sameTag(carried, tag))),
  )
}

/** What the tasks can be filtered by (BAL-22): a category, or Other for the tasks bound to none. */
export type CategoryChoice = CategoryId | 'other'

/**
 * The categories worth filtering by: those bound to a tag, since one bound to
 * none has no tasks to show. In the order given.
 */
export function filterableCategories(categories: readonly Category[]): Category[] {
  return categories.filter((category) => category.tags.length > 0)
}

/**
 * The choices that still stand for something. A category deleted or left with
 * no tag — here or on another device — is let go of, and so is everything once
 * there is no category to filter by, so no filter is ever on with nothing on
 * screen to turn it off.
 */
export function standingChoices(
  categories: readonly Category[],
  chosen: readonly CategoryChoice[],
): readonly CategoryChoice[] {
  const offered = filterableCategories(categories)
  if (offered.length === 0) return []
  return chosen.filter((choice) => choice === 'other' || offered.some((category) => category.id === choice))
}

/**
 * Whether a filter shows the task (BAL-22): it is in **any** of the chosen
 * categories, or in none at all where Other is chosen. Nothing chosen shows
 * every task.
 */
export function isInChosenCategories(
  task: Pick<Task, 'tags'>,
  categories: readonly Category[],
  chosen: readonly CategoryChoice[],
): boolean {
  if (chosen.length === 0) return true
  const bound = boundCategories(categories, task)
  if (bound.length === 0) return chosen.includes('other')
  return bound.some((category) => chosen.includes(category.id))
}

/** The choices that would show any of these tasks (BAL-26): the categories they are in, and Other where one is in none. */
export function choicesWithTasks(
  tasks: readonly Pick<Task, 'tags'>[],
  categories: readonly Category[],
): ReadonlySet<CategoryChoice> {
  const held = new Set<CategoryChoice>()
  for (const task of tasks) {
    const bound = boundCategories(categories, task)
    if (bound.length === 0) held.add('other')
    for (const category of bound) held.add(category.id)
  }
  return held
}

/**
 * The tags a task added under a filter starts with (BAL-24): the tag of the one
 * category chosen, where it has only one. With several to pick from, none is
 * guessed.
 */
export function chosenCategoryTags(
  categories: readonly Category[],
  chosen: readonly CategoryChoice[],
): readonly string[] {
  if (chosen.length !== 1) return []
  const tags = categories.find((category) => category.id === chosen[0])?.tags ?? []
  return tags.length === 1 ? tags : []
}

/**
 * Counts a session's seconds, or a completion as one: divided evenly between
 * the categories its task is bound to (BAL-4, BAL-17), or as other when it is
 * bound to none (BAL-5). The pieces always add up to what was counted, so the
 * total is everything once.
 */
function count(tally: Tally, bound: readonly Category[], amount: number): void {
  tally.total += amount
  if (bound.length === 0) {
    tally.other += amount
    return
  }

  const share = amount / bound.length
  for (const category of bound) tally.amounts.set(category.id, (tally.amounts.get(category.id) ?? 0) + share)
}

/** Every local day of the period, in order. */
function periodDays(period: Period, now: Date): LocalDay[] {
  const { start, end } = periodRange(period, now)
  const days: LocalDay[] = []
  for (let day = toLocalDay(start); startOfLocalDay(day) < end; day = offsetDay(day, 1)) days.push(day)
  return days
}

/**
 * How the time logged in the period divides between the categories (BAL-3,
 * BAL-4, BAL-5, BAL-14). Every session every task keeps counts — tasks in the
 * trash too, and sessions from a repeating task's occurrences gone by — where
 * it was logged within the period. A task bound to more than one category has
 * its time divided evenly between them, so the categories and other add up to
 * the total; time on a task bound to none counts as other. A session logged
 * straight to a category counts toward it whole.
 */
export function balanceTotals(
  categories: readonly Category[],
  tasks: readonly Task[],
  period: Period,
  now: Date = new Date(),
): BalanceTotals {
  const { start, end } = periodRange(period, now)
  const tally = emptyTally(categories)

  for (const task of tasks) {
    const bound = boundCategories(categories, task)
    for (const entry of task.timeLog) {
      const at = new Date(entry.loggedAt)
      if (at >= start && at < end) count(tally, bound, entry.seconds)
    }
  }

  for (const category of categories) {
    for (const entry of category.timeLog) {
      const at = new Date(entry.loggedAt)
      if (at >= start && at < end) count(tally, [category], entry.seconds)
    }
  }

  return totalsOf(categories, tally)
}

/**
 * The period day by day (BAL-13): every local day in it, in order, those with
 * nothing logged too, each divided between the categories as the period is —
 * time logged straight to a category among it (BAL-14).
 */
export function balanceByDay(
  categories: readonly Category[],
  tasks: readonly Task[],
  period: Period,
  now: Date = new Date(),
): DayBalance[] {
  const days = periodDays(period, now)
  const tallies = new Map(days.map((day) => [day, emptyTally(categories)]))
  for (const task of tasks) {
    const bound = boundCategories(categories, task)
    for (const entry of task.timeLog) {
      const tally = tallies.get(toLocalDay(new Date(entry.loggedAt)))
      if (tally !== undefined) count(tally, bound, entry.seconds)
    }
  }

  for (const category of categories) {
    for (const entry of category.timeLog) {
      const tally = tallies.get(toLocalDay(new Date(entry.loggedAt)))
      if (tally !== undefined) count(tally, [category], entry.seconds)
    }
  }

  return days.map((day) => ({ day, ...totalsOf(categories, tallies.get(day) ?? emptyTally(categories)) }))
}

/** One session behind a piece of the chart, as `balanceSessions` lists them (BAL-16). */
export interface BalanceSession {
  readonly entry: TimeEntry
  /** The task it was logged on, or null for time logged straight to the category (BAL-14). */
  readonly task: Task | null
  /** What it counts toward the piece: the whole session, or its even share of it (BAL-4). */
  readonly seconds: number
  /** The other categories the session is divided with, in the order given; none when it counts whole. */
  readonly sharedWith: readonly Category[]
}

/**
 * The sessions behind one piece of the period's chart (BAL-16), the latest
 * first: those on tasks bound to the category — or, for null, those on tasks
 * bound to none, which are Other (BAL-5) — each with the part of it counted
 * there, and those logged straight to the category (BAL-14). They add up to
 * the piece, as the pieces add up to the total.
 */
export function balanceSessions(
  categories: readonly Category[],
  tasks: readonly Task[],
  categoryId: CategoryId | null,
  period: Period,
  now: Date = new Date(),
): BalanceSession[] {
  const { start, end } = periodRange(period, now)
  const inPeriod = (entry: TimeEntry) => {
    const at = new Date(entry.loggedAt)
    return at >= start && at < end
  }
  const sessions: BalanceSession[] = []

  for (const task of tasks) {
    const bound = boundCategories(categories, task)
    const counted = categoryId === null ? bound.length === 0 : bound.some((category) => category.id === categoryId)
    if (!counted) continue

    const sharedWith = bound.filter((category) => category.id !== categoryId)
    for (const entry of task.timeLog.filter(inPeriod)) {
      sessions.push({ entry, task, seconds: entry.seconds / Math.max(1, bound.length), sharedWith })
    }
  }

  const category = categoryId === null ? null : findCategory(categories, categoryId)
  for (const entry of category?.timeLog.filter(inPeriod) ?? []) {
    sessions.push({ entry, task: null, seconds: entry.seconds, sharedWith: [] })
  }

  return sessions.sort((a, b) => new Date(b.entry.loggedAt).getTime() - new Date(a.entry.loggedAt).getTime())
}

/**
 * The local days a task was completed on (BAL-17): a repeating task's are the
 * days it was done on (RPT-27), one each; a task that happens once was
 * completed once, on the day it was ticked off, or not at all while it is
 * still to do.
 */
function completionDays(task: Task): readonly LocalDay[] {
  if (task.repeat !== null) return task.doneDays
  return task.completedAt === null ? [] : [toLocalDay(new Date(task.completedAt))]
}

/**
 * How many tasks were completed in the period, divided between the categories
 * as their time is (BAL-17): each completion counts one, split evenly between
 * the categories its task is bound to (BAL-4), or other when it is bound to
 * none (BAL-5). A repeating task counts once for every day it was done on in
 * the period; a task in the trash still counts, until it is purged, as its time
 * does (BAL-3).
 */
export function completionTotals(
  categories: readonly Category[],
  tasks: readonly Task[],
  period: Period,
  now: Date = new Date(),
): BalanceTotals {
  const days = new Set(periodDays(period, now))
  const tally = emptyTally(categories)

  for (const task of tasks) {
    const bound = boundCategories(categories, task)
    for (const day of completionDays(task)) if (days.has(day)) count(tally, bound, 1)
  }

  return totalsOf(categories, tally)
}

/** The tasks completed in the period day by day (BAL-18): every local day in it, in order, those with none too. */
export function completionsByDay(
  categories: readonly Category[],
  tasks: readonly Task[],
  period: Period,
  now: Date = new Date(),
): DayBalance[] {
  const days = periodDays(period, now)
  const tallies = new Map(days.map((day) => [day, emptyTally(categories)]))

  for (const task of tasks) {
    const bound = boundCategories(categories, task)
    for (const day of completionDays(task)) {
      const tally = tallies.get(day)
      if (tally !== undefined) count(tally, bound, 1)
    }
  }

  return days.map((day) => ({ day, ...totalsOf(categories, tallies.get(day) ?? emptyTally(categories)) }))
}

/** One completion behind a piece of the tasks chart, as `balanceCompletions` lists them (BAL-19). */
export interface BalanceCompletion {
  readonly task: Task
  /** The local day it was completed on. */
  readonly day: LocalDay
  /** What it counts toward the piece: one, or its even share of one (BAL-17). */
  readonly amount: number
  /** The other categories it is divided with, in the order given; none when it counts whole. */
  readonly sharedWith: readonly Category[]
}

/**
 * The completions behind one piece of the period's tasks chart (BAL-19), the
 * latest day first: those of tasks bound to the category — or, for null, of
 * tasks bound to none, which are Other — each with the part of it counted
 * there. On one day, the tasks are in the order given. They add up to the
 * piece, as the pieces add up to the total.
 */
export function balanceCompletions(
  categories: readonly Category[],
  tasks: readonly Task[],
  categoryId: CategoryId | null,
  period: Period,
  now: Date = new Date(),
): BalanceCompletion[] {
  const days = new Set(periodDays(period, now))
  const completions: BalanceCompletion[] = []

  for (const task of tasks) {
    const bound = boundCategories(categories, task)
    const counted = categoryId === null ? bound.length === 0 : bound.some((category) => category.id === categoryId)
    if (!counted) continue

    const sharedWith = bound.filter((category) => category.id !== categoryId)
    for (const day of completionDays(task)) {
      if (days.has(day)) completions.push({ task, day, amount: 1 / Math.max(1, bound.length), sharedWith })
    }
  }

  // Sorted by day alone, and stably, so one day's tasks keep the order given.
  return completions.sort((a, b) => (a.day === b.day ? 0 : a.day < b.day ? 1 : -1))
}

/**
 * The share of the total each amount is, in whole percent, adding up to exactly
 * 100 when anything was counted (BAL-6): each is rounded down, and the points
 * left over go to the largest remainders, the earlier first on a tie. All 0
 * when nothing was counted.
 */
export function balanceShares(amounts: readonly number[], total: number): number[] {
  if (total <= 0) return amounts.map(() => 0)

  const exact = amounts.map((amount) => (amount / total) * 100)
  const shares = exact.map((share) => Math.floor(share))
  const left = 100 - shares.reduce((sum, share) => sum + share, 0)
  const byRemainder = exact
    .map((share, index) => ({ index, remainder: share - Math.floor(share) }))
    .sort((a, b) => b.remainder - a.remainder || a.index - b.index)
  for (const { index } of byRemainder.slice(0, Math.max(0, left))) shares[index] += 1

  return shares
}
