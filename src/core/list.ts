/**
 * Lists: the place a task is filed under.
 *
 * A list is **a record of its own**, and a task is in **one** of them or in
 * none. Being a record is what lets a list outlive its tasks — an empty list is
 * still somewhere to put the next thing — and, since a task names it by id
 * where a tag (./tag) is carried by name, lets it be renamed without every task
 * in it having to be rewritten. Being one
 * at a time is what makes a list a place rather than another label: tags say
 * what a task is about, a list says where it lives.
 *
 * A task in no list is in the **Inbox**, which is not a record and never needs
 * making: it is the absence of a list, so there is always somewhere a task can
 * be without a decision having been made about it.
 *
 * Not the lists written inside a description — those are ./descriptionLists.
 */

import { orderBetween } from './order'
import { isComplete, type Task } from './task'

export type ListId = string

/** Whose a list is, as the people it is shared with are told (LST-27). */
export interface ListOwner {
  /** The account the list and its tasks are kept in. */
  readonly id: string
  readonly email: string
  readonly name: string | null
}

export interface List {
  readonly id: ListId
  /**
   * What it is called, as it was written. Unlike a tag, a name here may hold
   * spaces and punctuation: a list is a place with a name, and "Reading list"
   * is a fair thing to call one.
   */
  readonly name: string
  /** ISO 8601 timestamp. */
  readonly createdAt: string
  /**
   * Where it sits among the lists: lower comes first. Its own number rather
   * than its place in an array, for the reason a task has one — so records from
   * two devices merge one by one. See ./order.
   */
  readonly order: number
  /**
   * Who else sees it, by email address (LST-27): lowercase, in the order they
   * were added, and none for a list kept to its account. Kept apart from the
   * list by its owner, and read back onto it, so a list is shared without being
   * rewritten (./listSharing).
   */
  readonly sharedWith: readonly string[]
  /**
   * Whose list it is when it is someone else's, shared with this account; null
   * for the account's own. Only its owner renames, deletes or shares it.
   */
  readonly sharedBy: ListOwner | null
  /**
   * Whom its owner is handing it to (LST-37): one of `sharedWith`, whose account
   * the list and its tasks move to the next time their app is open; null when it
   * is being handed to no one. Kept apart from the list, as `sharedWith` is.
   */
  readonly handingTo: string | null
  /**
   * The list it sits inside (LST-39), or null for one at the top. Only a list of
   * the same account's can hold it: one naming a list that is gone, kept by
   * someone else, or inside it in turn reads as being at the top (`parentOf`),
   * so two devices nesting lists into each other never lose either.
   */
  readonly parentId: ListId | null
}

/** The gap left between neighbours, as tasks have one (./order). */
const LIST_ORDER_STEP = 1024

/**
 * How many lists deep nesting goes (LST-40): a list, one inside it and one
 * inside that. Deeper would leave a phone's width little room for the name.
 */
export const MAX_LIST_DEPTH = 3

/** As long a name as a list is given room for on screen. */
export const MAX_LIST_NAME_LENGTH = 40

export class InvalidListNameError extends Error {
  constructor(name: string) {
    super(`"${name}" is not a list name: a list needs a name, on one line, of at most ${String(MAX_LIST_NAME_LENGTH)} characters.`)
    this.name = 'InvalidListNameError'
  }
}

/**
 * Whether `name` can name a list: something other than space, on one line, and
 * short enough to read. Anything else is allowed — the address names a list by
 * its id, never by its name, so no character has to be kept free.
 */
export function isListName(name: string): boolean {
  const trimmed = name.trim()
  return trimmed.length > 0 && trimmed.length <= MAX_LIST_NAME_LENGTH && !/[\r\n]/u.test(trimmed)
}

/** The stored form of a list name: trimmed, with the spaces inside it squeezed to one. */
export function normalizeListName(name: string): string {
  const trimmed = name.trim().replace(/\s+/gu, ' ')
  if (!isListName(trimmed)) {
    throw new InvalidListNameError(name)
  }

  return trimmed
}

/** Whether two names are the same list's. Case does not make another list, as with tags. */
export function sameListName(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase()
}

/**
 * A list of the given name. Its place among the others is the caller's to give:
 * `appendList` is what puts it at the end.
 */
export function createList(name: string, now: Date = new Date()): List {
  return {
    id: crypto.randomUUID(),
    name: normalizeListName(name),
    createdAt: now.toISOString(),
    order: 0,
    sharedWith: [],
    sharedBy: null,
    handingTo: null,
    parentId: null,
  }
}

/** Renames a list. Nothing about its tasks changes: they are in it by its id. */
export function renameList(list: List, name: string): List {
  const renamed = normalizeListName(name)
  return renamed === list.name ? list : { ...list, name: renamed }
}

/** Adds a list at the end of the ones there are. Returns a new array. */
export function appendList(lists: readonly List[], list: List): List[] {
  const order = lists.length === 0 ? 0 : Math.max(...lists.map((existing) => existing.order)) + LIST_ORDER_STEP

  return [...lists, { ...list, order }]
}

/** Whose a list is: null for the account's own, else its owner's account. */
function keeperOf(list: List): string | null {
  return list.sharedBy?.id ?? null
}

/** Siblings in the order they are shown: their own order, then age, then id, so two merged devices never leave it to chance. */
function bySiblingOrder(a: List, b: List): number {
  if (a.order !== b.order) return a.order - b.order
  if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? -1 : 1
  if (a.id === b.id) return 0
  return a.id < b.id ? -1 : 1
}

/**
 * The list `list` sits inside, or null when it is at the top (LST-39). A list
 * naming a parent that is gone, kept in another account, or inside `list`
 * itself reads as being at the top, so every list is always somewhere.
 */
export function parentOf(list: List, lists: readonly List[]): List | null {
  if (list.parentId === null) return null
  const parent = findList(lists, list.parentId)
  if (parent === null || keeperOf(parent) !== keeperOf(list)) return null

  // Up from the parent, never coming back round to the list itself.
  const seen = new Set<ListId>([list.id])
  for (let at: List | null = parent; at !== null; ) {
    if (seen.has(at.id)) return null
    seen.add(at.id)
    const above: List | null = at.parentId === null ? null : findList(lists, at.parentId)
    at = above !== null && keeperOf(above) === keeperOf(at) ? above : null
  }

  return parent
}

/** How deep a list sits: 0 at the top, 1 inside a list at the top, and so on. */
export function listDepth(list: List, lists: readonly List[]): number {
  let depth = 0
  for (let at = parentOf(list, lists); at !== null; at = parentOf(at, lists)) depth += 1
  return depth
}

/**
 * The lists in the order they are shown: the account's own before those shared
 * with it (LST-31), each followed by the lists inside it (LST-39), and siblings
 * in their own order. Returns a new array.
 */
export function sortLists(lists: readonly List[]): List[] {
  const children = new Map<ListId | null, List[]>()
  for (const list of lists) {
    const parent = parentOf(list, lists)?.id ?? null
    children.set(parent, [...(children.get(parent) ?? []), list])
  }

  const sorted: List[] = []
  const visit = (list: List) => {
    sorted.push(list)
    for (const child of [...(children.get(list.id) ?? [])].sort(bySiblingOrder)) visit(child)
  }
  const tops = [...(children.get(null) ?? [])].sort(bySiblingOrder)
  for (const top of tops.filter((list) => list.sharedBy === null)) visit(top)
  for (const top of tops.filter((list) => list.sharedBy !== null)) visit(top)
  return sorted
}

/** The ids of a list and of every list inside it, however deep. */
export function listAndNested(lists: readonly List[], id: ListId): Set<ListId> {
  const ids = new Set<ListId>([id])
  for (let grew = true; grew; ) {
    grew = false
    for (const list of lists) {
      const parent = parentOf(list, lists)
      if (parent !== null && ids.has(parent.id) && !ids.has(list.id)) {
        ids.add(list.id)
        grew = true
      }
    }
  }
  return ids
}

/** How many levels a list and what is inside it take up: 1 for a list with nothing inside. */
function heightOf(lists: readonly List[], id: ListId): number {
  const list = findList(lists, id)
  if (list === null) return 0
  const top = listDepth(list, lists)
  return Math.max(...[...listAndNested(lists, id)].map((nested) => {
    const found = findList(lists, nested)
    return found === null ? 0 : listDepth(found, lists) - top + 1
  }))
}

/**
 * The lists `id` can be put inside (LST-40), in the order they are shown: the
 * account's own, other than itself and the lists inside it, and only where it
 * and what is inside it still fit within `MAX_LIST_DEPTH`. None for a list
 * someone else shared: where it sits is its owner's to say.
 */
export function nestingChoices(lists: readonly List[], id: ListId): List[] {
  const list = findList(lists, id)
  if (list === null || list.sharedBy !== null) return []

  const inside = listAndNested(lists, id)
  const height = heightOf(lists, id)
  return sortLists(lists).filter(
    (parent) => parent.sharedBy === null && !inside.has(parent.id) && listDepth(parent, lists) + 1 + height <= MAX_LIST_DEPTH,
  )
}

/**
 * Puts a list inside another, or at the top with null (LST-40), last among the
 * lists already there. Its tasks and the lists inside it go with it, being in
 * it by its id. A parent `nestingChoices` does not offer changes nothing.
 *
 * Returns a new array; the one passed in is never modified.
 */
export function nestList(lists: readonly List[], id: ListId, parentId: ListId | null): List[] {
  const list = findList(lists, id)
  if (list === null) return [...lists]
  if (parentId !== null && !nestingChoices(lists, id).some((choice) => choice.id === parentId)) return [...lists]
  if (list.parentId === parentId) return [...lists]

  const order = Math.max(...lists.map((existing) => existing.order)) + LIST_ORDER_STEP
  return lists.map((existing) => (existing.id === id ? { ...existing, parentId, order } : existing))
}

/**
 * The lists sitting beside `list`, itself among them, in the order shown: inside
 * the same list, or at the top of the same account's lists. Only these does it
 * move among (LST-42).
 */
export function siblingsOf(lists: readonly List[], list: List): List[] {
  const parent = parentOf(list, lists)?.id ?? null
  return lists
    .filter((other) => keeperOf(other) === keeperOf(list) && (parentOf(other, lists)?.id ?? null) === parent)
    .sort(bySiblingOrder)
}

/**
 * Moves a list to where another beside it is, as a dragged row lands (LST-42):
 * moved down, it goes just after `overId`; moved up, just before. The lists
 * inside it go with it, being in it by its id. Only the moved list changes —
 * unless its new neighbours' numbers are too close to split, when the lists
 * beside it are numbered afresh, once, in the new order.
 *
 * Nothing changes for a list someone else shared, where it sits being its
 * owner's to say, nor for one moved onto itself or onto a list not beside it:
 * putting a list inside another is `nestList`'s.
 *
 * Returns a new array; the one passed in is never modified.
 */
export function moveList(lists: readonly List[], id: ListId, overId: ListId): List[] {
  const list = findList(lists, id)
  if (list === null || list.sharedBy !== null || id === overId) return [...lists]

  const siblings = siblingsOf(lists, list)
  const from = siblings.findIndex((sibling) => sibling.id === id)
  const to = siblings.findIndex((sibling) => sibling.id === overId)
  if (to === -1 || from === to) return [...lists]

  const rest = siblings.filter((sibling) => sibling.id !== id)
  const sequence = [...rest.slice(0, to), list, ...rest.slice(to)]
  const order = orderBetween(sequence[to - 1]?.order, sequence[to + 1]?.order)
  const orders = new Map<ListId, number>(
    order !== null ? [[id, order]] : sequence.map((sibling, index) => [sibling.id, index * LIST_ORDER_STEP]),
  )

  return lists.map((existing) => {
    const moved = orders.get(existing.id)
    return moved === undefined || moved === existing.order ? existing : { ...existing, order: moved }
  })
}

/**
 * Takes a list away (LST-19), the lists inside it moving up into whatever held
 * it, so deleting a list never takes another with it.
 *
 * Returns a new array; the one passed in is never modified.
 */
export function removeList(lists: readonly List[], id: ListId): List[] {
  const list = findList(lists, id)
  if (list === null) return [...lists]

  const above = parentOf(list, lists)?.id ?? null
  return lists
    .filter((existing) => existing.id !== id)
    .map((existing) => (existing.parentId === id ? { ...existing, parentId: above } : existing))
}

export function findList(lists: readonly List[], id: ListId): List | null {
  return lists.find((list) => list.id === id) ?? null
}

/**
 * Whether any of the account's own lists is called this already, whatever its
 * case — `except` aside, which is its own. A list someone else shared is named
 * by them, and may share a name with one of these (LST-31).
 */
export function isNameTaken(lists: readonly List[], name: string, except: ListId | null = null): boolean {
  const trimmed = name.trim().replace(/\s+/gu, ' ')
  return lists.some((list) => list.id !== except && list.sharedBy === null && sameListName(list.name, trimmed))
}

/**
 * The list the task is in, or null for the Inbox.
 *
 * A task naming a list that is not among `lists` reads as being in the Inbox: a
 * list deleted on another device leaves its tasks somewhere real rather than
 * nowhere, so nothing is ever out of reach of every view at once.
 */
export function listOf(task: Task, lists: readonly List[]): List | null {
  return task.listId === null ? null : findList(lists, task.listId)
}

/** Whether the task is in this very list. */
export function isInList(task: Task, id: ListId): boolean {
  return task.listId === id
}

/**
 * Whether the task is in this list or in one inside it (LST-41): what a list's
 * view shows and its count counts, so a list holding others gathers their work.
 */
export function isInListOrNested(task: Task, id: ListId, lists: readonly List[]): boolean {
  return task.listId !== null && listAndNested(lists, id).has(task.listId)
}

/** Whether the task is in no list: filed nowhere, or in a list that is gone. */
export function isInInbox(task: Task, lists: readonly List[]): boolean {
  return listOf(task, lists) === null
}

/**
 * Moves the task to a list, or to the Inbox with null. Nothing else about it
 * changes: a task is the same task wherever it is filed.
 *
 * Returns a new task; the one passed in is never modified.
 */
export function moveToList(task: Task, id: ListId | null): Task {
  return task.listId === id ? task : { ...task, listId: id }
}

/**
 * Empties a list: every task in it goes back to the Inbox, tasks in the trash
 * too, so restoring one never files it under a list that has gone. The tasks
 * themselves stay. Tasks elsewhere are handed back as they were.
 *
 * Returns a new array; the one passed in is never modified.
 */
export function clearList(tasks: readonly Task[], id: ListId): Task[] {
  return tasks.map((task) => (isInList(task, id) ? moveToList(task, null) : task))
}

export interface ListSummary {
  readonly list: List
  /** How many of the tasks in it, or in the lists inside it, are still to do. */
  readonly open: number
  /** How deep it sits (LST-39): 0 at the top. */
  readonly depth: number
}

/**
 * Every list, in the order they are shown, with how many of its tasks — and of
 * the tasks in the lists inside it (LST-41) — are still to do as of `now` — a repeating one for its current occurrence. Pass live
 * tasks: what is in the trash is not what a list is holding.
 */
export function summarizeLists(
  lists: readonly List[],
  tasks: readonly Task[],
  now: Date = new Date(),
): ListSummary[] {
  return sortLists(lists).map((list) => {
    const ids = listAndNested(lists, list.id)
    return {
      list,
      open: tasks.filter((task) => task.listId !== null && ids.has(task.listId) && !isComplete(task, now)).length,
      depth: listDepth(list, lists),
    }
  })
}

/** How many tasks in the Inbox are still to do, counted as `summarizeLists` counts a list's. */
export function countInboxOpen(tasks: readonly Task[], lists: readonly List[], now: Date = new Date()): number {
  return tasks.filter((task) => isInInbox(task, lists) && !isComplete(task, now)).length
}
