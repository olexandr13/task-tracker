import { toLocalTime } from '../core'
import type { NotifyPermission } from './browserNotification'
import { describeCheckInQuestion, describeOthersNotLogged } from './checkInLabels'
import { describeTimeOfDay } from './dueLabels'
import { describeNudgeNotice } from './nudgeLabels'
import type { StandingNotice } from './standingNotices'
import { t } from './language'

/**
 * How the Notifications page reads (NOTIF-1): what this browser allows, and
 * each notice still standing in the words its own notice uses, so the same
 * thing is never said two ways.
 */

/** What the time goal's notice says (TIME-19, NOTIF-3). */
export function describeGoalReached(title: string): string {
  return t({ en: `Time goal reached for “${title}”`, uk: `Ціль за часом досягнуто для «${title}»` })
}

/** One notice as a row reads it: what it says, a line under that where it has one, and what its button does. */
export interface NoticeWords {
  readonly text: string
  readonly detail: string | null
  readonly action: string
}

const OPEN_TASK = t({ en: 'Open task', uk: 'Відкрити завдання' })

export function describeNotice(notice: StandingNotice): NoticeWords {
  switch (notice.kind) {
    case 'goal':
      return { text: describeGoalReached(notice.title), detail: null, action: OPEN_TASK }
    case 'reminder':
      return {
        text: t({
          en: `Due at ${describeTimeOfDay(toLocalTime(notice.at))} · “${notice.title}”`,
          uk: `На ${describeTimeOfDay(toLocalTime(notice.at))} · «${notice.title}»`,
        }),
        detail: null,
        action: OPEN_TASK,
      }
    case 'check-in':
      return { text: describeCheckInQuestion(notice.slot), detail: describeOthersNotLogged(notice.others), action: t({ en: 'Log it', uk: 'Записати' }) }
    case 'nudge':
      return { text: describeNudgeNotice(notice.title, notice.quietHours), detail: null, action: OPEN_TASK }
  }
}

/** Where this browser stands on notifications (NOTIF-2): a heading, and what that means in a sentence or two. */
export function describeBrowserPermission(permission: NotifyPermission): { readonly heading: string; readonly text: string } {
  switch (permission) {
    case 'granted':
      return {
        heading: t({ en: 'Notifications are on', uk: 'Сповіщення ввімкнено' }),
        text: t({ en: 'This browser shows them while PickMe is open, even when you are in another tab or window.', uk: 'Цей браузер показує їх, поки PickMe відкрито, навіть якщо ви в іншій вкладці чи вікні.' }),
      }
    case 'default':
      return {
        heading: t({ en: 'Notifications are not allowed yet', uk: 'Сповіщення ще не дозволено' }),
        text: t({ en: 'Everything still shows on screen. Press “Allow notifications” and say yes to the browser to also hear it in another tab or window.', uk: 'Усе й далі показується на екрані. Натисніть «Дозволити сповіщення» й погодьтеся в браузері, щоб отримувати їх і в іншій вкладці чи вікні.' }),
      }
    case 'denied':
      return {
        heading: t({ en: 'This browser is blocking notifications', uk: 'Цей браузер блокує сповіщення' }),
        text: t({ en: 'Everything still shows on screen. To hear it in another tab or window, allow notifications in the site’s settings: the icon at the left of the address bar.', uk: 'Усе й далі показується на екрані. Щоб отримувати сповіщення в іншій вкладці чи вікні, дозвольте їх у налаштуваннях сайту — значок ліворуч в адресному рядку.' }),
      }
    case 'home-screen':
      return {
        heading: t({ en: 'Notifications need PickMe on the Home Screen', uk: 'Для сповіщень PickMe має бути на початковому екрані' }),
        text: t({ en: 'Everything still shows on screen. On an iPhone or iPad, Safari gives notifications only to apps opened from the Home Screen: press “Share”, then “Add to Home Screen”, open PickMe from there and press “Allow notifications”.', uk: 'Усе й далі показується на екрані. На iPhone чи iPad Safari дає сповіщення лише застосункам, відкритим з початкового екрана: натисніть «Поділитися», потім «На початковий екран», відкрийте PickMe звідти й натисніть «Дозволити сповіщення».' }),
      }
    case 'unavailable':
      return {
        heading: t({ en: 'This browser has no notifications', uk: 'Цей браузер не підтримує сповіщень' }),
        text: t({ en: 'Everything shows on screen only.', uk: 'Усе показується лише на екрані.' }),
      }
  }
}

export const ALLOW_NOTIFICATIONS = t({ en: 'Allow notifications', uk: 'Дозволити сповіщення' })

/**
 * Said under the browser's state whatever it is (PRIN-16): a notification needs
 * the app open to be posted, and a phone does not keep it open for long.
 */
export const NOTIFICATIONS_NEED_APP_OPEN =
  t({ en: 'Nothing reaches you while PickMe is closed. A phone pauses it soon after you switch to another app, and nothing more arrives until you come back.', uk: 'Коли PickMe закрито, нічого не надходить. Телефон призупиняє його невдовзі після переходу в інший застосунок, і нічого не приходить, доки ви не повернетеся.' })

/** The page with nothing standing (NOTIF-3). */
export const NOTHING_STANDING =
  t({ en: 'Nothing is waiting. A reminder, a nudge, a check-in or a case shows here until you answer or dismiss it.', uk: 'Нічого не чекає. Нагадування, поштовх, чек-ін чи кейс показуються тут, доки ви не відповісте чи не закриєте їх.' })

/** How many notices are standing, beside the page's entry (NOTIF-6), and read out with it. */
export function describeNoticeCount(count: number): string {
  return t({ en: count === 1 ? '1 waiting' : `${String(count)} waiting`, uk: `чекає: ${String(count)}` })
}
