import { TODAY_BLOCKS } from '../core'
import { DEFAULT_VIEW_OPTIONS, type ViewOptions } from './viewOptionsRepository'
import { isRecord } from './plainData'

/**
 * The saved shape of the view options. Its own version, apart from the tasks'
 * and the quote's: how the views are shown has no reason to change shape with
 * either. Bump this whenever the shape below changes, and upgrade on reading.
 *
 * Version 1 was from before Today had blocks (LIST-28): which of them are folded
 * is read from it as each starts.
 */
export const VIEW_OPTIONS_SCHEMA_VERSION = 2

export interface StoredViewOptions {
  version: number
  options: ViewOptions
}

export function toStoredViewOptions(options: ViewOptions): StoredViewOptions {
  return { version: VIEW_OPTIONS_SCHEMA_VERSION, options }
}

/**
 * Saved options in today's shape, or null when they can't be trusted — an
 * unknown version, or anything in them that is not what it should be.
 */
export function readViewOptions(data: unknown): ViewOptions | null {
  if (!isRecord(data) || !isRecord(data.options)) return null
  if (data.version !== VIEW_OPTIONS_SCHEMA_VERSION && data.version !== 1) return null

  const { showDetails, foldedBlocks } = data.options
  if (typeof showDetails !== 'boolean') return null
  if (data.version === 1) return { ...DEFAULT_VIEW_OPTIONS, showDetails }
  if (!Array.isArray(foldedBlocks)) return null

  return { showDetails, foldedBlocks: TODAY_BLOCKS.filter((block) => foldedBlocks.includes(block)) }
}
