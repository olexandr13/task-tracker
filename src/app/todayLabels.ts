import type { TodayBlock } from '../core'
import { t } from './language'

/**
 * How the blocks of Today read (LIST-28), over the tasks and on their page of
 * Settings (LIST-30). Which task goes in which is ../core/todayBlocks.
 */
export const TODAY_BLOCK_LABELS: Readonly<Record<TodayBlock, string>> = {
  must: t({ en: 'Must do', uk: 'Обов’язкові' }),
  nice: t({ en: 'Nice to do', uk: 'Гарно зробити' }),
  spare: t({ en: 'If there’s energy left', uk: 'Якщо лишаться сили' }),
}

/** The same blocks as the milestones of a progress bar (PROG-18), short enough to share a line with its period. */
export const MILESTONE_LABELS: Readonly<Record<TodayBlock, string>> = {
  ...TODAY_BLOCK_LABELS,
  spare: t({ en: 'If there’s energy left', uk: 'Якщо є сили' }),
}

/** What Today says once nothing that must be done is left, with other tasks still open (LIST-32). */
export const MUST_CLEARED = t({
  en: 'Everything you must do today is done. Great work! The rest is optional.',
  uk: 'Усе обов’язкове на сьогодні виконано. Чудова робота! Решта — за бажанням.',
})

export const MUST_INTRO = t({
  en: 'A task for today goes in this block if any of these is true of it.',
  uk: 'Завдання на сьогодні потрапляє в цей блок, якщо для нього виконується хоч одна з умов.',
})

export const SPARE_INTRO = t({
  en: 'These tasks stay folded at the foot of Today until you open them. A task that must be done is never put here.',
  uk: 'Ці завдання згорнуті внизу сторінки «Сьогодні», доки ви їх не відкриєте. Обов’язкові завдання сюди не потрапляють.',
})

export const NICE_INTRO = t({
  en: 'Every other task for today goes here, so there is nothing to set.',
  uk: 'Сюди потрапляють усі інші завдання на сьогодні, тож налаштовувати тут нічого.',
})
