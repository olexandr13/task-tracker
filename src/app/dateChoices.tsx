import type { ReactNode } from 'react'
import {
  dueAgainOn,
  isComplete,
  isPickable,
  isSkippedToday,
  nextWeekDueDay,
  offsetDay,
  repeatsEveryDay,
  toLocalDay,
  type LocalDay,
  type PickableDays,
  type Repeat,
  type Task,
} from '../core'
import { CalendarPickIcon } from './components/CalendarPickIcon'
import { CalendarRemoveIcon } from './components/CalendarRemoveIcon'
import { NextWeekIcon } from './components/NextWeekIcon'
import { SkipIcon } from './components/SkipIcon'
import { SunIcon } from './components/SunIcon'
import { SunriseIcon } from './components/SunriseIcon'
import { describeShortDate } from './dueLabels'
import { describeRestSpentHint } from './habitLabels'
import { describeSkipCostHint } from './rewardLabels'
import type { SkipOutcome } from './taskActions'
import { t } from './language'

/** A quick date choice, drawn as an icon: its label is its name, and its tooltip unless it has a hint. */
export interface DateChoice {
  label: string
  icon: ReactNode
  /** The tooltip, where the label alone does not say which day the choice leads to. */
  hint?: string
  /** For a day to set: whether it is the day already set. For the skip, whether today is skipped. Left out for an action. */
  checked?: boolean
  onSelect: () => void
}

/** Skipping a repeating task's occurrence: the day that moves it on to, and doing it. */
export interface SkipChoice {
  to: LocalDay
  /**
   * The points skipping takes, said beside the choice before it is made
   * (HAB-34). Left out, or 0, where it costs nothing — a rest pays for it
   * (HAB-36), a task that is not a habit, one with no reward — or while Rewards
   * is off (FEAT-3).
   */
  cost?: number
  /**
   * The rests the habit has, where the skip would spend one of them instead of
   * points (HAB-36). Left out where it would spend none.
   */
  rests?: number
  /**
   * What is said where the skip was pressed if it is turned down (HAB-38): no
   * rest left and no reward to pay with. Left out where it cannot be — a task
   * that is not a habit, or rests not limited.
   */
  noRest?: string
  /** Skips, or says it was turned down: the choice then answers in place rather than closing. */
  onSkip: () => SkipOutcome
}

/**
 * What a skip does besides moving the task on, for its tooltip and a screen
 * reader (HAB-35): what it costs, or the rest it spends; null where neither.
 */
export function describeSkipEffect({ cost, rests }: Pick<SkipChoice, 'cost' | 'rests'>): string | null {
  if (cost !== undefined && cost > 0) return describeSkipCostHint(cost)
  return rests === undefined ? null : describeRestSpentHint(rests)
}

/** A skip's tooltip: where it moves the task, and what it costs or spends — `Skip to Sep 17 · It costs 6 points`. */
export function describeSkipHint(skip: Pick<SkipChoice, 'to' | 'cost' | 'rests'>, now: Date): string {
  const effect = describeSkipEffect(skip)
  const date = describeShortDate(skip.to, now)
  const to = t({ en: `Skip to ${date}`, uk: `Пропустити до ${date}` })
  return effect === null ? to : `${to} · ${effect}`
}

interface DateChoicesOptions {
  /**
   * The day the task is due — a one-off's date, or the day a repeating task's
   * rule gives it (`dueDay`) — which is the one marked as chosen. A skip moves
   * the task on to the rule's next day (RPT-34), so the mark moves with it.
   */
  due: LocalDay | null
  /**
   * A one-off's own date, which **Remove date** takes away; null where there is
   * none to take. A repeating task's day comes from its rule, so it has nothing
   * here to remove.
   */
  scheduled: LocalDay | null
  now: Date
  /** The task's rule, or null for a one-off: what a day picked does to it, which each day's tooltip says. */
  rule: Repeat | null
  /** The days that can be picked (`pickableDays`), or null where none can (DUE-27). */
  pickable: PickableDays | null
  /** Left out where there is no occurrence to skip. */
  skip?: SkipChoice
  /** Taking back a habit's rest today (HAB-31): the skip, drawn as pressed. Left out unless today is a rest. */
  unskip?: () => void
  onChange: (day: LocalDay | null) => void
  /** Asking for any other day than the quick ones. Left out where a calendar is on show already. */
  onSelectDate?: () => void
}

/**
 * What picking a day does to a habit whose first day has yet to go by: it is
 * the day its rule starts on (DUE-18). Said in the tooltip of every day there is
 * to pick — these choices and the calendar's own days (DUE-12).
 */
export const STARTS_REPEAT = t({ en: 'Starts the repeat', uk: 'Починає повторення' })

/**
 * What picking a day does to any other repeating task: the occurrence in play
 * is due on it instead of its own day, and the rule carries on after it (DUE-18).
 */
export const THIS_TIME_ONLY = t({ en: 'This time only', uk: 'Лише цього разу' })

/** What a day picked does beyond setting it, said in each day's tooltip; nothing for a one-off. */
export function dayHint(rule: Repeat | null): string | undefined {
  if (rule === null) return undefined
  return repeatsEveryDay(rule) ? STARTS_REPEAT : THIS_TIME_ONLY
}

/**
 * The quick date choices, the same wherever a day is set — a task's menu and the
 * date panel: today, tomorrow, next week, skipping a repeating task's occurrence,
 * any other day where there is no calendar beside them, and taking the day away.
 * A tooltip is a few words: the day is spelled out only where the name does not
 * already say it, and on a repeating task every day says what it does to the
 * rule, since the menu and the row's strip have no panel note to say it once.
 *
 * A day is offered only where it can be picked (DUE-27), so nothing here is a
 * button that does nothing: a habit that has begun offers its skip alone, and a
 * repeating task done for now offers nothing at all.
 *
 * The day marked is the one the task is due on, so it says the same as the
 * schedule button does.
 */
export function dateChoices({
  due,
  scheduled,
  now,
  rule,
  pickable,
  skip,
  unskip,
  onChange,
  onSelectDate,
}: DateChoicesOptions): DateChoice[] {
  const today = toLocalDay(now)
  const suffix = dayHint(rule)
  const day = (label: string, icon: ReactNode, choice: LocalDay, hint?: string): DateChoice[] =>
    isPickable(pickable, choice)
      ? [
          {
            label,
            icon,
            // Only a day says what it does to the rule: skipping moves the task on
            // inside it, and Select date opens the panel rather than choosing yet.
            hint: suffix === undefined ? hint : `${hint ?? label} · ${suffix}`,
            checked: choice === due,
            onSelect: () => { onChange(choice) },
          },
        ]
      : []
  const nextWeek = nextWeekDueDay(now)
  const nextWeekLabel = t({ en: 'Next week', uk: 'Наступного тижня' })

  return [
    ...day(t({ en: 'Today', uk: 'Сьогодні' }), <SunIcon />, today),
    ...day(t({ en: 'Tomorrow', uk: 'Завтра' }), <SunriseIcon />, offsetDay(today, 1)),
    ...day(nextWeekLabel, <NextWeekIcon />, nextWeek, `${nextWeekLabel} · ${describeShortDate(nextWeek, now)}`),
    ...(unskip !== undefined
      ? [
          {
            label: t({ en: 'Skipped', uk: 'Пропущено' }),
            icon: <SkipIcon />,
            hint: t({ en: 'Skipped today · Take it back', uk: 'Пропущено сьогодні · Скасувати' }),
            checked: true,
            onSelect: unskip,
          },
        ]
      : skip !== undefined
        ? [
            {
              label: t({ en: 'Skip occurrence', uk: 'Пропустити раз' }),
              icon: <SkipIcon />,
              hint: describeSkipHint(skip, now),
              onSelect: skip.onSkip,
            },
          ]
        : []),
    ...(onSelectDate === undefined || pickable === null
      ? []
      : [{ label: t({ en: 'Select date', uk: 'Вибрати дату' }), icon: <CalendarPickIcon />, onSelect: onSelectDate }]),
    ...(scheduled === null || rule !== null
      ? []
      : [{ label: t({ en: 'Remove date', uk: 'Прибрати дату' }), icon: <CalendarRemoveIcon />, onSelect: () => { onChange(null) } }]),
  ]
}

/**
 * Whether a habit is resting today (HAB-31): its Date row then offers the skip
 * pressed, which takes the rest back, rather than a day — picking one would
 * start it again and wipe its record (DUE-27). A rule with gaps takes today
 * back by picking it (DUE-26), so this is a habit's alone.
 */
export function restsToday(task: Task, now: Date): boolean {
  return task.repeat !== null && repeatsEveryDay(task.repeat) && !isComplete(task, now) && isSkippedToday(task, now)
}

/**
 * What the schedule says in place of a calendar where a repeating task has no
 * day to pick (DUE-27): why, and what there is to do instead. Nothing where a
 * day can be picked.
 */
export function noDayNote(task: Task, pickable: PickableDays | null, now: Date): string | undefined {
  if (pickable !== null || task.repeat === null) return undefined

  if (repeatsEveryDay(task.repeat)) {
    if (isComplete(task, now)) {
      return t({
        en: 'Done for today. A habit is due every day, so there is no other day to move it to.',
        uk: 'На сьогодні виконано. Звичка щоденна, тож перенести її на інший день не можна.',
      })
    }
    if (isSkippedToday(task, now)) {
      return t({
        en: 'Today is a rest. A habit is due every day, so press "Skipped" to take the rest back.',
        uk: 'Сьогодні перепочинок. Звичка щоденна, тож натисніть «Пропущено», щоб скасувати перепочинок.',
      })
    }
    return t({
      en: 'A habit is due every day, so there is no other day to move it to. Use "Skip" to rest today.',
      uk: 'Звичка щоденна, тож перенести її на інший день не можна. Скористайтеся «Пропустити», щоб відпочити сьогодні.',
    })
  }

  const again = dueAgainOn(task, now)
  if (again === null) return t({ en: 'Done for now.', uk: 'Поки що виконано.' })
  const tomorrow = again === offsetDay(toLocalDay(now), 1)
  const date = describeShortDate(again, now)
  return t({
    en: `Done for now. It is due again ${tomorrow ? 'tomorrow' : `on ${date}`}, and can be moved once it is to do.`,
    uk: `Поки що виконано. Наступного разу — ${tomorrow ? 'завтра' : date}; тоді його можна буде перенести.`,
  })
}

/**
 * What the calendar says when a day it shows cannot be picked (DUE-27): a day
 * gone by, or one past the day before the rule comes round again — pointing to
 * the skip where there is one to press, which the add row has not.
 */
export function refusedDayNote(pickable: PickableDays | null, day: LocalDay, now: Date, canSkip: boolean): string {
  if (pickable?.first != null && day < pickable.first) {
    return t({
      en: 'Pick today or a later day. A repeating task cannot be due on a day that has gone by.',
      uk: 'Виберіть сьогодні або пізніший день. Повторюване завдання не може припадати на день, що минув.',
    })
  }

  const next = pickable?.last == null ? null : offsetDay(pickable.last, 1)
  if (next === null) return t({ en: 'This day cannot be picked.', uk: 'Цей день вибрати не можна.' })

  const date = describeShortDate(next, now)
  const before = t({
    en: `The next one is due on ${date}, so pick a day before then.`,
    uk: `Наступне — ${date}, тож виберіть день до нього.`,
  })
  return canSkip ? `${before} ${t({ en: 'To pass this one over, use "Skip".', uk: 'Щоб пропустити це, скористайтеся «Пропустити».' })}` : before
}
