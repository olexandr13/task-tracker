/**
 * Which of a day's cases have been opened, and when the Drop is there for the
 * taking.
 *
 * Most of a day's keys are earned by finishing Today, a block at a time and
 * then all of it (CHST-2, CHST-34). The Drop's is a bonus that becomes available
 * at a random moment during the day — the account's own moment, so it is derived
 * from the day and the account rather than chosen per device. Monday has the
 * Haul as well, ready from midnight and only planned again on Tuesday (CHST-30).
 *
 * The random moment is deterministic: a hash of the day's date and the
 * account's id picks an hour and minute, so every device of the account agrees
 * on when the key arrives without anything being stored, and two accounts wait
 * for different moments (CHST-29). It falls between 06:00 and 21:59, so it
 * lands in waking hours.
 */

import { startOfLocalDay, toLocalDay, type LocalDay } from './day'
import { caseIdFor, type CaseSettings, type CaseSource } from './cases'
import type { RewardEntry } from './reward'
import type { Task } from './task'

/** The earliest the bonus key can arrive. */
export const KEY_HOUR_EARLIEST = 6

/** The latest the bonus key can arrive. */
export const KEY_HOUR_LATEST = 21

/** How a key comes: by finishing tasks, or at a random moment. */
export type KeyWay = 'clear' | 'daily'

/** Whether this case has already been opened today. */
export function isCaseOpened(source: CaseSource, entries: readonly RewardEntry[], now: Date = new Date()): boolean {
  const today = toLocalDay(now)
  const id = caseIdFor(source)
  return entries.some((entry) => entry.taskId === id && entry.day === today)
}

/**
 * The moment the bonus key becomes available on a given day for an account,
 * derived from the two so every device of the account agrees. Deterministic:
 * the same day and account always yield the same moment.
 */
export function dailyKeyTime(day: LocalDay, accountId: string): Date {
  const start = startOfLocalDay(day)
  const hash = hashText(`${day}/${accountId}`)

  // Pick an hour between KEY_HOUR_EARLIEST and KEY_HOUR_LATEST inclusive.
  const hourSpan = KEY_HOUR_LATEST - KEY_HOUR_EARLIEST + 1
  const hour = KEY_HOUR_EARLIEST + (hash % hourSpan)

  // Pick a minute from the remaining bits of the hash.
  const minute = Math.floor(hash / hourSpan) % 60

  return new Date(start.getFullYear(), start.getMonth(), start.getDate(), hour, minute)
}

/**
 * A deterministic hash of a string, 32 bits unsigned. Same input, same output —
 * that is what makes the random time agree across devices. FNV-1a, then
 * MurmurHash3's finalizer to mix the bits: tomorrow's date differs from
 * today's in its last character, and a plain rolling hash would only move the
 * moment on by an hour a day.
 */
function hashText(text: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193)
  }
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b)
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35)
  return (hash ^ (hash >>> 16)) >>> 0
}

/**
 * Whether the bonus key is available right now: the day's random moment has
 * passed and the bonus key has not been opened yet.
 */
export function bonusKeyAvailable(
  entries: readonly RewardEntry[],
  accountId: string,
  now: Date = new Date(),
): boolean {
  const timeReached = now.getTime() >= dailyKeyTime(toLocalDay(now), accountId).getTime()
  return timeReached && !isCaseOpened('daily', entries, now)
}

/**
 * The moment the next key becomes available, for the countdown timer.
 *
 * Returns null once the Drop is ready or opened: the keys left then have no
 * timer, being earned by doing, not by waiting. Until then, the Drop's moment.
 */
export function nextKeyTime(
  _tasks: readonly Task[],
  entries: readonly RewardEntry[],
  _settings: CaseSettings,
  accountId: string,
  now: Date = new Date(),
): { at: Date; way: KeyWay } | null {
  if (isCaseOpened('daily', entries, now)) return null

  const at = dailyKeyTime(toLocalDay(now), accountId)
  if (now.getTime() >= at.getTime()) return null
  return { at, way: 'daily' }
}
