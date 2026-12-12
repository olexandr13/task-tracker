import { offsetDay, toLocalDay, type CompletionSpan, type LocalDay } from '../core'
import { describeShortDate } from './dueLabels'
import { t } from './language'

/**
 * What heads each span of done tasks. The spans themselves live in ../core;
 * wording is presentation, so it stays here.
 */
export const COMPLETION_SPAN_LABELS: Record<CompletionSpan, string> = {
  today: t({ en: 'Done today', uk: 'Виконано сьогодні' }),
  yesterday: t({ en: 'Done yesterday', uk: 'Виконано вчора' }),
  last7Days: t({ en: 'Done in the last 7 days', uk: 'Виконано за останні 7 днів' }),
  last30Days: t({ en: 'Done in the last 30 days', uk: 'Виконано за останні 30 днів' }),
  earlier: t({ en: 'Done earlier', uk: 'Виконано раніше' }),
}

/**
 * What heads one undivided run of done tasks, where the view keeps them
 * together instead of dividing them by when they were finished.
 */
export const DONE_LABEL = t({ en: 'Done', uk: 'Виконано' })

/**
 * What a row standing for a day a repeating task was done on before says
 * (TASK-75): the day beside the title — *Yesterday*, or a short date — and,
 * for a screen reader, which task, which day, and where a tap on it goes.
 */
export function describePastCompletion(title: string, day: LocalDay, now: Date): { day: string; label: string } {
  const today = toLocalDay(now)
  const date = describeShortDate(day, now)
  const isToday = day === today
  const isYesterday = day === offsetDay(today, -1)
  const when = isToday
    ? t({ en: 'today', uk: 'сьогодні' })
    : isYesterday
      ? t({ en: 'yesterday', uk: 'вчора' })
      : t({ en: `on ${date}`, uk: date })
  return {
    day: isToday ? t({ en: 'Today', uk: 'Сьогодні' }) : isYesterday ? t({ en: 'Yesterday', uk: 'Вчора' }) : date,
    label: t({ en: `"${title}", done ${when}. Open the task`, uk: `«${title}», виконано ${when}. Відкрити завдання` }),
  }
}

/** What an opened span says while the tasks finished in it are on their way (TASK-74). */
export const SPAN_LOADING = t({ en: 'Loading…', uk: 'Завантаження…' })

/** What an opened span says when, loaded, it turns out to hold nothing (TASK-74). */
export const SPAN_EMPTY = t({ en: 'Nothing was finished in this time.', uk: 'За цей час нічого не завершено.' })

/**
 * What a box says when it will not tick a task with an open checklist item on
 * it (CHK-11). Short, because it is read mid-click: the parts are what the box
 * is waiting on, and the checklist is already on screen beside the words.
 */
export const OPEN_SUBTASKS_REFUSAL = t({ en: 'Complete subtasks first', uk: 'Спершу виконайте підзавдання' })
