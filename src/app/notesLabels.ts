import { noteFirstLine, offsetDay, toLocalDay, type Note } from '../core'
import { locale, t } from './language'

/**
 * How the notes read (NOTE-1). The rules live in ../core/note; wording is
 * presentation, so it stays here.
 */

export const NOTES_HEADING = t({ en: 'Notes', uk: 'Нотатки' })

/** What the page is for and how it is used, in plain sentences, one thing each (UI-73). */
export const NOTES_INTRO = [
  t({ en: 'Write down anything you want to keep: ideas, lists, things to remember.', uk: 'Записуйте все, що хочете зберегти: ідеї, списки, те, що треба пам’ятати.' }),
  t({ en: 'Press "New note" to start one. Click away from it, or press "Done", to save it.', uk: 'Натисніть «Нова нотатка», щоб почати. Клацніть деінде або натисніть «Готово», щоб зберегти.' }),
  t({ en: 'Press a note to change it. Press "Esc" while writing to drop the changes.', uk: 'Натисніть нотатку, щоб змінити її. Під час письма натисніть «Esc», щоб скасувати зміни.' }),
  t({ en: 'Use the "B", "I" and "S" buttons for bold, italic and strikethrough, and the list buttons for bullets and numbers.', uk: 'Кнопки «B», «I» і «S» — жирний, курсив і закреслення, а кнопки списків — марковані й нумеровані списки.' }),
  t({ en: 'You can also type "- " or "1. " at the start of a line to start a list.', uk: 'Також можна ввести «- » або «1. » на початку рядка, щоб почати список.' }),
  t({ en: 'Press a note’s "×", or empty it, to delete it. You can undo that for a few seconds.', uk: 'Натисніть «×» на нотатці або очистіть її, щоб видалити. Кілька секунд це можна скасувати.' }),
] as const

export const NEW_NOTE = t({ en: 'New note', uk: 'Нова нотатка' })

export const NO_NOTES = t({ en: 'No notes yet. Press "New note" to write your first one.', uk: 'Нотаток ще немає. Натисніть «Нова нотатка», щоб написати першу.' })

/** The box a new note is written in, as its name and its placeholder. */
export const NEW_NOTE_BOX = t({ en: 'New note', uk: 'Нова нотатка' })
export const NOTE_PLACEHOLDER = t({ en: 'Write something…', uk: 'Напишіть щось…' })

export const NOTE_DONE = t({ en: 'Done', uk: 'Готово' })

/** How a note is named where it has to be named — a button, a box, the undo toast. */
export function describeNote(note: Note): string {
  const line = noteFirstLine(note.text)
  return line.length <= SHORT_LINE ? line : `${line.slice(0, SHORT_LINE - 1).trimEnd()}…`
}

/** As much of a note's first line as a toast or a button's name has room for. */
const SHORT_LINE = 40

/** Pressing a note at rest, which opens it to be changed (NOTE-5). */
export function describeEditNote(note: Note): string {
  return t({ en: `Edit the note “${describeNote(note)}”`, uk: `Редагувати нотатку «${describeNote(note)}»` })
}

/** The box a note is changed in. */
export function describeNoteBox(note: Note): string {
  return t({ en: `Note “${describeNote(note)}”`, uk: `Нотатка «${describeNote(note)}»` })
}

/** A note's ×. */
export function describeDeleteNote(note: Note): string {
  return t({ en: `Delete the note “${describeNote(note)}”`, uk: `Видалити нотатку «${describeNote(note)}»` })
}

/** What the undo toast says of a note deleted (NOTE-6): `Deleted the note “Films to watch”`. */
export function describeNoteDeleted(note: Note): string {
  return t({ en: `Deleted the note “${describeNote(note)}”`, uk: `Видалено нотатку «${describeNote(note)}»` })
}

const timeFormat = new Intl.DateTimeFormat(locale(), { hour: 'numeric', minute: '2-digit' })
const dayFormat = new Intl.DateTimeFormat(locale(), { month: 'short', day: 'numeric' })
const yearFormat = new Intl.DateTimeFormat(locale(), { month: 'short', day: 'numeric', year: 'numeric' })

/**
 * When a note last changed, at the foot of its card (NOTE-2): the time for
 * today — `9:41 AM` — `Yesterday`, the day this year — `Oct 8` — and the year
 * as well before that.
 */
export function describeNoteTime(updatedAt: string, now: Date): string {
  const at = new Date(updatedAt)
  const day = toLocalDay(at)
  const today = toLocalDay(now)
  if (day === today) return timeFormat.format(at)
  if (day === offsetDay(today, -1)) return t({ en: 'Yesterday', uk: 'Вчора' })
  return at.getFullYear() === now.getFullYear() ? dayFormat.format(at) : yearFormat.format(at)
}

/** The formatting buttons over a note being written (NOTE-7): their names, with the key that does the same where there is one. */
export const FORMAT_LABELS = {
  bold: t({ en: 'Bold', uk: 'Жирний' }),
  italic: t({ en: 'Italic', uk: 'Курсив' }),
  strike: t({ en: 'Strikethrough', uk: 'Закреслення' }),
  bullets: t({ en: 'Bulleted list', uk: 'Маркований список' }),
  numbers: t({ en: 'Numbered list', uk: 'Нумерований список' }),
} as const

export type FormatCommand = keyof typeof FORMAT_LABELS

/** The key each kind of emphasis is put on with, besides Cmd or Ctrl (TASK-32). */
export const EMPHASIS_SHORTCUTS = { bold: 'B', italic: 'I', strike: 'Shift+X' } as const

/**
 * The shortcut beside a button's name, as the keyboard it is pressed on spells
 * it: `⌘B` and `⇧⌘X` on a Mac, `Ctrl+B` and `Ctrl+Shift+X` elsewhere.
 */
export function describeShortcut(key: string, mac: boolean): string {
  if (!mac) return `Ctrl+${key}`
  return key.startsWith('Shift+') ? `⇧⌘${key.slice('Shift+'.length)}` : `⌘${key}`
}
