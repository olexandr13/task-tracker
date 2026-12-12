import { repeatsEveryDay, type Repeat, type Weekday } from '../core'
import { currentLanguage, t } from './language'

/**
 * How recurrence rules read on screen. The rules themselves live in ../core;
 * wording is presentation, so it stays here.
 */

/** Monday first, as the week runs everywhere else in the app (../core/progress). */
export const WEEKDAYS: readonly { readonly value: Weekday; readonly initial: string; readonly name: string }[] = [
  { value: 1, initial: t({ en: 'M', uk: 'П' }), name: t({ en: 'Monday', uk: 'Понеділок' }) },
  { value: 2, initial: t({ en: 'T', uk: 'В' }), name: t({ en: 'Tuesday', uk: 'Вівторок' }) },
  { value: 3, initial: t({ en: 'W', uk: 'С' }), name: t({ en: 'Wednesday', uk: 'Середа' }) },
  { value: 4, initial: t({ en: 'T', uk: 'Ч' }), name: t({ en: 'Thursday', uk: 'Четвер' }) },
  { value: 5, initial: t({ en: 'F', uk: 'П' }), name: t({ en: 'Friday', uk: 'Пʼятниця' }) },
  { value: 6, initial: t({ en: 'S', uk: 'С' }), name: t({ en: 'Saturday', uk: 'Субота' }) },
  { value: 0, initial: t({ en: 'S', uk: 'Н' }), name: t({ en: 'Sunday', uk: 'Неділя' }) },
]

const SHORT_NAMES: Record<Weekday, string> = {
  0: t({ en: 'Sun', uk: 'нд' }),
  1: t({ en: 'Mon', uk: 'пн' }),
  2: t({ en: 'Tue', uk: 'вт' }),
  3: t({ en: 'Wed', uk: 'ср' }),
  4: t({ en: 'Thu', uk: 'чт' }),
  5: t({ en: 'Fri', uk: 'пт' }),
  6: t({ en: 'Sat', uk: 'сб' }),
}

/**
 * Weeks common enough to have a name of their own, which says "every" by itself.
 * A name may cover more than one set of days: Sunday to Thursday is the working
 * week where the weekend falls on Friday and Saturday.
 */
const NAMED_WEEKS: readonly { readonly name: string; readonly days: readonly Weekday[] }[] = [
  { name: t({ en: 'Workdays', uk: 'Робочі дні' }), days: [1, 2, 3, 4, 5] },
  { name: t({ en: 'Workdays', uk: 'Робочі дні' }), days: [0, 1, 2, 3, 4] },
  { name: t({ en: 'Weekends', uk: 'Вихідні' }), days: [0, 6] },
]

/**
 * The rule in full, for a screen reader and a tooltip, where no icon is there to
 * say that the task repeats.
 */
export function describeRepeat(repeat: Repeat): string {
  const { words, every } = wordRule(repeat)
  return every === null ? words : `${every} ${words}`
}

/**
 * The rule as it reads beside the repeat icon, which already says "every": "Mon, Wed",
 * "23rd". A bare ordinal is a day of the month.
 */
export function describeRepeatBriefly(repeat: Repeat): string {
  return wordRule(repeat).words
}

/** A rule's words, and the "every" to put before them, or null where they say it themselves, as "Daily" and "Weekends" do. */
function wordRule(repeat: Repeat): { words: string; every: string | null } {
  const daily = t({ en: 'Daily', uk: 'Щодня' })
  if (repeatsEveryDay(repeat)) {
    return { words: daily, every: null }
  }

  switch (repeat.kind) {
    case 'daily':
      return { words: daily, every: null }

    case 'weekly': {
      const days = new Set(repeat.weekdays)
      const named = NAMED_WEEKS.find((week) => week.days.length === days.size && week.days.every((day) => days.has(day)))
      if (named !== undefined) {
        return { words: named.name, every: null }
      }

      const names = WEEKDAYS.filter((day) => days.has(day.value)).map((day) => SHORT_NAMES[day.value])
      return { words: names.join(', '), every: t({ en: 'Every', uk: 'Щотижня:' }) }
    }

    case 'monthly':
      return { words: ordinal(repeat.day), every: t({ en: 'Every', uk: 'Щомісяця' }) }
  }
}

export function ordinal(day: number): string {
  // A day of the month in Ukrainian is said in the genitive: `23-го`.
  if (currentLanguage() === 'uk') return `${String(day)}-го`
  // 11th, 12th and 13th break the pattern the other teens follow.
  const teen = day % 100
  if (teen >= 11 && teen <= 13) {
    return `${String(day)}th`
  }

  switch (day % 10) {
    case 1:
      return `${String(day)}st`
    case 2:
      return `${String(day)}nd`
    case 3:
      return `${String(day)}rd`
    default:
      return `${String(day)}th`
  }
}
