import { isAreaColor, isAreaName, isTagName, type Area } from '../core'
import { isRecord } from './plainData'

/**
 * The saved shape of an area of life (AREA-1). Its own version, apart from the
 * tags': an area names its tags rather than pointing at their records, as a
 * Balance category does (./categorySchema). Bump this whenever the shape below
 * changes, and upgrade on reading.
 *
 * - 1: id, name, tags, createdAt.
 * - 2: an `order` of priority (AREA-14). A version 1 area takes the moment it
 *   was made as its number, so the areas keep the order they were listed in —
 *   the order they were made — each worked out from its own record alone.
 * - 3: a `color` chosen for it, or null for automatic (AREA-15). An older area
 *   takes its colour automatically, as every area did before.
 */
export const AREA_SCHEMA_VERSION = 3

export interface StoredArea {
  version: number
  area: Area
}

export function toStoredArea(area: Area): StoredArea {
  return { version: AREA_SCHEMA_VERSION, area }
}

/**
 * A saved area in today's shape, or null when it can't be trusted — an unknown
 * version, or anything in it that is not what it should be. An area that
 * cannot be read is left unread rather than deleted, as a category is.
 */
export function readArea(data: unknown): Area | null {
  if (!isRecord(data) || (data.version !== 1 && data.version !== 2 && data.version !== AREA_SCHEMA_VERSION) || !isRecord(data.area)) {
    return null
  }

  const { id, name, tags, createdAt } = data.area
  const order = data.version === 1 ? new Date(String(createdAt)).getTime() : data.area.order
  const color = data.version === AREA_SCHEMA_VERSION ? data.area.color : null
  if (
    typeof id !== 'string' ||
    id === '' ||
    typeof name !== 'string' ||
    !isAreaName(name) ||
    !Array.isArray(tags) ||
    !tags.every((tag) => typeof tag === 'string' && isTagName(tag)) ||
    typeof createdAt !== 'string' ||
    Number.isNaN(new Date(createdAt).getTime()) ||
    typeof order !== 'number' ||
    !Number.isFinite(order) ||
    (color !== null && !isAreaColor(color))
  ) {
    return null
  }

  return { id, name, tags: tags as string[], createdAt, order, color }
}
