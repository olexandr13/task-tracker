import type { TodayRules } from '../core'
import { isRecord } from './plainData'

/**
 * The saved shape of the rules dividing Today into blocks (LIST-30). Its own
 * version, apart from everything else's; bump it whenever the shape below
 * changes and migrate on load (STORE-5).
 */
export const TODAY_RULES_SCHEMA_VERSION = 1

/** The one document the rules are ever kept as, under this name. */
export const TODAY_RULES_RECORD = 'today'

export interface StoredTodayRules {
  version: number
  /** The name it is filed under, so it reads like the other settings (`firestore.rules`). */
  name: typeof TODAY_RULES_RECORD
  rules: {
    must: { overdue: boolean; highPriority: boolean; timed: boolean; lists: string[]; tags: string[] }
    spare: { lowPriority: boolean; lists: string[]; tags: string[] }
  }
}

export function toStoredTodayRules({ must, spare }: TodayRules): StoredTodayRules {
  return {
    version: TODAY_RULES_SCHEMA_VERSION,
    name: TODAY_RULES_RECORD,
    rules: {
      must: { ...must, lists: [...must.lists], tags: [...must.tags] },
      spare: { ...spare, lists: [...spare.lists], tags: [...spare.tags] },
    },
  }
}

function isNames(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((name) => typeof name === 'string')
}

/**
 * The saved rules, or null when they cannot be trusted — an unknown version, or
 * anything in them that is not what it should be. Unreadable reads as none set
 * (STORE-7), so Today is divided by the app's own.
 */
export function readTodayRules(data: unknown): TodayRules | null {
  if (!isRecord(data) || data.version !== TODAY_RULES_SCHEMA_VERSION || data.name !== TODAY_RULES_RECORD) return null
  if (!isRecord(data.rules)) return null
  const { must, spare } = data.rules
  if (!isRecord(must) || !isRecord(spare)) return null

  const { overdue, highPriority, timed } = must
  const { lowPriority } = spare
  if (typeof overdue !== 'boolean' || typeof highPriority !== 'boolean' || typeof timed !== 'boolean') return null
  if (typeof lowPriority !== 'boolean') return null
  if (!isNames(must.lists) || !isNames(must.tags) || !isNames(spare.lists) || !isNames(spare.tags)) return null

  return {
    must: { overdue, highPriority, timed, lists: must.lists, tags: must.tags },
    spare: { lowPriority, lists: spare.lists, tags: spare.tags },
  }
}
