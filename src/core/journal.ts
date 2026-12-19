/**
 * The journal: what was realized today, what went well, what was achieved, what
 * there is to be grateful for, what to change or improve, and whatever else is
 * on the mind — a few lines of each, written while the day is still fresh (JRN-1).
 *
 * A line belongs to one local day and one of the sections, written the
 * way a due date is (./day), so the 2nd stays the 2nd wherever it is read. Each
 * section asks for about three lines (`JOURNAL_GOAL`); that is something to aim
 * at, not a limit.
 *
 * Every day written in is kept for good (JRN-8), to be read back however long
 * ago it was; only its owner deletes a line.
 */

import { toLocalDay, type LocalDay } from './day'
import { plainEmphasis } from './emphasis'

/** The things a day is written up by, in the order the page asks for them. */
export const JOURNAL_SECTIONS = ['insights', 'good', 'achievements', 'gratitude', 'improve', 'thoughts'] as const

export type JournalSection = (typeof JOURNAL_SECTIONS)[number]

export type JournalEntryId = string

export interface JournalEntry {
  readonly id: JournalEntryId
  /** The local day it is written about. */
  readonly day: LocalDay
  readonly section: JournalSection
  /**
   * What was written, on one line: `Coffee with **Anna** on the terrace`. Bold,
   * italic and struck through are written into it as a description's are
   * (./emphasis, JRN-13).
   */
  readonly text: string
  /** ISO 8601: when it was first written, which is its place among its section's lines. */
  readonly writtenAt: string
}

/** How many lines each section asks for (JRN-3): something to aim at, not a limit. */
export const JOURNAL_GOAL = 3

/** As long as a line can be, in what it reads rather than its markers: a sentence or two, not an essay. */
export const MAX_JOURNAL_TEXT_LENGTH = 200

/** How many days gone by the history shows at first, and how many more each time it is asked (JRN-6). */
export const JOURNAL_HISTORY_STEP = 30

export class InvalidJournalTextError extends Error {
  constructor(text: string) {
    super(
      `"${text}" is not a journal line: it needs something written, of at most ${String(MAX_JOURNAL_TEXT_LENGTH)} characters.`,
    )
    this.name = 'InvalidJournalTextError'
  }
}

export function isJournalSection(value: unknown): value is JournalSection {
  return typeof value === 'string' && (JOURNAL_SECTIONS as readonly string[]).includes(value)
}

/** One line, its spaces — line breaks pasted in included — squeezed to one. */
function squeezed(text: string): string {
  return text.trim().replace(/\s+/gu, ' ')
}

/**
 * Whether `text` can be a line: something other than space, short enough, once
 * squeezed — counted in what it reads, so bold words are no shorter a line.
 */
export function isJournalText(text: string): boolean {
  const line = plainEmphasis(squeezed(text))
  return line.trim().length > 0 && line.length <= MAX_JOURNAL_TEXT_LENGTH
}

/** What a line reads, its markers off: where it is named rather than shown — a toast, a button. */
export function journalPlainText(entry: JournalEntry): string {
  return plainEmphasis(entry.text)
}

/** The stored form of a line: on one line, its spaces squeezed. Throws on one that cannot be a line. */
export function normalizeJournalText(text: string): string {
  if (!isJournalText(text)) throw new InvalidJournalTextError(text)
  return squeezed(text)
}

/** A new line of `section` about `day`, placed after every line written before it. */
export function createJournalEntry(section: JournalSection, text: string, day: LocalDay, now: Date = new Date()): JournalEntry {
  return {
    id: crypto.randomUUID(),
    day,
    section,
    text: normalizeJournalText(text),
    writtenAt: now.toISOString(),
  }
}

/**
 * The line with `text` instead. Its place stays where it was written; the very
 * same line comes back when nothing changed, so storage writes nothing for it.
 */
export function changeJournalText(entry: JournalEntry, text: string): JournalEntry {
  const changed = normalizeJournalText(text)
  return changed === entry.text ? entry : { ...entry, text: changed }
}

/** The lines of one section of one day, in the order they were written. */
export function journalLines(entries: readonly JournalEntry[], day: LocalDay, section: JournalSection): JournalEntry[] {
  return entries
    .filter((entry) => entry.day === day && entry.section === section)
    .sort((a, b) => a.writtenAt.localeCompare(b.writtenAt) || a.id.localeCompare(b.id))
}

/** One day gone by, as the history shows it: each section's lines, in the order they were written. */
export interface JournalDay {
  readonly day: LocalDay
  readonly sections: Readonly<Record<JournalSection, readonly JournalEntry[]>>
}

/**
 * The days before today with anything written, latest first (JRN-6), each with
 * its sections' lines. Today is not in it: it is the page itself.
 */
export function journalHistory(entries: readonly JournalEntry[], now: Date): JournalDay[] {
  const today = toLocalDay(now)
  // Sorted into days first, so a section reads its own day's lines, not years of them.
  const days = new Map<LocalDay, JournalEntry[]>()
  for (const entry of entries) {
    if (entry.day >= today) continue
    const written = days.get(entry.day)
    if (written === undefined) days.set(entry.day, [entry])
    else written.push(entry)
  }
  return [...days]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([day, written]) => ({
      day,
      sections: Object.fromEntries(
        JOURNAL_SECTIONS.map((section) => [section, journalLines(written, day, section)]),
      ) as Record<JournalSection, JournalEntry[]>,
    }))
}
