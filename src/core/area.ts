/**
 * Areas of life: the parts a life is made of, named by the owner — Health,
 * Career, Family, whatever they are for them (AREA-1) — and drawn together as
 * a **wheel of life**: for today, this week or this month, how many tasks each
 * area has and how many of them are done (AREA-6), so an area the work never
 * reaches shows as the gap in the wheel.
 *
 * An area is **bound to tags**, as a Balance category is (./balance): it names
 * the tags whose tasks are its own, by name, and a task is put in an area the
 * way it is put anywhere else, by tagging it (AREA-9). A tag is given no form
 * of its own for it — no `#area:health` — so a tag already on a hundred tasks
 * puts them all in an area at once, an area can hold several (`#gym`, `#sleep`,
 * `#doctor`), and renaming an area touches no task.
 *
 * What belongs to a period, and what of it is done, is the progress bars'
 * count (./progress, PROG-4), taken area by area: a task counts whole in every
 * area it is in, since an area asks how much of its own work is done, not how
 * the work divides.
 *
 * The areas are kept in the owner's **order of priority**, the first the one
 * that matters most (AREA-14): the list, the wheel and its legend all go by it.
 *
 * Each has a **colour** (AREA-15): one the owner chose, or — left automatic —
 * the next of the wheel's hues no other area has chosen.
 */

import { ORDER_STEP, orderBetween } from './order'
import { summarize, type Period, type Progress } from './progress'
import { sameTag } from './tag'
import type { Task } from './task'

export type AreaId = string

export interface Area {
  readonly id: AreaId
  /** What it is called, as it was written: `Health`, `Family & friends`. */
  readonly name: string
  /** The tags whose tasks are this area's, each once, alphabetically. */
  readonly tags: readonly string[]
  /** ISO 8601 timestamp. */
  readonly createdAt: string
  /**
   * Where it sits in the order of priority (AREA-14): lower comes first. Its
   * own number rather than its place in an array, so records from two devices
   * merge one by one, as a list's and a goal's do.
   */
  readonly order: number
  /** The colour chosen for it, or null to take one automatically (AREA-15). */
  readonly color: AreaColor | null
}

/**
 * The wheel's hues, by name, in the order they are handed out (AREA-15). A
 * name rather than a place in a list, so what is saved survives the palette
 * being reordered; what each looks like is the screen's business.
 */
export const AREA_COLORS = ['blue', 'orange', 'teal', 'amber', 'pink', 'green', 'violet', 'red'] as const

export type AreaColor = (typeof AREA_COLORS)[number]

export function isAreaColor(value: unknown): value is AreaColor {
  return typeof value === 'string' && (AREA_COLORS as readonly string[]).includes(value)
}

/** As long a name as an area is given room for, on the wheel and in its row. */
export const MAX_AREA_NAME_LENGTH = 30

/**
 * The most areas there can be: as many as the wheel has room to name round its
 * rim. Past the eighth the colours come round again (the wheel has eight), the
 * spokes and the names telling neighbours of one colour apart.
 */
export const MAX_AREAS = 12

export class InvalidAreaError extends Error {
  constructor(name: string) {
    super(
      `"${name}" is not an area name: an area needs a name, on one line, of at most ${String(MAX_AREA_NAME_LENGTH)} characters.`,
    )
    this.name = 'InvalidAreaError'
  }
}

function squeezed(name: string): string {
  return name.trim().replace(/[ \t]+/gu, ' ')
}

/** Whether `name` can name an area: something other than space, on one line, short enough to read. */
export function isAreaName(name: string): boolean {
  const trimmed = squeezed(name)
  return trimmed.length > 0 && trimmed.length <= MAX_AREA_NAME_LENGTH && !/[\r\n]/u.test(trimmed)
}

/** The stored form of an area's name: trimmed, with the spaces inside it squeezed to one. */
export function normalizeAreaName(name: string): string {
  const normalized = squeezed(name)
  if (!isAreaName(normalized)) throw new InvalidAreaError(name)
  return normalized
}

/** An area of the given name, bound to no tag yet. `appendArea` is what puts it last among the others. */
export function createArea(name: string, now: Date = new Date()): Area {
  return { id: crypto.randomUUID(), name: normalizeAreaName(name), tags: [], createdAt: now.toISOString(), order: 0, color: null }
}

/** Adds an area last in the order of priority, where a new one goes (AREA-2). Returns a new list. */
export function appendArea(areas: readonly Area[], area: Area): Area[] {
  const order = areas.length === 0 ? 0 : Math.max(...areas.map((existing) => existing.order)) + ORDER_STEP
  return [...areas, { ...area, order }]
}

/** Whether there are as many areas as there can be (AREA-2). */
export function isAreaLimitReached(areas: readonly Area[]): boolean {
  return areas.length >= MAX_AREAS
}

/** Whether any area is called this already, whatever its case — `except` aside, which is its own. */
export function isAreaNameTaken(areas: readonly Area[], name: string, except: AreaId | null = null): boolean {
  const wanted = squeezed(name).toLowerCase()
  return areas.some((area) => area.id !== except && area.name.toLowerCase() === wanted)
}

/** Renames an area. Returns a new area; the one passed in is never modified. */
export function renameArea(area: Area, name: string): Area {
  const renamed = normalizeAreaName(name)
  return renamed === area.name ? area : { ...area, name: renamed }
}

/** Gives an area a colour of its own, or null to take one automatically (AREA-15). Returns a new area. */
export function recolorArea(area: Area, color: AreaColor | null): Area {
  return area.color === color ? area : { ...area, color }
}

/**
 * The colour each area is drawn in, in the order given (AREA-15): its own
 * when chosen; otherwise the next hue, in the palette's order, that no area
 * has chosen and no automatic one before it has taken. Once every hue is
 * spoken for they come round again, as they must past the eighth area.
 */
export function areaColors(areas: readonly Area[]): AreaColor[] {
  const chosen = new Set(areas.flatMap((area) => (area.color === null ? [] : [area.color])))
  const free = AREA_COLORS.filter((color) => !chosen.has(color))
  let next = 0

  return areas.map((area) => {
    if (area.color !== null) return area.color
    const color = next < free.length ? free[next] : AREA_COLORS[(next - free.length) % AREA_COLORS.length]
    next += 1
    return color
  })
}

/**
 * Lower numbers first. Ties, which only a merge could produce, fall back to
 * age and then id, so the order is never left to chance.
 */
function compareAreas(a: Area, b: Area): number {
  if (a.order !== b.order) return a.order - b.order
  const made = a.createdAt.localeCompare(b.createdAt)
  return made === 0 ? a.id.localeCompare(b.id) : made
}

/** The areas in the order they are shown: the owner's order of priority (AREA-14). */
export function sortAreas(areas: readonly Area[]): Area[] {
  return [...areas].sort(compareAreas)
}

/**
 * Moves an area to where another is, as a dragged card lands (AREA-14): moved
 * down, it goes just after `overId`; moved up, just before. Only the moved area
 * changes — unless its new neighbours' numbers are too close to split, when
 * every area is numbered afresh, once, in the new order. An id that is not
 * there, or the area onto itself, changes nothing.
 *
 * Returns the areas in their new order; none passed in is modified.
 */
export function moveArea(areas: readonly Area[], id: AreaId, overId: AreaId): Area[] {
  const sorted = sortAreas(areas)
  const from = sorted.findIndex((area) => area.id === id)
  const to = sorted.findIndex((area) => area.id === overId)
  if (from === -1 || to === -1 || from === to) return sorted

  const moving = sorted[from]
  const rest = sorted.filter((area) => area.id !== id)
  const sequence = [...rest.slice(0, to), moving, ...rest.slice(to)]
  const order = orderBetween(sequence[to - 1]?.order, sequence[to + 1]?.order)
  if (order !== null) return sequence.map((area) => (area === moving ? { ...area, order } : area))

  return sequence.map((area, index) => {
    const renumbered = index * ORDER_STEP
    return area.order === renumbered ? area : { ...area, order: renumbered }
  })
}

export function findArea(areas: readonly Area[], id: AreaId): Area | null {
  return areas.find((area) => area.id === id) ?? null
}

/** Whether the task is the area's: it carries one of the tags bound to it, in any case (AREA-9). */
export function isInArea(task: Task, area: Area): boolean {
  return area.tags.some((tag) => task.tags.some((carried) => sameTag(carried, tag)))
}

/** Whether the task is in any of the areas. */
export function isInAnyArea(task: Task, areas: readonly Area[]): boolean {
  return areas.some((area) => isInArea(task, area))
}

export interface AreaProgress {
  readonly area: Area
  /** Its tasks belonging to the period, and of them the ones done (PROG-4). */
  readonly progress: Progress
}

/** How the period stands across the areas: each one's, and the work in none of them. */
export interface WheelOfLife {
  /** Each area, in the order given. */
  readonly areas: readonly AreaProgress[]
  /** The period's tasks in any of the areas, each once however many it is in (AREA-7). */
  readonly inAreas: Progress
  /** The period's tasks that are in no area (AREA-8). */
  readonly outside: Progress
}

/**
 * The wheel of life for a period (AREA-6): every area with the tasks of its own
 * that belong to the period and how many of them are done, counted as the
 * progress bars count (PROG-4) — the trash and tasks set aside left out — all
 * of the areas' together, a task in two of them once (AREA-7), and what belongs
 * to the period in no area at all (AREA-8).
 */
export function wheelOfLife(areas: readonly Area[], tasks: readonly Task[], period: Period, now: Date = new Date()): WheelOfLife {
  return {
    areas: areas.map((area) => ({ area, progress: summarize(tasks.filter((task) => isInArea(task, area)), period, now) })),
    inAreas: summarize(tasks.filter((task) => isInAnyArea(task, areas)), period, now),
    outside: summarize(tasks.filter((task) => !isInAnyArea(task, areas)), period, now),
  }
}
