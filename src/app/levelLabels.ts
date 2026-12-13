import {
  XP_ADD,
  XP_ADDS_A_DAY,
  XP_CHECKLIST_MAX,
  XP_CLEAR,
  XP_DONE,
  XP_FIRST_STEP,
  XP_GOAL_MAX,
  XP_GOAL_MINUTES,
  XP_GROWTH,
  XP_IDLE,
  XP_JOURNAL,
  XP_JOURNAL_FULL,
  XP_MISS_FACTOR,
  XP_OVERDUE,
  XP_OVERDUE_A_DAY,
  XP_TIME_MINUTES,
  offsetDay,
  toLocalDay,
  type LevelStanding,
  type LocalDay,
} from '../core'
import { describeDueDate } from './dueLabels'
import { describeAmount } from './rewardLabels'
import { t } from './language'

/**
 * How XP and the level read on screen (LVL). The rules live in ../core/xp;
 * wording is presentation, so it stays here. Every amount said here is read off
 * the rules' own numbers, so the explanation cannot drift from what is counted.
 */

export const LEVEL_HEADING = t({ en: 'Level', uk: 'Рівень' })

/** What the **i** beside the heading opens on (UI-73). */
export const XP_RULES_HEADING = t({ en: 'How XP works', uk: 'Як працює XP' })

/** What the page says in place of the level when the ledger could not be loaded (STORE-13). */
export const XP_NOT_LOADED = t({ en: 'Couldn’t load your XP. Reload to try again.', uk: 'Не вдалося завантажити ваш XP. Перезавантажте сторінку, щоб спробувати ще раз.' })

/** `+5`, `−3` — a minus sign rather than a hyphen — and `0`. */
export function describeXp(xp: number): string {
  if (xp > 0) return `+${describeAmount(xp)}`
  if (xp < 0) return `−${describeAmount(-xp)}`
  return '0'
}

/** `5 XP`, `1 234 XP`, `−40 XP`. */
export function describeXpAmount(xp: number): string {
  return xp < 0 ? `−${describeAmount(-xp)} XP` : `${describeAmount(xp)} XP`
}

/** How far into the level, as the bar's caption: `340 / 1 772 XP to level 8`. */
export function describeLevelProgress({ level, into, step }: LevelStanding): string {
  return t({ en: `${describeAmount(into)} / ${describeAmount(step)} XP to level ${String(level + 1)}`, uk: `${describeAmount(into)} / ${describeAmount(step)} XP до рівня ${String(level + 1)}` })
}

/** `Level 7`. */
export function describeLevel(level: number): string {
  return `${LEVEL_HEADING} ${String(level)}`
}

/** What the toast says when the level changes while the app is open (LVL-11). */
export function describeLevelChange(from: number, to: number): string {
  return to > from
    ? t({ en: `Level up! You reached level ${String(to)}.`, uk: `Новий рівень! Ви досягли рівня ${String(to)}.` })
    : t({ en: `Down to level ${String(to)}. Lost XP took it back.`, uk: `Знову рівень ${String(to)}. Втрачений XP повернув вас назад.` })
}

/** The day XP began, as the explanation says it: `XP counts from Oct 13, the day levels began.` */
export function describeXpBegan(day: LocalDay, now: Date): string {
  const when = describeDueDate(day, now)
  const today = toLocalDay(now)
  const said = day === today || day === offsetDay(today, -1) ? when.toLowerCase() : when
  return t({ en: `XP counts from ${said}, the day levels began.`, uk: `XP рахується від ${said} — дня, коли почалися рівні.` })
}

/** One line of the table of what gives and takes XP: what is done, and what it is worth. */
export interface XpRule {
  readonly what: string
  readonly xp: string
}

/** What gives XP (LVL-4 to LVL-9), in the order things are usually done. */
export const XP_GAINS: readonly XpRule[] = [
  { what: t({ en: `Add a task (the first ${String(XP_ADDS_A_DAY)} a day count)`, uk: `Додати завдання (враховуються перші ${String(XP_ADDS_A_DAY)} на день)` }), xp: describeXp(XP_ADD) },
  { what: t({ en: 'Finish a task, or a habit’s day', uk: 'Виконати завдання або день звички' }), xp: describeXp(XP_DONE) },
  {
    what: t({
      en: `… and for every ${String(XP_GOAL_MINUTES)} minutes of its time goal (up to ${describeXp(XP_GOAL_MAX)})`,
      uk: `… і за кожні ${String(XP_GOAL_MINUTES)} хвилин його цілі за часом (до ${describeXp(XP_GOAL_MAX)})`,
    }),
    xp: describeXp(1),
  },
  { what: t({ en: `… and for every item on its checklist (up to ${describeXp(XP_CHECKLIST_MAX)})`, uk: `… і за кожен пункт його чекліста (до ${describeXp(XP_CHECKLIST_MAX)})` }), xp: describeXp(1) },
  { what: t({ en: 'Earn points: a task’s reward, a bonus or a case', uk: 'Заробити бали: нагорода за завдання, бонус чи кейс' }), xp: t({ en: `${describeXp(1)} a point`, uk: `${describeXp(1)} за бал` }) },
  { what: t({ en: 'Clear everything in Today', uk: 'Виконати все в «Сьогодні»' }), xp: describeXp(XP_CLEAR.today) },
  { what: t({ en: 'Clear everything this week', uk: 'Виконати все цього тижня' }), xp: describeXp(XP_CLEAR.week) },
  { what: t({ en: 'Clear everything this month', uk: 'Виконати все цього місяця' }), xp: describeXp(XP_CLEAR.month) },
  {
    what: t({ en: 'Log time on a task, to a Balance category, or in the Activity log', uk: 'Записати час на завданні, у категорію балансу чи в журнал активності' }),
    xp: t({ en: `${describeXp(1)} per ${String(XP_TIME_MINUTES)} min`, uk: `${describeXp(1)} за ${String(XP_TIME_MINUTES)} хв` }),
  },
  { what: t({ en: 'Write anything in the journal', uk: 'Написати будь-що в щоденнику' }), xp: t({ en: `${describeXp(XP_JOURNAL)} a day`, uk: `${describeXp(XP_JOURNAL)} на день` }) },
  { what: t({ en: 'Fill every journal section with 5 lines', uk: 'Заповнити кожен розділ щоденника 5 рядками' }), xp: t({ en: `${describeXp(XP_JOURNAL_FULL)} more`, uk: `ще ${describeXp(XP_JOURNAL_FULL)}` }) },
]

/** What takes XP away (LVL-12 to LVL-14). */
export const XP_LOSSES: readonly XpRule[] = [
  { what: t({ en: 'Skip a habit’s day', uk: 'Пропустити день звички' }), xp: t({ en: '− its worth', uk: '− її вартість' }) },
  { what: t({ en: 'Miss a habit’s day (not done, not skipped)', uk: 'Пропустити день звички без позначки (не виконано й не пропущено)' }), xp: t({ en: `− ${String(XP_MISS_FACTOR)}× its worth`, uk: `− ${String(XP_MISS_FACTOR)}× її вартість` }) },
  { what: t({ en: 'A day ends with no task finished', uk: 'День закінчився без жодного виконаного завдання' }), xp: describeXp(-XP_IDLE) },
  {
    what: t({
      en: `A task is still overdue when a day ends (at most ${describeXp(-XP_OVERDUE_A_DAY)} a day)`,
      uk: `Наприкінці дня завдання досі прострочене (щонайбільше ${describeXp(-XP_OVERDUE_A_DAY)} на день)`,
    }),
    xp: t({ en: `${describeXp(-XP_OVERDUE)} each`, uk: `${describeXp(-XP_OVERDUE)} за кожне` }),
  },
  { what: t({ en: 'Take back anything above: untick it, delete it, or shorten the time', uk: 'Скасувати будь-що з переліченого: зняти позначку, видалити чи скоротити час' }), xp: t({ en: 'what it gave', uk: 'те, що воно дало' }) },
]

/** What the table leaves to be said, in plain sentences under it. */
export const XP_NOTES: readonly string[] = [
  t({
    en: `A habit’s worth is what doing it gives: ${String(XP_DONE)}, more for its time goal and checklist, and 1 for each of its points. A 1-point habit with no goal is worth ${String(XP_DONE + 1)}.`,
    uk: `Вартість звички — те, що дає її виконання: ${String(XP_DONE)}, більше за ціль за часом і чекліст, і 1 за кожен її бал. Звичка на 1 бал без цілі коштує ${String(XP_DONE + 1)}.`,
  }),
  t({ en: 'Spending points on prizes never costs XP.', uk: 'Витрачання балів на призи ніколи не забирає XP.' }),
  t({
    en: `Everyone starts at level 0. Level 1 takes ${String(XP_FIRST_STEP)} XP, each level after takes ${String(Math.round((XP_GROWTH - 1) * 100))}% more than the one before, and there is no top level.`,
    uk: `Усі починають з рівня 0. Рівень 1 потребує ${String(XP_FIRST_STEP)} XP, кожен наступний — на ${String(Math.round((XP_GROWTH - 1) * 100))}% більше за попередній, і найвищого рівня немає.`,
  }),
  t({ en: 'Lose XP and your level can drop too, but XP never goes below 0.', uk: 'Якщо втратити XP, рівень теж може знизитися, але XP ніколи не падає нижче 0.' }),
]
