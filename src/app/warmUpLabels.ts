import { WARM_UP_DAYS, type WarmUpProgress } from '../core'
import type { Confirmation } from './components/ConfirmSheet'
import { describeDays } from './habitLabels'
import { plural, t } from './language'

/**
 * How a warm-up reads on screen. What it allows is derived in ../core/warmUp;
 * wording is presentation, so it stays here.
 */

/** "Day 3 of 30", for the Modes row, which has the room to say it in words. */
export function describeWarmUpDay({ day }: WarmUpProgress): string {
  return t({ en: `Day ${String(day)} of ${String(WARM_UP_DAYS)}`, uk: `День ${String(day)} з ${String(WARM_UP_DAYS)}` })
}

/** "Day 3/30": the same, as tight as the one-line panel wants it (WARM-6). */
export function describeWarmUpDayShort({ day }: WarmUpProgress): string {
  return t({ en: `Day ${String(day)}/${String(WARM_UP_DAYS)}`, uk: `День ${String(day)}/${String(WARM_UP_DAYS)}` })
}

/**
 * "2/3 habits" — how many there are, over how many the day allows. The count is
 * never capped at the allowance: an account past it (WARM-7) reads "7/3 habits",
 * so every habit is seen to be counted and none to be taken away.
 */
export function describeAllowance({ used, allowed }: WarmUpProgress): string {
  return t({ en: `${String(used)}/${String(allowed)} habits`, uk: `${String(used)}/${String(allowed)} звичок` })
}

/** What is said when a habit is held back (WARM-8). */
/** What is said when a habit is held back (WARM-8). A pause keeps today's allowance (WARM-11). */
export function describeHeldBack({ day, allowed, daysLeft, paused }: WarmUpProgress): string {
  const kept = allowed === 1 ? '1 habit' : `${String(allowed)} habits`
  const then = heldBackThen(daysLeft, paused)
  return t({
    en: `Warming up: day ${String(day)} allows ${kept}. ${then}`,
    uk: `Розминка: день ${String(day)} дозволяє ${String(allowed)} ${plural(allowed, { en: ['habit', 'habits'], uk: ['звичку', 'звички', 'звичок'] })}. ${then}`,
  })
}

function heldBackThen(daysLeft: number, paused: boolean): string {
  if (paused) return t({ en: 'Paused, so that stays until you resume.', uk: 'Пауза, тож так і лишиться, доки ви не відновите.' })
  if (daysLeft === 0) return t({ en: 'The warm-up is over tomorrow.', uk: 'Завтра розминка закінчиться.' })
  return t({ en: 'Tomorrow allows one more.', uk: 'Завтра можна на одну більше.' })
}

/** How long the warm-up has left, for the row that starts and ends it. */
export function describeDaysLeft({ daysLeft }: WarmUpProgress): string {
  return daysLeft === 0 ? t({ en: 'Last day', uk: 'Останній день' }) : t({ en: `${describeDays(daysLeft)} left`, uk: `Залишилось: ${describeDays(daysLeft)}` })
}

/**
 * Asked before the warm-up is turned off (WARM-9). Ending it throws the month
 * away, and the next time it is turned on is day one again — so the sheet says
 * which day would be lost, and that the habits are not.
 */
export function describeWarmUpDisable(progress: WarmUpProgress | null): Confirmation {
  const where =
    progress === null
      ? []
      : [
          progress.paused
            ? t({ en: `Your warm-up is paused on day ${String(progress.day)} of ${String(WARM_UP_DAYS)}.`, uk: `Розминку призупинено на дні ${String(progress.day)} з ${String(WARM_UP_DAYS)}.` })
            : t({ en: `Your warm-up is on day ${String(progress.day)} of ${String(WARM_UP_DAYS)}.`, uk: `Розминка на дні ${String(progress.day)} з ${String(WARM_UP_DAYS)}.` }),
        ]

  return {
    question: t({ en: 'Disable the warm-up?', uk: 'Вимкнути розминку?' }),
    lines: [
      ...where,
      t({ en: 'If you enable it again, it starts from scratch: day 1, with one habit allowed.', uk: 'Якщо ввімкнути її знову, вона почнеться спочатку: день 1, дозволено одну звичку.' }),
      t({ en: 'Your habits stay as they are.', uk: 'Ваші звички лишаться як є.' }),
    ],
    confirm: t({ en: 'Disable', uk: 'Вимкнути' }),
  }
}
