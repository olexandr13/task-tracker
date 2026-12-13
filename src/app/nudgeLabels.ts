import type { NudgeWindow, QuietHours } from '../core'
import type { NotifyPermission } from './browserNotification'
import { describeTimeOfDay } from './dueLabels'
import { plural, t } from './language'

/**
 * How the nudge reads on screen: the span it waits for, the hours it may speak
 * in, and what there is to say about the browser it is speaking through.
 *
 * The words for the mode itself — what it is for, what it does — are with the
 * other modes' (`modeLabels`).
 */

/** What the notice says (NUDGE-8): `Nothing done in 2 hours · Next up: “write”`. */
export function describeNudgeNotice(title: string, quietHours: QuietHours): string {
  const span = quietHours === 1 ? 'an hour' : `${String(quietHours)} hours`
  return t({
    en: `Nothing done in ${span} · Next up: “${title}”`,
    uk: `${String(quietHours)} ${plural(quietHours, { en: ['hour', 'hours'], uk: ['година', 'години', 'годин'] })} без виконаних завдань · Далі: «${title}»`,
  })
}

/** The span waited for, as its own control writes it: `2h`. */
export function describeQuietSpan(hours: QuietHours): string {
  return t({ en: `${String(hours)}h`, uk: `${String(hours)} год` })
}

/** The hours it may speak in: `09:00–22:00`. */
export function describeNudgeWindow({ from, to }: NudgeWindow): string {
  return `${describeTimeOfDay(from)}–${describeTimeOfDay(to)}`
}

/**
 * The other side of the hours, which is the half worth saying outright: the
 * stretch nothing is said in. Hours from one time to the same time shut nothing
 * out, and say so rather than naming an empty stretch.
 */
export function describeNudgeSilence({ from, to }: NudgeWindow): string {
  if (from === to) {
    return t({
      en: `Both ends at ${describeTimeOfDay(from)} is any hour at all — nothing is held back.`,
      uk: `Обидві межі о ${describeTimeOfDay(from)} — це будь-яка година, нічого не стримується.`,
    })
  }
  return t({
    en: `Nothing is said between ${describeTimeOfDay(to)} and ${describeTimeOfDay(from)}.`,
    uk: `Між ${describeTimeOfDay(to)} і ${describeTimeOfDay(from)} нічого не кажеться.`,
  })
}

/**
 * What there is to add about the browser, or null where there is nothing: a
 * notification is the second way of hearing a nudge and never the only one, so
 * this says what is being missed rather than warning that the nudge is broken.
 */
export function describeNotifyPermission(permission: NotifyPermission): string | null {
  switch (permission) {
    case 'denied':
      return t({ en: 'This browser is blocking notifications, so the nudge will only show on screen. Allow them in the site’s settings to have it reach you elsewhere.', uk: 'Цей браузер блокує сповіщення, тож поштовх показуватиметься лише на екрані. Дозвольте їх у налаштуваннях сайту, щоб отримувати його й деінде.' })
    case 'home-screen':
      return t({ en: 'Safari has notifications only in PickMe opened from the Home Screen, so here the nudge will only show on screen.', uk: 'Safari дає сповіщення лише PickMe, відкритому з початкового екрана, тож тут поштовх показуватиметься лише на екрані.' })
    case 'unavailable':
      return t({ en: 'This browser has no notifications, so the nudge will only show on screen.', uk: 'Цей браузер не підтримує сповіщень, тож поштовх показуватиметься лише на екрані.' })
    case 'default':
      return t({ en: 'Allow notifications when the browser asks, or the nudge will only show on screen.', uk: 'Дозвольте сповіщення, коли браузер запитає, інакше поштовх показуватиметься лише на екрані.' })
    case 'granted':
      return null
  }
}
