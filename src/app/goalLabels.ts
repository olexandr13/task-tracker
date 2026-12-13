import { goalPercent, isGoalReached, type GoalProgress } from '../core'
import { t } from './language'

/**
 * How the goals read (GOAL-1). The rules live in ../core/goal; wording is
 * presentation, so it stays here.
 */

export const GOALS_HEADING = t({ en: 'Goals', uk: 'Цілі' })

/** What the page is for and how it is used, in plain sentences, one thing each (UI-73). */
export const GOALS_INTRO = [
  t({ en: 'A goal is something bigger that your tasks add up to, like "Run a half marathon".', uk: 'Ціль — це щось більше, до чого складаються ваші завдання, як-от «Пробігти півмарафон».' }),
  t({ en: 'Type a name in the box and press "Add" to make one. The goal opens, so you can add its tasks right away.', uk: 'Введіть назву в поле й натисніть «Додати», щоб створити ціль. Вона відкриється, тож можна одразу додати її завдання.' }),
  t({ en: 'To link a task you already have, right-click it and choose the goal, or open the task and press the target button.', uk: 'Щоб прив’язати наявне завдання, клацніть його правою кнопкою й виберіть ціль або відкрийте завдання й натисніть кнопку з мішенню.' }),
  t({ en: 'A task counts towards one goal at a time.', uk: 'Завдання враховується лише для однієї цілі.' }),
  t({ en: 'The bar shows how many of the goal’s tasks are done. A repeating task counts as done once today’s is done.', uk: 'Смуга показує, скільки завдань цілі виконано. Повторюване завдання вважається виконаним, щойно виконано сьогоднішнє.' }),
  t({ en: 'Press the pencil to rename a goal and "×" to delete it. Its tasks stay; they just stop counting towards it.', uk: 'Натисніть олівець, щоб перейменувати ціль, і «×», щоб видалити її. Її завдання лишаються, просто перестають враховуватися.' }),
] as const

export const GOAL_NAME_TAKEN = t({ en: 'There is a goal called that already.', uk: 'Ціль із такою назвою вже є.' })

export const NO_GOALS = t({ en: 'No goals yet. Name one above, then link the tasks that move it forward.', uk: 'Цілей ще немає. Назвіть одну вгорі, а потім прив’яжіть завдання, що її наближають.' })

/** `No tasks yet`, `3 of 4 done`, `All 4 done`: the count under a goal's bar (GOAL-7, GOAL-8). */
export function describeGoalProgress(progress: GoalProgress): string {
  if (progress.total === 0) return t({ en: 'No tasks yet', uk: 'Завдань ще немає' })
  if (isGoalReached(progress)) return progress.total === 1 ? t({ en: 'Its task is done', uk: 'Її завдання виконано' }) : t({ en: `All ${String(progress.total)} done`, uk: `Усі ${String(progress.total)} виконано` })
  return t({ en: `${String(progress.done)} of ${String(progress.total)} done`, uk: `Виконано ${String(progress.done)} з ${String(progress.total)}` })
}

/** `75%`, or a dash for a goal no task serves yet, which is no share of anything (GOAL-8). */
export function describeGoalPercent(progress: GoalProgress): string {
  const percent = goalPercent(progress)
  return percent === null ? '—' : `${String(percent)}%`
}

/**
 * A goal on the Goals page as a screen reader hears its button, the bar inside
 * it being drawn rather than heard there: `Get fit: 3 of 4 done, 75%`.
 */
export function describeGoalButton(name: string, progress: GoalProgress): string {
  const caption = describeGoalProgress(progress)
  return progress.total === 0 ? `${name}: ${caption.toLowerCase()}` : `${name}: ${caption}, ${describeGoalPercent(progress)}`
}

/** The deletion asked about in the app's own sheet (GOAL-17, UI-74). */
export function askDeleteGoal(name: string) {
  return {
    question: t({ en: `Delete the goal "${name}"?`, uk: `Видалити ціль «${name}»?` }),
    lines: [t({ en: 'Its tasks stop counting towards it.', uk: 'Її завдання перестануть враховуватися.' }), t({ en: 'The tasks themselves are not deleted.', uk: 'Самі завдання не видаляються.' })],
    confirm: t({ en: 'Delete', uk: 'Видалити' }),
  }
}
