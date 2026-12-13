import {
  MAX_ACTIVITY_NAME_LENGTH,
  entryTimes,
  offsetDay,
  startOfLocalDay,
  toLocalDay,
  toLocalTime,
  activityPeriodDays,
  type ActivityEntry,
  type ActivityPeriod,
  type DaysInFull,
  type LocalDay,
  type LoggedHours,
} from '../core'
import { describeHour } from './checkInLabels'
import { describeTimeOfDay } from './dueLabels'
import { describeSessionLength } from './durationLabels'
import { locale, plural, t, type Counted } from './language'

/**
 * How the activity log reads on screen (ACT-1). What the log adds up to is
 * worked out in ../core/activity; wording is presentation, so it stays here.
 */

/** Hours, counted: `5 hours`. */
const HOURS: Counted = { en: ['hour', 'hours'], uk: ['година', 'години', 'годин'] }

/** Hours after `з`: `з 5 годин`. */
const HOURS_OF: Counted = { en: ['hour', 'hours'], uk: ['години', 'годин', 'годин'] }

export const ACTIVITY_HEADING = t({ en: 'Activity log', uk: 'Журнал активності' })

/** What the page is for and how it is used, in plain sentences, one thing each (UI-73). */
export const ACTIVITY_INTRO = [
  t({ en: 'Write down what you did, hour by hour, to see where your days go.', uk: 'Записуйте, що ви робили, година за годиною, щоб бачити, куди йдуть ваші дні.' }),
  t({ en: 'Press an hour in the list to pick it. Then type what you did and how long it took, and press "Add".', uk: 'Натисніть годину в списку, щоб вибрати її. Потім введіть, що ви робили і скільки це тривало, і натисніть «Додати».' }),
  t({ en: 'Type the time in minutes, like "15", or with hours, like "1h 20m".', uk: 'Вводьте час у хвилинах, як-от «15», або з годинами, як-от «1h 20m».' }),
  t({ en: 'Press a record to change it, or its "×" to delete it. While changing it, press another hour to move it there.', uk: 'Натисніть запис, щоб змінити його, або «×», щоб видалити. Під час зміни натисніть іншу годину, щоб перемістити його туди.' }),
  t({ en: 'Time you log on a task, or with its timer, is added here too, under the task’s name and at the times it was spent. Taking that time back on the task deletes it here as well.', uk: 'Час, записаний на завданні чи його таймером, теж додається сюди — під назвою завдання й у той час, коли його витрачено. Якщо прибрати цей час на завданні, він зникне й тут.' }),
  t({ en: 'To log an hour of today outside the hours set for Check-in, press "Show every hour so far" above the list.', uk: 'Щоб записати сьогоднішню годину поза годинами чек-іну, натисніть «Показати всі години досі» над списком.' }),
  t({ en: 'Switch between "Day", "Week" and "Month" to see the totals, and use "‹" and "›" beside the date to look back.', uk: 'Перемикайтеся між «День», «Тиждень» і «Місяць», щоб бачити підсумки, а «‹» і «›» біля дати — щоб переглянути минуле.' }),
  t({ en: 'Hours logged count the hours set for Check-in, from "From" to "To".', uk: 'Записані години рахуються в межах годин чек-іну, від «З» до «До».' }),
]

export const PERIOD_CHOICES: readonly { readonly period: ActivityPeriod; readonly label: string }[] = [
  { period: 'day', label: t({ en: 'Day', uk: 'День' }) },
  { period: 'week', label: t({ en: 'Week', uk: 'Тиждень' }) },
  { period: 'month', label: t({ en: 'Month', uk: 'Місяць' }) },
]

const dayFormat = new Intl.DateTimeFormat(locale(), { weekday: 'short', month: 'short', day: 'numeric' })
const shortDayFormat = new Intl.DateTimeFormat(locale(), { month: 'short', day: 'numeric' })
const monthFormat = new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric' })

/** The days of the period as a stretch: `Sep 21 – 27`, `Sep 28 – Oct 4`. */
function describeStretch(period: ActivityPeriod, anchor: LocalDay): string {
  const days = activityPeriodDays(period, anchor)
  const first = startOfLocalDay(days[0])
  const last = startOfLocalDay(days[days.length - 1])
  return first.getMonth() === last.getMonth()
    ? `${shortDayFormat.format(first)} – ${String(last.getDate())}`
    : `${shortDayFormat.format(first)} – ${shortDayFormat.format(last)}`
}

/** Whether `anchor` falls in the period under way at `now`. */
export function isCurrentPeriod(period: ActivityPeriod, anchor: LocalDay, now: Date): boolean {
  return activityPeriodDays(period, anchor).includes(toLocalDay(now))
}

/** What the period shown is called, between its ‹ and ›: `Today`, `Thu, Oct 1`, `This week`, `September 2026`. */
export function describePeriodTitle(period: ActivityPeriod, anchor: LocalDay, now: Date): string {
  const today = toLocalDay(now)
  switch (period) {
    case 'day':
      if (anchor === today) return t({ en: 'Today', uk: 'Сьогодні' })
      if (anchor === offsetDay(today, -1)) return t({ en: 'Yesterday', uk: 'Вчора' })
      return dayFormat.format(startOfLocalDay(anchor))
    case 'week':
      if (isCurrentPeriod('week', anchor, now)) return t({ en: 'This week', uk: 'Цей тиждень' })
      if (isCurrentPeriod('week', offsetDay(anchor, 7), now)) return t({ en: 'Last week', uk: 'Минулий тиждень' })
      return describeStretch('week', anchor)
    case 'month':
      return isCurrentPeriod('month', anchor, now) ? t({ en: 'This month', uk: 'Цей місяць' }) : monthFormat.format(startOfLocalDay(anchor))
  }
}

/** The period in a sentence, for a screen reader and for an empty chart: `today`, `on Thu, Oct 1`, `in the week of Sep 21 – 27`. */
export function describePeriodInSentence(period: ActivityPeriod, anchor: LocalDay, now: Date): string {
  const title = describePeriodTitle(period, anchor, now)
  const today = toLocalDay(now)
  switch (period) {
    case 'day':
      return anchor === today || anchor === offsetDay(today, -1) ? title.toLowerCase() : t({ en: `on ${title}`, uk: `за ${title}` })
    case 'week':
      if (isCurrentPeriod('week', anchor, now)) return t({ en: 'this week', uk: 'цього тижня' })
      if (isCurrentPeriod('week', offsetDay(anchor, 7), now)) return t({ en: 'last week', uk: 'минулого тижня' })
      return t({ en: `in the week of ${title}`, uk: `за тиждень ${title}` })
    case 'month':
      return isCurrentPeriod('month', anchor, now) ? t({ en: 'this month', uk: 'цього місяця' }) : t({ en: `in ${title}`, uk: `за ${title}` })
  }
}

/** What the chart says with nothing logged in the period (ACT-13): `Nothing logged today.` */
export function describeNothingLogged(period: ActivityPeriod, anchor: LocalDay, now: Date): string {
  const when = describePeriodInSentence(period, anchor, now)
  return t({ en: `Nothing logged ${when}.`, uk: `${when.charAt(0).toUpperCase()}${when.slice(1)} нічого не записано.` })
}

/**
 * How much of a day is logged (ACT-17): `9 of 10 hours logged so far`, `13 of
 * 13 hours logged`, or — before the first hour meant to be logged is over —
 * how many there are to log.
 */
export function describeLoggedHours({ ended, expected, logged }: LoggedHours): string {
  if (ended === 0) {
    return t({
      en: `${String(expected)} ${expected === 1 ? 'hour' : 'hours'} to log today`,
      uk: `Сьогодні записати: ${String(expected)} ${plural(expected, HOURS)}`,
    })
  }
  const hours = plural(ended, HOURS)
  return ended < expected
    ? t({ en: `${String(logged)} of ${String(ended)} ${hours} logged so far`, uk: `Записано ${String(logged)} з ${String(ended)} ${plural(ended, HOURS_OF)} досі` })
    : t({ en: `${String(logged)} of ${String(ended)} ${hours} logged`, uk: `Записано ${String(logged)} з ${String(ended)} ${plural(ended, HOURS_OF)}` })
}

/** How many days of a week or a month were logged in full (ACT-18): `3 of 5 days logged in full`. */
export function describeDaysInFull({ inFull, counted }: DaysInFull): string {
  return t({
    en: `${String(inFull)} of ${String(counted)} ${counted === 1 ? 'day' : 'days'} logged in full`,
    uk: `Повністю записано ${String(inFull)} з ${String(counted)} ${plural(counted, { en: ['day', 'days'], uk: ['дня', 'днів', 'днів'] })}`,
  })
}

/** A record as it is listed: `Work 45m`. */
export function describeEntry(entry: ActivityEntry): string {
  return `${entry.activity} ${describeSessionLength(entry.seconds)}`
}

/**
 * When a record was spent, by the clock (ACT-21): `11:00–11:30`, one time for
 * one under a minute, or null for a record that does not know.
 */
export function describeEntryTimes(entry: ActivityEntry): string | null {
  const times = entryTimes(entry)
  if (times === null) return null
  const start = describeTimeOfDay(toLocalTime(times.start))
  const end = describeTimeOfDay(toLocalTime(times.end))
  return start === end ? start : `${start}–${end}`
}

/** A record named for a screen reader, its times after it when it knows them: `“Work 30m”, 11:00–11:30`. */
export function describeEntryFully(entry: ActivityEntry): string {
  const times = describeEntryTimes(entry)
  return times === null ? t({ en: `“${describeEntry(entry)}”`, uk: `«${describeEntry(entry)}»` }) : t({ en: `“${describeEntry(entry)}”, ${times}`, uk: `«${describeEntry(entry)}», ${times}` })
}

/** What the undo toast says of a record taken out (ACT-11): `Deleted “Work 45m” at 10:00`. */
export function describeEntryDeleted(entry: ActivityEntry): string {
  return t({ en: `Deleted “${describeEntry(entry)}” at ${describeHour(entry.hour)}`, uk: `Видалено «${describeEntry(entry)}» о ${describeHour(entry.hour)}` })
}

/** What changing a record says about moving it (ACT-10). */
export const MOVE_HINT = t({ en: 'Press another hour to move it.', uk: 'Натисніть іншу годину, щоб перемістити.' })

/** What the button over today's hours says, to list every hour so far or only the hours to log again (ACT-20). */
export const EVERY_HOUR = { show: t({ en: 'Show every hour so far', uk: 'Показати всі години досі' }), hide: t({ en: 'Show only the hours to log', uk: 'Показати лише години для запису' }) } as const

/** An hour with nothing logged under it, as its row says (ACT-7). */
export const NOT_LOGGED = t({ en: 'not logged', uk: 'не записано' })

/** Why a record is not added: the refusals said under the boxes (ACT-3, ACT-6). */
export const ACTIVITY_REFUSALS = {
  noActivity: t({ en: 'Type what you did first.', uk: 'Спершу введіть, що ви робили.' }),
  badActivity: t({
    en: `An activity can be at most ${String(MAX_ACTIVITY_NAME_LENGTH)} characters, on one line.`,
    uk: `Заняття — щонайбільше ${String(MAX_ACTIVITY_NAME_LENGTH)} символів в одному рядку.`,
  }),
  noDuration: t({ en: 'Type how long it took, like "15" or "1h 20m".', uk: 'Введіть, скільки це тривало, як-от «15» або «1h 20m».' }),
  badDuration: t({ en: 'That isn’t a length of time. Type minutes, like "15", or hours, like "1h 20m".', uk: 'Це не тривалість. Введіть хвилини, як-от «15», або години, як-от «1h 20m».' }),
  tooLong: t({ en: 'One record can be at most 24 hours.', uk: 'Один запис — щонайбільше 24 години.' }),
  notStarted: t({ en: 'That hour hasn’t started yet.', uk: 'Ця година ще не почалася.' }),
} as const

export type ActivityRefusal = keyof typeof ACTIVITY_REFUSALS
