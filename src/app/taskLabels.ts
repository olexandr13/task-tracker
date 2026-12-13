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
  urgent: t({ en: 'Urgent', uk: 'Терміново' }),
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
