import {
  JOURNAL_GOAL,
  JOURNAL_HISTORY_DAYS,
  journalPlainText,
  offsetDay,
  startOfLocalDay,
  toLocalDay,
  type JournalEntry,
  type JournalSection,
  type LocalDay,
} from '../core'
import { locale } from './language'

/**
 * How the journal reads (JRN-1). The rules live in ../core/journal; wording is
 * presentation, so it stays here.
 */

export const JOURNAL_HEADING = 'Journal'

/** What the page is for and how it is used, in plain sentences, one thing each (UI-73). */
export const JOURNAL_INTRO = [
  'Write down what you realized today, what went well, what you achieved, what you are grateful for, what you would change or improve, and anything else on your mind.',
  `Aim for ${String(JOURNAL_GOAL)} of each. Fewer is fine, and so is more: a new line is always waiting under the last one.`,
  'Type on a line and press Enter to go on to the next. Clicking away keeps what you typed.',
  'Press a line to change it. Empty it, or press its "×", to delete it.',
  'While you write, use the "B", "I" and "S" buttons beside a section’s name for bold, italic and strikethrough. Select words first to format them, or press a button and keep typing.',
  'The keys work too: Cmd+B or Ctrl+B for bold, Cmd+I or Ctrl+I for italic, and Cmd+Shift+X or Ctrl+Shift+X for strikethrough.',
  'Press a section’s name to fold it away, and again to bring it back. Drag a section by its name to move it up or down. Both are kept on this device.',
  `The journal keeps today and the ${String(JOURNAL_HISTORY_DAYS)} days before it, and deletes older days. Press "Show the last ${String(JOURNAL_HISTORY_DAYS)} days" to read them.`,
] as const

interface SectionLabels {
  /** The card's heading. */
  readonly title: string
  /** Its heading on a day gone by, where "today" would not be true. */
  readonly pastTitle: string
  /** Worn before the heading, as a mode wears its glyph. */
  readonly emoji: string
  /** What one line of it is called, numbered for a screen reader: `Good thing 2`. */
  readonly line: string
  /** The empty line waiting for the next one, as its name and its placeholder. */
  readonly add: string
  readonly placeholder: string
}

export const JOURNAL_SECTION_LABELS: Readonly<Record<JournalSection, SectionLabels>> = {
  insights: {
    title: 'Insights',
    pastTitle: 'Insights',
    emoji: '💡',
    line: 'Insight',
    add: 'Add an insight',
    placeholder: 'Something you realized or learned',
  },
  good: {
    title: 'Good things today',
    pastTitle: 'Good things',
    emoji: '☀️',
    line: 'Good thing',
    add: 'Add a good thing',
    placeholder: 'Something good that happened',
  },
  achievements: {
    title: 'Achievements',
    pastTitle: 'Achievements',
    emoji: '🏆',
    line: 'Achievement',
    add: 'Add an achievement',
    placeholder: 'Something you got done',
  },
  gratitude: {
    title: 'Gratitude',
    pastTitle: 'Gratitude',
    emoji: '🙏',
    line: 'Gratitude',
    add: 'Add something you’re grateful for',
    placeholder: 'Something you’re grateful for',
  },
  improve: {
    title: 'What to change/improve',
    pastTitle: 'What to change/improve',
    emoji: '🌱',
    line: 'Change',
    add: 'Add something to change or improve',
    placeholder: 'Something to do differently next time',
  },
  thoughts: {
    title: 'Thoughts',
    pastTitle: 'Thoughts',
    emoji: '💭',
    line: 'Thought',
    add: 'Add a thought',
    placeholder: 'Anything else on your mind',
  },
}

/** How far a section has come towards its lines (JRN-3), for a screen reader: `2 of 3 written`. */
export function describeGoal(count: number): string {
  return count >= JOURNAL_GOAL
    ? `${String(count)} written, ${String(JOURNAL_GOAL)} reached`
    : `${String(count)} of ${String(JOURNAL_GOAL)} written`
}

const todayFormat = new Intl.DateTimeFormat(locale(), { weekday: 'long', month: 'long', day: 'numeric' })
const dayFormat = new Intl.DateTimeFormat(locale(), { weekday: 'short', month: 'short', day: 'numeric' })

/** The day the page is writing about, under its heading: `Saturday, October 10`. */
export function describeToday(now: Date): string {
  return todayFormat.format(now)
}

/** A day of the history (JRN-6): `Yesterday`, `Thu, Oct 8`. */
export function describeJournalDay(day: LocalDay, now: Date): string {
  if (day === offsetDay(toLocalDay(now), -1)) return 'Yesterday'
  return dayFormat.format(startOfLocalDay(day))
}

/** The button that shows the week gone by and puts it away again (JRN-6). */
export const HISTORY_TOGGLE = {
  show: `Show the last ${String(JOURNAL_HISTORY_DAYS)} days`,
  hide: `Hide the last ${String(JOURNAL_HISTORY_DAYS)} days`,
} as const

export const NOTHING_IN_HISTORY = `Nothing written in the last ${String(JOURNAL_HISTORY_DAYS)} days.`

/** As much of a line as a toast has room for. */
const SHORT_LINE = 40

/** What the undo toast says of a line deleted (JRN-5): `Deleted “Coffee with Anna”`. */
export function describeLineDeleted(entry: JournalEntry): string {
  const line = journalPlainText(entry)
  const text = line.length <= SHORT_LINE ? line : `${line.slice(0, SHORT_LINE - 1).trimEnd()}…`
  return `Deleted “${text}”`
}
