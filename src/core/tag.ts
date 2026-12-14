/**
 * Tags: short names a task carries, any number of them, so tasks that belong
 * together can be seen together wherever they are due.
 *
 * A task carries its tags **by name**, not by any id: the name is the tag, and
 * it is written on the tasks that carry it. Beside them each tag is also kept
 * as **a record of its own** (`Tag`), so a tag outlives its tasks — made on the
 * Tags page before any task has it, or left when the last task carrying it
 * loses it — and goes only when it is deleted. What a tag has of its own — its
 * colour (TAG-26) — is on that record, so giving it one changes no task.
 */

import type { Hue } from './hue'
import { isComplete, type Task } from './task'

/**
 * What a tag name may not hold: whitespace, which ends one where it is typed as
 * `#name`, and `\ / " # : * ? < > | ,`, which TickTick refuses as well. The
 * slash is kept free for tags nested under others, should they come.
 */
const NOT_IN_A_TAG = /[\s\\/"#:*?<>|,]/u

/** A `#` starting a word, and the name typed after it so far, up to the caret. */
const TYPED_TAG = /(?:^|\s)#([^\s\\/"#:*?<>|,]*)$/u

export type TagId = string

/**
 * A tag kept for its own sake, so it stays whether or not a task carries it.
 * Found by its name, whatever the case, rather than by its id — the id only
 * files the record. Two devices keeping the same tag at once leave two records
 * of one name, which read as one tag (`allTags`) and are deleted together.
 */
export interface Tag {
  readonly id: TagId
  /** Spelled as it was first given (TAG-4). */
  readonly name: string
  /** ISO 8601 timestamp. */
  readonly createdAt: string
  /** The colour it is drawn in, or null for none: a plain grey label (TAG-26). */
  readonly color: Hue | null
}

export class InvalidTagError extends Error {
  constructor(name: string) {
    super(`"${name}" is not a tag name: a tag is one word, without \\ / " # : * ? < > | or commas.`)
    this.name = 'InvalidTagError'
  }
}

/** Whether `name`, as it stands, can be a tag: one word, nothing it may not hold. */
export function isTagName(name: string): boolean {
  return name.length > 0 && !NOT_IN_A_TAG.test(name)
}

/**
 * The stored form of a tag name: trimmed, without the `#` it may be typed with,
 * and a name a tag can have.
 */
export function normalizeTag(name: string): string {
  const bare = name.trim().replace(/^#+/u, '')
  if (!isTagName(bare)) {
    throw new InvalidTagError(name)
  }

  return bare
}

/** A record keeping the tag of this name, with no colour (TAG-26). */
export function createTag(name: string, now: Date = new Date()): Tag {
  return { id: crypto.randomUUID(), name: normalizeTag(name), createdAt: now.toISOString(), color: null }
}

/**
 * Whether two names are the same tag. Case does not make another one: `Work`
 * and `work` are one tag, spelled the way it was first written.
 */
export function sameTag(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase()
}

export function hasTag(task: Task, name: string): boolean {
  return task.tags.some((tag) => sameTag(tag, name))
}

export function hasTags(task: Task): boolean {
  return task.tags.length > 0
}

/**
 * Puts a tag on the task, at the end of the ones it has. A name already known —
 * `known` is every tag there is — keeps the spelling it has there, so one tag is
 * never written two ways. A task that has the tag already is left as it is.
 *
 * Returns a new task; the one passed in is never modified.
 */
export function addTag(task: Task, name: string, known: readonly string[] = []): Task {
  const bare = normalizeTag(name)
  if (hasTag(task, bare)) {
    return task
  }

  const spelled = known.find((tag) => sameTag(tag, bare)) ?? bare
  return { ...task, tags: [...task.tags, spelled] }
}

/**
 * Takes a tag off the task, whatever case it is named in. Nothing else about the
 * task changes. Returns a new task; the one passed in is never modified.
 */
export function removeTag(task: Task, name: string): Task {
  const kept = task.tags.filter((tag) => !sameTag(tag, name))
  return kept.length === task.tags.length ? task : { ...task, tags: kept }
}

/**
 * Deletes a tag: takes it off every task carrying it, in the trash too, so
 * restoring one never brings it back. The tasks themselves stay. A task without
 * the tag is handed back as it was, so only the ones that carried it change.
 *
 * Returns a new list; the one passed in is never modified.
 */
export function deleteTag(tasks: readonly Task[], name: string): Task[] {
  return tasks.map((task) => removeTag(task, name))
}

/**
 * Renames a tag on every task carrying it, in the trash too, so restoring one
 * never brings the old name back (TAG-24). The tag keeps its place among the
 * task's tags, and nothing else about the task changes. A task carrying both
 * names — the new one is another tag it has, or a case of the old one — is left
 * with the tag once, where the first of them stood. A task without the tag is
 * handed back as it was, so only the ones that carried it are saved.
 *
 * Returns a new list; the one passed in is never modified.
 */
export function renameTag(tasks: readonly Task[], from: string, to: string): Task[] {
  const name = normalizeTag(to)

  return tasks.map((task) => {
    if (!hasTag(task, from)) return task

    const renamed = task.tags.map((tag) => (sameTag(tag, from) ? name : tag))
    const tags = renamed.filter((tag, index) => renamed.findIndex((other) => sameTag(other, tag)) === index)
    return { ...task, tags }
  })
}

/** The record of a tag, kept under a new name (TAG-24). A `#` typed in front is not part of it. */
export function renameKeptTag(tag: Tag, name: string): Tag {
  const renamed = normalizeTag(name)
  return renamed === tag.name ? tag : { ...tag, name: renamed }
}

/** The record of a tag, given a colour, or null for none (TAG-26). Returns a new tag. */
export function recolorKeptTag(tag: Tag, color: Hue | null): Tag {
  return tag.color === color ? tag : { ...tag, color }
}

/**
 * The colour each tag is drawn in, by its name in lower case (TAG-26); a tag
 * with none, or not kept yet, is not in it. Where one tag is kept twice — two
 * devices each making it — and the records disagree, the oldest coloured one
 * stands for both, so every device draws it alike.
 */
export function tagColors(saved: readonly Tag[]): ReadonlyMap<string, Hue> {
  const oldestFirst = [...saved].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))
  const colors = new Map<string, Hue>()

  for (const tag of oldestFirst) {
    const key = tag.name.toLowerCase()
    if (tag.color !== null && !colors.has(key)) colors.set(key, tag.color)
  }

  return colors
}

/** Every tag the tasks carry, once each, in alphabetical order. */
export function tagsInUse(tasks: readonly Task[]): string[] {
  return distinctTags(tasks.flatMap((task) => task.tags))
}

/**
 * Every tag there is, once each, in alphabetical order: the ones kept, whether
 * or not a task carries them, and any a task carries that is not kept yet — one
 * given a moment ago, say, before its record is written. A tag is spelled as
 * its record has it, however a task writes it (TAG-4).
 */
export function allTags(saved: readonly Tag[], tasks: readonly Task[]): string[] {
  return distinctTags([...saved.map((tag) => tag.name), ...unsavedTags(saved, tasks)])
}

/**
 * The tags the tasks carry that no record keeps, once each: what has to be kept
 * so that a tag stays when its last task loses it.
 */
export function unsavedTags(saved: readonly Tag[], tasks: readonly Task[]): string[] {
  return tagsInUse(tasks).filter((name) => !isTagSaved(saved, name))
}

/** Whether any record keeps the tag of this name, whatever its case. */
export function isTagSaved(saved: readonly Tag[], name: string): boolean {
  return saved.some((tag) => sameTag(tag.name, name))
}

export interface TagSummary {
  readonly name: string
  /** How many of the tasks carrying it are still to do. */
  readonly open: number
}

/**
 * The tags named, in the order given, each with how many of the tasks carrying
 * it are still to do as of `now` — a repeating one for its current occurrence.
 * A tag no task carries is there all the same, with nothing to do.
 */
export function summarizeTags(names: readonly string[], tasks: readonly Task[], now: Date = new Date()): TagSummary[] {
  return names.map((name) => ({
    name,
    open: tasks.filter((task) => hasTag(task, name) && !isComplete(task, now)).length,
  }))
}

/**
 * The names given, once each whatever their case, in alphabetical order. Where
 * one tag is written two ways — two devices each making it — the spelling that
 * sorts first stands for both.
 */
export function distinctTags(names: readonly string[]): string[] {
  const sorted = [...names].sort((a, b) => a.localeCompare(b))

  return sorted.filter((name, index) => sorted.findIndex((other) => sameTag(other, name)) === index)
}

/**
 * The tags matching what has been typed, best first: the tag of that very name,
 * then those starting with it, then those holding it anywhere. Case is ignored,
 * and nothing typed matches every tag. Within each, `tags` keeps its own order.
 */
export function matchTags(tags: readonly string[], query: string): string[] {
  const typed = query.toLowerCase()
  const rank = (tag: string) => {
    const name = tag.toLowerCase()
    if (name === typed) return 0
    return name.startsWith(typed) ? 1 : 2
  }

  return tags
    .filter((tag) => tag.toLowerCase().includes(typed))
    .map((tag, index) => ({ tag, index, rank: rank(tag) }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map(({ tag }) => tag)
}

export interface TagSuggestion {
  readonly name: string
  /** Whether choosing it makes a tag that no task carries yet. */
  readonly isNew: boolean
}

/**
 * What to offer for a tag being typed: the known tags matching it that the task
 * does not carry already, then — when what is typed is a tag name and no tag has
 * it — a new tag of that name.
 */
export function suggestTags(known: readonly string[], query: string, taken: readonly string[]): TagSuggestion[] {
  const free = known.filter((tag) => !taken.some((name) => sameTag(name, tag)))
  const matches = matchTags(free, query).map((name) => ({ name, isNew: false }))
  const isKnown = [...known, ...taken].some((tag) => sameTag(tag, query))

  return isTagName(query) && !isKnown ? [...matches, { name: query, isNew: true }] : matches
}

/**
 * The tag being typed at the end of `text` — what a line holds up to the caret —
 * or null when none is. A tag is typed as `#` at the start of a word and the
 * name after it, so `#` alone is a tag begun with nothing typed yet (`''`), and
 * a `#` inside a word, as in `C#`, is not one.
 */
export function typedTag(text: string): string | null {
  return TYPED_TAG.exec(text)?.[1] ?? null
}
