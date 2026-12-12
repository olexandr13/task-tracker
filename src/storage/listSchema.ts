import { isListName, type List } from '../core'
import { isRecord } from './plainData'

/**
 * The saved shape of a list. Its own version, apart from the tasks' and the
 * points': a list and a task have no reason to change shape together, and a
 * task names its list by id, so neither reaches into the other. Bump this
 * whenever the shape below changes, and upgrade on reading.
 *
 * - 1: id, name, createdAt, order.
 * - 2: and `parentId`, the list it sits inside (LST-39). A version 1 list is at the top.
 */
export const LIST_SCHEMA_VERSION = 2

/**
 * The list as its record keeps it. Who it is shared with, and whose it is when
 * someone else shared it, are kept apart from it (./shareSchema) and read back
 * onto it, so sharing never rewrites the list and never reaches its version.
 */
export type ListRecord = Pick<List, 'id' | 'name' | 'createdAt' | 'order' | 'parentId'>

export interface StoredList {
  version: number
  list: ListRecord
}

export function toStoredList({ id, name, createdAt, order, parentId }: List): StoredList {
  return { version: LIST_SCHEMA_VERSION, list: { id, name, createdAt, order, parentId } }
}

/**
 * A saved list in today's shape, or null when it can't be trusted — an unknown
 * version, or anything in it that is not what it should be. A list that cannot
 * be read is left unread rather than deleted, as a task is.
 */
export function readList(data: unknown): List | null {
  if (!isRecord(data) || (data.version !== 1 && data.version !== LIST_SCHEMA_VERSION) || !isRecord(data.list)) return null

  const { id, name, createdAt, order } = data.list
  const parentId = data.version === 1 ? null : data.list.parentId
  if (
    typeof id !== 'string' ||
    id === '' ||
    typeof name !== 'string' ||
    !isListName(name) ||
    typeof createdAt !== 'string' ||
    Number.isNaN(new Date(createdAt).getTime()) ||
    typeof order !== 'number' ||
    !Number.isFinite(order) ||
    (parentId !== null && (typeof parentId !== 'string' || parentId === '' || parentId === id))
  ) {
    return null
  }

  return { id, name, createdAt, order, sharedWith: [], sharedBy: null, handingTo: null, parentId }
}
