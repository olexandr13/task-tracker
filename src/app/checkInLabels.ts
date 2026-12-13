import type { HourSlot, HoursWindow, LocalTime } from '../core'
import type { NotifyPermission } from './browserNotification'
import { describeTimeOfDay } from './dueLabels'
import { plural, t } from './language'

/**
 * How the check-in reads on screen: the hours it asks about, the question it
 * asks, and what there is to say about how far it can reach (CHECKIN-1).
 *
 * The words for the mode itself — what it is for, what it does — are with the
 * other modes' (`modeLabels`).
 */

function onTheHour(hour: number): LocalTime {
  return `${String(hour % 24).padStart(2, '0')}:00`
}

/** The hour as its start: `09:00`. */
export function describeHour(hour: number): string {
  return describeTimeOfDay(onTheHour(hour))
}

/** Hours from one time to another: `09:00–22:00`. */
export function describeHours({ from, to }: HoursWindow): string {
  return `${describeTimeOfDay(from)}–${describeTimeOfDay(to)}`
}

/** An hour of a day as the stretch it is: `14:00–15:00`. */
export function describeSlot(slot: HourSlot): string {
  return `${onTheHour(slot.hour)}–${onTheHour(slot.hour + 1)}`
}

/** What the check-in asks (CHECKIN-4): `What did you do 14:00–15:00?` */
export function describeCheckInQuestion(slot: HourSlot): string {
  return t({ en: `What did you do ${describeSlot(slot)}?`, uk: `Що ви робили ${describeSlot(slot)}?` })
}

/** The day's other hours still to log, beside the question: `2 more hours not logged today`. */
export function describeOthersNotLogged(others: number): string | null {
  if (others === 0) return null
  return t({
    en: others === 1 ? '1 more hour not logged today' : `${String(others)} more hours not logged today`,
    uk: `Сьогодні не записано ще ${String(others)} ${plural(others, { en: ['hour', 'hours'], uk: ['годину', 'години', 'годин'] })}`,
  })
}

/**
 * The other side of the hours, which is the half worth saying outright: the
 * stretch nothing is asked about. Hours from one time to the same time shut
 * nothing out, and say so.
 */
export function describeCheckInSilence({ from, to }: HoursWindow): string {
  if (from === to) {
    return t({
      en: `Both ends at ${describeTimeOfDay(from)} means every hour: it asks all day and all night.`,
      uk: `Обидві межі о ${describeTimeOfDay(from)} — це щогодини: питає весь день і всю ніч.`,
    })
  }
  return t({
    en: `It asks nothing about the hours between ${describeTimeOfDay(to)} and ${describeTimeOfDay(from)}.`,
    uk: `Про години між ${describeTimeOfDay(to)} і ${describeTimeOfDay(from)} не питає.`,
  })
}

/**
 * What there is to say about this browser's notifications while the app is
 * open, or null where there is nothing to say. Everything is on screen too, so
 * this says what is being missed rather than that the check-in is broken.
 */
export function describeCheckInPermission(permission: NotifyPermission): string | null {
  switch (permission) {
    case 'denied':
      return t({ en: 'This browser is blocking notifications, so check-ins only show on screen. Allow them in the site’s settings to have them reach you elsewhere.', uk: 'Цей браузер блокує сповіщення, тож чек-іни показуються лише на екрані. Дозвольте їх у налаштуваннях сайту, щоб отримувати їх і деінде.' })
    case 'home-screen':
      return t({ en: 'Safari has notifications only in PickMe opened from the Home Screen, so here check-ins only show on screen.', uk: 'Safari дає сповіщення лише PickMe, відкритому з початкового екрана, тож тут чек-іни показуються лише на екрані.' })
    case 'unavailable':
      return t({ en: 'This browser has no notifications, so check-ins only show on screen.', uk: 'Цей браузер не підтримує сповіщень, тож чек-іни показуються лише на екрані.' })
    case 'default':
      return t({ en: 'Allow notifications when the browser asks, or check-ins only show on screen.', uk: 'Дозвольте сповіщення, коли браузер запитає, інакше чек-іни показуватимуться лише на екрані.' })
    case 'granted':
      return null
  }
}
