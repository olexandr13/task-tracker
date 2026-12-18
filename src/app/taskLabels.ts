import type { Priority } from '../core'
import { t } from './language'

/**
 * The words a task's row, its sheet and the add sheet share (LANG-1): what each
 * thing a task carries is called, and the action that goes with it. In one place
 * so the three say the same in every language.
 */
export const TASK_WORDS = {
  date: t({ en: 'Date', uk: 'Дата' }),
  schedule: t({ en: 'Schedule', uk: 'Розклад' }),
  actions: t({ en: 'Actions', uk: 'Дії' }),
  time: t({ en: 'Time', uk: 'Час' }),
  list: t({ en: 'List', uk: 'Список' }),
  goal: t({ en: 'Goal', uk: 'Ціль' }),
  noGoal: t({ en: 'No goal', uk: 'Без цілі' }),
  tags: t({ en: 'Tags', uk: 'Теги' }),
  priority: t({ en: 'Priority', uk: 'Пріоритет' }),
  inactive: t({ en: 'Inactive', uk: 'Неактивне' }),
  reward: t({ en: 'Reward', uk: 'Нагорода' }),
  description: t({ en: 'Description', uk: 'Опис' }),
  addDescription: t({ en: 'Add a description', uk: 'Додати опис' }),
  addChecklist: t({ en: 'Add a checklist', uk: 'Додати чекліст' }),
  duplicate: t({ en: 'Duplicate', uk: 'Дублювати' }),
  delete: t({ en: 'Delete', uk: 'Видалити' }),
  skip: t({ en: 'Skip', uk: 'Пропустити' }),
  skipped: t({ en: 'Skipped', uk: 'Пропущено' }),
  dragToMove: t({ en: 'Drag to move', uk: 'Перетягніть, щоб перемістити' }),
} as const

/** What each priority is called, among the others to choose from (TASK-60). */
export const PRIORITY_WORDS: Readonly<Record<Priority, string>> = {
  high: t({ en: 'High', uk: 'Високий' }),
  normal: t({ en: 'Normal', uk: 'Звичайний' }),
  low: t({ en: 'Low', uk: 'Низький' }),
}

/** A task's priority on its own, `High priority`, or null for a normal one, which is nothing to say. */
export function describePriority(priority: Priority): string | null {
  switch (priority) {
    case 'high':
      return t({ en: 'High priority', uk: 'Високий пріоритет' })
    case 'low':
      return t({ en: 'Low priority', uk: 'Низький пріоритет' })
    case 'normal':
      return null
  }
}

/** A control's name on one task, for a screen reader: `Tags for "Call Mum"`. */
export function forTask(name: string, title: string): string {
  return t({ en: `${name} for "${title}"`, uk: `${name}: «${title}»` })
}

/** `3 of 5 done`, for a checklist. */
export function describeChecklistDone(done: number, total: number): string {
  return t({ en: `${String(done)} of ${String(total)} done`, uk: `виконано ${String(done)} з ${String(total)}` })
}

/** What a tag may be, said under its box when it is not. */
export const TAG_RULE = t({
  en: 'A tag is one word, without \\ / " # : * ? < > | or commas.',
  uk: 'Тег — це одне слово без \\ / " # : * ? < > | і ком.',
})
