import {
  REST_EVERY,
  REST_MAX,
  REST_START,
  startOfLocalDay,
  type HabitDayState,
  type HabitRate,
  type HabitsToday,
  type LocalDay,
  type RestStanding,
} from '../core'
import { locale, plural, t } from './language'

/**
 * How a habit's record reads on screen. The record itself is derived in
 * ../core; wording is presentation, so it stays here.
 */

export const HABIT_DAY_LABELS: Record<HabitDayState, string> = {
  done: t({ en: 'Done', uk: 'Виконано' }),
  skipped: t({ en: 'Skipped', uk: 'Пропущено' }),
  missed: t({ en: 'Missed', uk: 'Пропущено без позначки' }),
  pending: t({ en: 'Not done yet', uk: 'Ще не виконано' }),
  untracked: t({ en: 'Not tracked', uk: 'Не відстежується' }),
  future: t({ en: 'Still to come', uk: 'Ще попереду' }),
}

/** "1 day", "5 days". */
export function describeDays(count: number): string {
  return `${String(count)} ${plural(count, { en: ['day', 'days'], uk: ['день', 'дні', 'днів'] })}`
}

/** "3 of 7 habits done today": the page's count (HAB-41), as a screen reader hears it. */
export function describeHabitsToday({ done, due }: HabitsToday): string {
  return t({
    en: `${String(done)} of ${String(due)} ${due === 1 ? 'habit' : 'habits'} done today`,
    uk: `Сьогодні виконано ${String(done)} з ${String(due)} ${plural(due, { en: ['habit', 'habits'], uk: ['звички', 'звичок', 'звичок'] })}`,
  })
}

/** "No rests", "1 rest", "2 rests": what a habit has to spend while rests are limited (HAB-39). */
export function describeRests(count: number): string {
  if (count === 0) return t({ en: 'No rests', uk: 'Немає перепочинків' })
  return `${String(count)} ${plural(count, { en: ['rest', 'rests'], uk: ['перепочинок', 'перепочинки', 'перепочинків'] })}`
}

/**
 * The way to the next rest, beside the count on an open card (HAB-39): how many
 * days are still to be done in a row — or that it holds as many as it can.
 */
export function describeNextRest({ left, nextIn }: RestStanding): string {
  return left >= REST_MAX ? t({ en: 'as many as it holds', uk: 'стільки, скільки вміщує' }) : t({ en: `next in ${describeDays(nextIn)}`, uk: `наступний через ${describeDays(nextIn)}` })
}

/**
 * What a skip that spends a rest says it does, for its tooltip and a screen
 * reader (HAB-35): `It uses 1 of 2 rests`, or `It uses the last rest`.
 */
export function describeRestSpentHint(left: number): string {
  return t({
    en: left === 1 ? 'It uses the last rest' : `It uses 1 of ${String(left)} rests`,
    uk: left === 1 ? 'Витрачає останній перепочинок' : `Витрачає 1 із ${String(left)} перепочинків`,
  })
}

/**
 * What a skip turned down where it was pressed says (HAB-38): no rest left, and
 * no reward to pay for the skip with instead.
 */
export function describeNoRest(nextIn: number): string {
  return t({
    en: `No rests left, and this habit has no reward to pay for a skip with. It earns a rest for every ${String(REST_EVERY)} days in a row — ${String(nextIn)} more to go.`,
    uk: `Перепочинків не залишилося, а ця звичка не має нагороди, якою можна заплатити за пропуск. Вона отримує перепочинок за кожні ${String(REST_EVERY)} днів поспіль — ще ${String(nextIn)}.`,
  })
}

/** The switch under Habits on Settings that limits rests (HAB-36). */
export const LIMIT_RESTS_LABEL = t({ en: 'Limit rests', uk: 'Обмежити перепочинки' })

/** What turning it on does, in one sentence under its name. */
export const LIMIT_RESTS_DESCRIPTION = t({
  en: `When on, "Skip" uses up one of the habit's rests instead of points: each habit starts with ${String(REST_START)}, earns 1 more for every ${String(REST_EVERY)} days done in a row, and holds up to ${String(REST_MAX)}. With none left, a skip costs twice the habit's reward.`,
  uk: `Коли увімкнено, «Пропустити» витрачає один перепочинок звички замість балів: кожна звичка починає з ${String(REST_START)}, отримує ще 1 за кожні ${String(REST_EVERY)} днів поспіль і має щонайбільше ${String(REST_MAX)}. Коли їх не залишилося, пропуск коштує вдвічі більше за нагороду звички.`,
})

/** "84%", or a dash while there is nothing yet to rate. */
export function describeRate(rate: HabitRate): string {
  return rate.days === 0 ? '—' : `${String(rate.percent)}%`
}

/**
 * Built once, not per day: a grid is a year of them, and building a formatter
 * costs far more than using one.
 */
const dayFormat = new Intl.DateTimeFormat(locale(), { weekday: 'short', month: 'short', day: 'numeric' })
const monthFormat = new Intl.DateTimeFormat(locale(), { month: 'short' })

/** What a day of the grid says when pointed at: "Wed, Sep 16 · Done". */
export function describeHabitDay(day: LocalDay, state: HabitDayState): string {
  return `${dayFormat.format(startOfLocalDay(day))} · ${HABIT_DAY_LABELS[state]}`
}

/** The month a week starts, for the week that holds its first Monday — the one a label goes over. */
export function monthStartedBy(monday: LocalDay): string | null {
  const date = startOfLocalDay(monday)
  return date.getDate() <= 7 ? monthFormat.format(date) : null
}
