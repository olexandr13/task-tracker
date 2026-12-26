import { MAX_CATEGORIES, MAX_CATEGORY_NAME_LENGTH, type LocalDay, type Period } from '../core'
import { describeDay } from './chartLabels'
import { t } from './language'

/**
 * How the Balance page reads (BAL-1). What the time comes to is worked out in
 * ../core/balance; wording is presentation, so it stays here. How its charts
 * read is shared with the activity log's (./chartLabels).
 */

/** The heading over the whole page. */
export const BALANCE_HEADING = t({ en: 'Work–rest balance', uk: 'Баланс роботи й відпочинку' })

/** What the page is for, and how time reaches it, in plain sentences. */
export const BALANCE_INTRO = [
  t({ en: 'See where your logged time went, and how many tasks you completed in each category. Helps to keep work/rest balance.', uk: 'Дивіться, куди пішов записаний час і скільки завдань ви виконали в кожній категорії. Допомагає тримати баланс роботи й відпочинку.' }),
  t({ en: 'Press a category under a chart to list what is behind it in that period: the time logged to it, or the tasks completed in it. Press it again to hide the list.', uk: 'Натисніть категорію під діаграмою, щоб побачити, що за нею стоїть у цьому періоді: записаний час або виконані завдання. Натисніть ще раз, щоб сховати список.' }),
]

/** The heading over the chart of time spent (BAL-6). */
export const TIME_HEADING = t({ en: 'Time spent', uk: 'Витрачений час' })

/** The heading over the chart of tasks completed (BAL-17). */
export const COMPLETIONS_HEADING = t({ en: 'Tasks completed', uk: 'Виконані завдання' })

export const PERIOD_CHOICES: readonly { readonly period: Period; readonly label: string }[] = [
  { period: 'today', label: t({ en: 'Today', uk: 'Сьогодні' }) },
  { period: 'week', label: t({ en: 'Week', uk: 'Тиждень' }) },
  { period: 'month', label: t({ en: 'Month', uk: 'Місяць' }) },
]

/** What the totals say when nothing was logged in the period (BAL-6). */
export const NOTHING_LOGGED: Record<Period, string> = {
  today: t({ en: 'No time logged today.', uk: 'Сьогодні час не записано.' }),
  week: t({ en: 'No time logged this week.', uk: 'Цього тижня час не записано.' }),
  month: t({ en: 'No time logged this month.', uk: 'Цього місяця час не записано.' }),
}

/** What the tasks chart says when nothing was completed in the period (BAL-17). */
export const NOTHING_COMPLETED: Record<Period, string> = {
  today: t({ en: 'No tasks completed today.', uk: 'Сьогодні завдань не виконано.' }),
  week: t({ en: 'No tasks completed this week.', uk: 'Цього тижня завдань не виконано.' }),
  month: t({ en: 'No tasks completed this month.', uk: 'Цього місяця завдань не виконано.' }),
}

/** The line for time on tasks bound to no category (BAL-5). */
export const OTHER_LABEL = t({ en: 'Other', uk: 'Інше' })

export const NO_CATEGORIES_HINT = t({ en: 'Add a category below to divide this time.', uk: 'Додайте категорію нижче, щоб розподілити цей час.' })

export const CATEGORIES_HELP = [
  t({ en: 'Add categories like "Work", "Routine" or "Rest", bind tags to them. Add tags to tasks. Then log time on a task.', uk: 'Додайте категорії на кшталт «Робота», «Рутина» чи «Відпочинок» і прив’яжіть до них теги. Додайте теги до завдань. Потім записуйте час на завданні.' }),
  t({ en: 'Time that was not a task can be logged to a category straight away: press "Log time" on it, say how long, and add a comment if you like.', uk: 'Час, що не був завданням, можна записати просто в категорію: натисніть на ній «Записати час», вкажіть тривалість і, за бажанням, коментар.' }),
  t({ en: 'To time it as it happens, press the play button on a category. It counts up until you press stop, and the time is then logged to the category. Only one timer runs at a time.', uk: 'Щоб засікти час одразу, натисніть на категорії кнопку запуску. Таймер рахує, доки ви не натиснете «Стоп», і тоді час записується в категорію. Одночасно працює лише один таймер.' }),
]

/** The button on a category that logs time straight to it (BAL-14). */
export const CATEGORY_TIME_BUTTON = t({ en: 'Log time', uk: 'Записати час' })

/** What the panel logging time to a category is called, and its button to a screen reader (BAL-14). */
export function describeCategoryTimeTitle(name: string): string {
  return t({ en: `Log time to ${name}`, uk: `Записати час у «${name}»` })
}

/** The button that starts the timer on a category, and the one that stops it (BAL-21). */
export function describeCategoryTimerButton(name: string, running: boolean): string {
  return running
    ? t({ en: `Stop the timer on ${name}`, uk: `Зупинити таймер: «${name}»` })
    : t({ en: `Start a timer on ${name}`, uk: `Запустити таймер: «${name}»` })
}

/** What the running timer's chip says its title does, when the timer is on a category (BAL-21). */
export const GO_TO_CATEGORY = t({ en: 'Go to the category', uk: 'Перейти до категорії' })

/** How to put the categories in order, said once there are two (BAL-20). */
export const CATEGORIES_ORDER_HINT = t({ en: 'Drag a category by its name to move it.', uk: 'Перетягніть категорію за назву, щоб перемістити її.' })

/** What the comment box on a category's panel says it is for when pointed at (BAL-14). */
export const CATEGORY_TIME_COMMENT_HINT = t({ en: 'Saved with the next time you log here.', uk: 'Збережеться з наступним записом часу тут.' })

/** The name over the sessions logged straight to a category (BAL-15). */
export const CATEGORY_TIME_LIST = t({ en: 'Logged here', uk: 'Записано тут' })

/** The heading over the sessions behind the piece pressed in the legend (BAL-16): `Time logged to Rest this week`. */
export function describeSessionsHeading(label: string, when: string): string {
  return t({ en: `Time logged to ${label} ${when}`, uk: `Час, записаний у «${label}» ${when}` })
}

/** What a session logged straight to a category, by hand or by its timer, is called in that list, for want of a task (BAL-16). */
export const STRAIGHT_SESSION = t({ en: 'Logged to the category', uk: 'Записано в категорію' })

/** What something divided between categories was split with: `split with Work and Chores`. */
function describeSplitWith(names: readonly string[]): string {
  const and = t({ en: 'and', uk: 'і' })
  const listed = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} ${and} ${names[names.length - 1]}`
  return t({ en: `split with ${listed}`, uk: `поділено з ${listed}` })
}

/** A session divided between categories, said beside when it was logged (BAL-16): `30m split with Work and Chores`. */
export function describeSharedSession(length: string, names: readonly string[]): string {
  return `${length} ${describeSplitWith(names)}`
}

/** The heading over the tasks behind the piece pressed in the tasks legend (BAL-19): `Tasks completed in Rest this week`. */
export function describeCompletionsHeading(label: string, when: string): string {
  return t({ en: `Tasks completed in ${label} ${when}`, uk: `Завдання, виконані в «${label}» ${when}` })
}

/** When a task was completed, in the list behind a piece (BAL-19): `Today`, or `Tue, Sep 15`. */
export function describeCompletedOn(day: LocalDay, today: LocalDay): string {
  return day === today ? t({ en: 'Today', uk: 'Сьогодні' }) : describeDay(day)
}

/** A completion divided between categories, said beside its day (BAL-19): `Today · split with Rest`. */
export function describeSharedCompletion(on: string, names: readonly string[]): string {
  return `${on} · ${describeSplitWith(names)}`
}

export const CATEGORY_NAME_TAKEN = t({ en: 'There is a category called that already.', uk: 'Категорія з такою назвою вже є.' })

export const CATEGORY_NAME_EMPTY = t({ en: 'Type a name for the category first.', uk: 'Спершу введіть назву категорії.' })

export const CATEGORY_NAME_TOO_LONG = t({
  en: `A category name can be at most ${String(MAX_CATEGORY_NAME_LENGTH)} characters, on one line.`,
  uk: `Назва категорії — щонайбільше ${String(MAX_CATEGORY_NAME_LENGTH)} символів в одному рядку.`,
})

/** Why a ninth category is refused (BAL-7). */
export const CATEGORY_LIMIT = t({
  en: `You can have up to ${String(MAX_CATEGORIES)} categories, one for each colour on the chart.`,
  uk: `Можна мати до ${String(MAX_CATEGORIES)} категорій — по одній на кожен колір діаграми.`,
})

/** What the period is called in a sentence: `today`, `this week`, `this month`. */
export const PERIOD_IN_A_SENTENCE: Record<Period, string> = { today: t({ en: 'today', uk: 'сьогодні' }), week: t({ en: 'this week', uk: 'цього тижня' }), month: t({ en: 'this month', uk: 'цього місяця' }) }

/** What the strip of categories over the tasks is called, to a screen reader (BAL-22). */
export const FILTER_LABEL = t({ en: 'Filter by category', uk: 'Фільтр за категорією' })

/** The button that turns the whole filter off (BAL-22). */
export const FILTER_CLEAR = t({ en: 'Show all', uk: 'Показати всі' })

/** What a list says when the filter leaves nothing in it (BAL-23). */
export const FILTER_EMPTY = t({
  en: 'No tasks here in the categories you chose. Press “Show all” to see the rest.',
  uk: 'Тут немає завдань у вибраних категоріях. Натисніть «Показати всі», щоб побачити решту.',
})

/** What a list says once every task the filter shows is done, the others being out of sight (BAL-23). */
export const FILTER_ALL_DONE = t({
  en: 'Everything here in the categories you chose is done. Great work!',
  uk: 'Усе тут у вибраних категоріях виконано. Чудова робота!',
})
