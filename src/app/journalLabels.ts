import {
  JOURNAL_GOAL,
  journalPlainText,
  offsetDay,
  startOfLocalDay,
  toLocalDay,
  type JournalEntry,
  type JournalSection,
  type LocalDay,
} from '../core'
import { locale, t } from './language'

/**
 * How the journal reads (JRN-1). The rules live in ../core/journal; wording is
 * presentation, so it stays here.
 */

export const JOURNAL_HEADING = t({ en: 'Journal', uk: 'Щоденник' })

/** What the page is for and how it is used, in plain sentences, one thing each (UI-73). */
export const JOURNAL_INTRO = [
  t({ en: 'Write down what you realized today, what went well, what you achieved, what you are grateful for, what you would change or improve, and anything else on your mind.', uk: 'Записуйте, що ви сьогодні усвідомили, що вдалося, чого досягли, за що вдячні, що змінили б чи покращили, і все інше, що на думці.' }),
  t({
    en: `Aim for ${String(JOURNAL_GOAL)} of each. Fewer is fine, and so is more: a new line is always waiting under the last one.`,
    uk: `Намагайтеся записати по ${String(JOURNAL_GOAL)} у кожному. Менше — теж добре, і більше теж: під останнім рядком завжди чекає новий.`,
  }),
  t({ en: 'Type on a line and press Enter to go on to the next. Clicking away keeps what you typed.', uk: 'Пишіть у рядку й натисніть Enter, щоб перейти до наступного. Якщо клацнути деінде, написане збережеться.' }),
  t({ en: 'Press a line to change it. Empty it, or press its "×", to delete it.', uk: 'Натисніть рядок, щоб змінити його. Очистіть його або натисніть «×», щоб видалити.' }),
  t({ en: 'While you write, use the "B", "I" and "S" buttons beside a section’s name for bold, italic and strikethrough. Select words first to format them, or press a button and keep typing.', uk: 'Під час письма кнопки «B», «I» і «S» біля назви розділу роблять текст жирним, курсивним чи закресленим. Спершу виділіть слова, щоб їх відформатувати, або натисніть кнопку й пишіть далі.' }),
  t({ en: 'The keys work too: Cmd+B or Ctrl+B for bold, Cmd+I or Ctrl+I for italic, and Cmd+Shift+X or Ctrl+Shift+X for strikethrough.', uk: 'Працюють і клавіші: Cmd+B або Ctrl+B — жирний, Cmd+I або Ctrl+I — курсив, Cmd+Shift+X або Ctrl+Shift+X — закреслення.' }),
  t({ en: 'Press a section’s name to fold it away, and again to bring it back. Drag a section by its name to move it up or down. Both are kept on this device.', uk: 'Натисніть назву розділу, щоб згорнути його, і ще раз — щоб розгорнути. Перетягніть розділ за назву, щоб перемістити вище чи нижче. Обидва налаштування зберігаються на цьому пристрої.' }),
  t({ en: 'The journal keeps every day you write in. Press "Show earlier days" to read them.', uk: 'Щоденник зберігає кожен день, коли ви щось записали. Натисніть «Показати попередні дні», щоб їх прочитати.' }),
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
    title: t({ en: 'Insights', uk: 'Інсайти' }),
    pastTitle: t({ en: 'Insights', uk: 'Інсайти' }),
    emoji: '💡',
    line: t({ en: 'Insight', uk: 'Інсайт' }),
    add: t({ en: 'Add an insight', uk: 'Додати інсайт' }),
    placeholder: t({ en: 'Something you realized or learned', uk: 'Щось, що ви усвідомили чи дізналися' }),
  },
  good: {
    title: t({ en: 'Good things today', uk: 'Хороше сьогодні' }),
    pastTitle: t({ en: 'Good things', uk: 'Хороше' }),
    emoji: '☀️',
    line: t({ en: 'Good thing', uk: 'Хороше' }),
    add: t({ en: 'Add a good thing', uk: 'Додати хороше' }),
    placeholder: t({ en: 'Something good that happened', uk: 'Щось хороше, що сталося' }),
  },
  achievements: {
    title: t({ en: 'Achievements', uk: 'Досягнення' }),
    pastTitle: t({ en: 'Achievements', uk: 'Досягнення' }),
    emoji: '🏆',
    line: t({ en: 'Achievement', uk: 'Досягнення' }),
    add: t({ en: 'Add an achievement', uk: 'Додати досягнення' }),
    placeholder: t({ en: 'Something you got done', uk: 'Щось, що ви зробили' }),
  },
  gratitude: {
    title: t({ en: 'Gratitude', uk: 'Вдячність' }),
    pastTitle: t({ en: 'Gratitude', uk: 'Вдячність' }),
    emoji: '🙏',
    line: t({ en: 'Gratitude', uk: 'Вдячність' }),
    add: t({ en: 'Add something you’re grateful for', uk: 'Додати, за що ви вдячні' }),
    placeholder: t({ en: 'Something you’re grateful for', uk: 'Те, за що ви вдячні' }),
  },
  improve: {
    title: t({ en: 'What to change/improve', uk: 'Що змінити/покращити' }),
    pastTitle: t({ en: 'What to change/improve', uk: 'Що змінити/покращити' }),
    emoji: '🌱',
    line: t({ en: 'Change', uk: 'Зміна' }),
    add: t({ en: 'Add something to change or improve', uk: 'Додати, що змінити чи покращити' }),
    placeholder: t({ en: 'Something to do differently next time', uk: 'Що наступного разу зробити інакше' }),
  },
  thoughts: {
    title: t({ en: 'Thoughts', uk: 'Думки' }),
    pastTitle: t({ en: 'Thoughts', uk: 'Думки' }),
    emoji: '💭',
    line: t({ en: 'Thought', uk: 'Думка' }),
    add: t({ en: 'Add a thought', uk: 'Додати думку' }),
    placeholder: t({ en: 'Anything else on your mind', uk: 'Усе інше, що на думці' }),
  },
}

/** How far a section has come towards its lines (JRN-3), for a screen reader: `2 of 3 written`. */
export function describeGoal(count: number): string {
  return count >= JOURNAL_GOAL
    ? t({ en: `${String(count)} written, ${String(JOURNAL_GOAL)} reached`, uk: `Записано ${String(count)}, мету ${String(JOURNAL_GOAL)} досягнуто` })
    : t({ en: `${String(count)} of ${String(JOURNAL_GOAL)} written`, uk: `Записано ${String(count)} з ${String(JOURNAL_GOAL)}` })
}

const todayFormat = new Intl.DateTimeFormat(locale(), { weekday: 'long', month: 'long', day: 'numeric' })
const dayFormat = new Intl.DateTimeFormat(locale(), { weekday: 'short', month: 'short', day: 'numeric' })
const otherYearFormat = new Intl.DateTimeFormat(locale(), { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })

/** The day the page is writing about, under its heading: `Saturday, October 10`. */
export function describeToday(now: Date): string {
  return todayFormat.format(now)
}

/** A day of the history (JRN-6): `Yesterday`, `Thu, Oct 8`, and in another year `Wed, Oct 8, 2025`. */
export function describeJournalDay(day: LocalDay, now: Date): string {
  if (day === offsetDay(toLocalDay(now), -1)) return t({ en: 'Yesterday', uk: 'Вчора' })
  const date = startOfLocalDay(day)
  return (date.getFullYear() === now.getFullYear() ? dayFormat : otherYearFormat).format(date)
}

/** The button that shows the days gone by and puts them away again (JRN-6). */
export const HISTORY_TOGGLE = {
  show: t({ en: 'Show earlier days', uk: 'Показати попередні дні' }),
  hide: t({ en: 'Hide earlier days', uk: 'Сховати попередні дні' }),
} as const

/** Under the days shown, while there are more before them (JRN-6). */
export const SHOW_MORE_DAYS = t({ en: 'Show more days', uk: 'Показати ще дні' })

export const NOTHING_IN_HISTORY = t({ en: 'Nothing written before today.', uk: 'До сьогодні нічого не записано.' })

/** As much of a line as a toast has room for. */
const SHORT_LINE = 40

/** What the undo toast says of a line deleted (JRN-5): `Deleted “Coffee with Anna”`. */
export function describeLineDeleted(entry: JournalEntry): string {
  const line = journalPlainText(entry)
  const text = line.length <= SHORT_LINE ? line : `${line.slice(0, SHORT_LINE - 1).trimEnd()}…`
  return t({ en: `Deleted “${text}”`, uk: `Видалено «${text}»` })
}
