import { MAX_AREA_NAME_LENGTH, MAX_AREAS, type AreaColor, type Period, type Progress } from '../core'
import { plural, t } from './language'

/**
 * How the Areas of life page reads (AREA-1). What the wheel comes to is worked
 * out in ../core/area; wording is presentation, so it stays here.
 */

/** The heading over the whole page. */
export const AREAS_HEADING = t({ en: 'Wheel of life', uk: 'Колесо життя' })

/** What the page is for and how a task reaches an area, in plain sentences, for its **i** (UI-73). */
export const AREAS_INTRO = [
  t({ en: 'See how your tasks spread across the areas of your life, and how many of them are done, today, this week or this month.', uk: 'Дивіться, як ваші завдання розподіляються між сферами життя і скільки з них виконано — сьогодні, цього тижня чи цього місяця.' }),
  t({ en: 'Add the areas that matter to you below, such as "Health", "Career" or "Family", and bind tags to each. A task carrying one of an area’s tags belongs to that area.', uk: 'Додайте нижче важливі для вас сфери, як-от «Здоров’я», «Кар’єра» чи «Сім’я», і прив’яжіть до кожної теги. Завдання з тегом сфери належить до цієї сфери.' }),
  t({ en: 'On the wheel, a wedge reaches further the more tasks its area has. The solid part is what is done. An area with no wedge has nothing to do in the period.', uk: 'На колесі сектор тим довший, чим більше завдань у його сфері. Суцільна частина — виконане. Сфера без сектора не має завдань у цьому періоді.' }),
  t({ en: 'Put the areas in order of priority by dragging them, the one that matters most at the top. The wheel goes round them in that order, clockwise from the top.', uk: 'Розставте сфери за пріоритетом, перетягуючи їх: найважливіша — угорі. Колесо проходить їх у цьому порядку, за годинниковою стрілкою від верху.' }),
]

/** The heading over the areas themselves, edited in place. */
export const AREAS_LIST_HEADING = t({ en: 'Areas', uk: 'Сфери' })

/** The line under that heading, once there are two areas to order (AREA-14). */
export const AREAS_ORDER_HINT = t({ en: 'Listed by priority, most important first. Drag an area by its name to move it.', uk: 'За пріоритетом, найважливіші — першими. Перетягніть сферу за назву, щоб перемістити її.' })

/** What the period is called in a sentence: `today`, `this week`, `this month`. */
const IN_A_SENTENCE: Record<Period, string> = {
  today: t({ en: 'today', uk: 'сьогодні' }),
  week: t({ en: 'this week', uk: 'цього тижня' }),
  month: t({ en: 'this month', uk: 'цього місяця' }),
}

/** An area's tasks of the period, in its legend row (AREA-6): `3 of 5 done`, or `No tasks`. */
export function describeAreaProgress(progress: Progress): string {
  return progress.total === 0
    ? t({ en: 'No tasks', uk: 'Немає завдань' })
    : t({ en: `${String(progress.completed)} of ${String(progress.total)} done`, uk: `Виконано ${String(progress.completed)} з ${String(progress.total)}` })
}

/** What the middle of the wheel says (AREA-7): the areas' tasks done of all of them. */
export function describeWheelCentre(progress: Progress): { readonly figure: string; readonly caption: string } {
  return { figure: `${String(progress.completed)}/${String(progress.total)}`, caption: t({ en: 'done', uk: 'виконано' }) }
}

/** What stands in for the wheel while no area has anything in the period (AREA-6). */
export function describeNothingInAreas(period: Period): string {
  return t({ en: `No tasks in your areas ${IN_A_SENTENCE[period]}.`, uk: `У ваших сферах ${IN_A_SENTENCE[period]} немає завдань.` })
}

/** The line under the legend about the period's tasks in no area (AREA-8), or null while there are none. */
export function describeOutside(progress: Progress, period: Period): string | null {
  if (progress.total === 0) return null
  const n = progress.total
  const tasks = n === 1 ? '1 task' : `${String(n)} tasks`
  return t({
    en: `${tasks} ${IN_A_SENTENCE[period]} ${n === 1 ? 'is' : 'are'} in no area. Tag ${n === 1 ? 'it' : 'them'} with an area’s tag to put ${n === 1 ? 'it' : 'them'} on the wheel.`,
    uk: `${String(n)} ${plural(n, { en: ['task', 'tasks'], uk: ['завдання', 'завдання', 'завдань'] })} ${IN_A_SENTENCE[period]} поза сферами. Додайте тег сфери, щоб показати їх на колесі.`,
  })
}

/** The whole wheel as one sentence, for a screen reader (AREA-6). */
export function describeWheel(
  period: Period,
  areas: readonly { readonly name: string; readonly progress: Progress }[],
): string {
  const each = areas.map(({ name, progress }) => `${name}: ${describeAreaProgress(progress).toLowerCase()}`)
  return t({ en: `Wheel of life ${IN_A_SENTENCE[period]}. ${each.join('; ')}.`, uk: `Колесо життя ${IN_A_SENTENCE[period]}. ${each.join('; ')}.` })
}

/** What the page says with no area yet (AREA-5). */
export const NO_AREAS = t({ en: 'No areas yet. Add the areas of your life below, such as Health, Career or Family, then bind tags to them.', uk: 'Сфер ще немає. Додайте нижче сфери свого життя, як-от Здоров’я, Кар’єра чи Сім’я, і прив’яжіть до них теги.' })

/** What an area with no tags says in its row (AREA-9). */
export const NO_AREA_TAGS = t({ en: 'No tags bound yet. Bind one so its tasks count here.', uk: 'Теги ще не прив’язано. Прив’яжіть тег, щоб його завдання враховувалися тут.' })

export const AREA_NAME_TAKEN = t({ en: 'There is an area called that already.', uk: 'Сфера з такою назвою вже є.' })

export const AREA_NAME_EMPTY = t({ en: 'Type a name for the area first.', uk: 'Спершу введіть назву сфери.' })

export const AREA_NAME_TOO_LONG = t({
  en: `An area name can be at most ${String(MAX_AREA_NAME_LENGTH)} characters, on one line.`,
  uk: `Назва сфери — щонайбільше ${String(MAX_AREA_NAME_LENGTH)} символів в одному рядку.`,
})

/** Why one area more than there can be is refused (AREA-2). */
export const AREA_LIMIT = t({
  en: `You can have up to ${String(MAX_AREAS)} areas, as many as the wheel has room to name.`,
  uk: `Можна мати до ${String(MAX_AREAS)} сфер — стільки, скільки вміщує колесо.`,
})

/** What each of the wheel's hues is called, for the colour picker and a screen reader (AREA-15). */
export const AREA_COLOR_NAMES: Record<AreaColor, string> = {
  blue: t({ en: 'Blue', uk: 'Синій' }),
  orange: t({ en: 'Orange', uk: 'Помаранчевий' }),
  teal: t({ en: 'Teal', uk: 'Бірюзовий' }),
  amber: t({ en: 'Amber', uk: 'Бурштиновий' }),
  pink: t({ en: 'Pink', uk: 'Рожевий' }),
  green: t({ en: 'Green', uk: 'Зелений' }),
  violet: t({ en: 'Violet', uk: 'Фіолетовий' }),
  red: t({ en: 'Red', uk: 'Червоний' }),
}

/** The choice that leaves an area's colour to the app (AREA-15). */
export const AREA_COLOR_AUTOMATIC = t({ en: 'Automatic', uk: 'Автоматично' })

/** What the colour panel says under its swatches (AREA-15). */
export const AREA_COLOR_HINT = t({ en: 'Automatic gives the area the first color no other area has.', uk: '«Автоматично» дає сфері перший колір, якого ще немає в інших сферах.' })
