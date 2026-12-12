import { MAX_AREA_NAME_LENGTH, MAX_AREAS, type AreaColor, type Period, type Progress } from '../core'

/**
 * How the Areas of life page reads (AREA-1). What the wheel comes to is worked
 * out in ../core/area; wording is presentation, so it stays here.
 */

/** The heading over the whole page. */
export const AREAS_HEADING = 'Wheel of life'

/** What the page is for and how a task reaches an area, in plain sentences, for its **i** (UI-73). */
export const AREAS_INTRO = [
  'See how your tasks spread across the areas of your life, and how many of them are done, today, this week or this month.',
  'Add the areas that matter to you below, such as "Health", "Career" or "Family", and bind tags to each. A task carrying one of an area’s tags belongs to that area.',
  'On the wheel, a wedge reaches further the more tasks its area has. The solid part is what is done. An area with no wedge has nothing to do in the period.',
  'Put the areas in order of priority by dragging them, the one that matters most at the top. The wheel goes round them in that order, clockwise from the top.',
]

/** The heading over the areas themselves, edited in place. */
export const AREAS_LIST_HEADING = 'Areas'

/** The line under that heading, once there are two areas to order (AREA-14). */
export const AREAS_ORDER_HINT = 'Listed by priority, most important first. Drag an area by its name to move it.'

/** What the period is called in a sentence: `today`, `this week`, `this month`. */
const IN_A_SENTENCE: Record<Period, string> = { today: 'today', week: 'this week', month: 'this month' }

/** An area's tasks of the period, in its legend row (AREA-6): `3 of 5 done`, or `No tasks`. */
export function describeAreaProgress(progress: Progress): string {
  return progress.total === 0 ? 'No tasks' : `${String(progress.completed)} of ${String(progress.total)} done`
}

/** What the middle of the wheel says (AREA-7): the areas' tasks done of all of them. */
export function describeWheelCentre(progress: Progress): { readonly figure: string; readonly caption: string } {
  return { figure: `${String(progress.completed)}/${String(progress.total)}`, caption: 'done' }
}

/** What stands in for the wheel while no area has anything in the period (AREA-6). */
export function describeNothingInAreas(period: Period): string {
  return `No tasks in your areas ${IN_A_SENTENCE[period]}.`
}

/** The line under the legend about the period's tasks in no area (AREA-8), or null while there are none. */
export function describeOutside(progress: Progress, period: Period): string | null {
  if (progress.total === 0) return null
  const tasks = progress.total === 1 ? '1 task' : `${String(progress.total)} tasks`
  return `${tasks} ${IN_A_SENTENCE[period]} ${progress.total === 1 ? 'is' : 'are'} in no area. Tag ${progress.total === 1 ? 'it' : 'them'} with an area’s tag to put ${progress.total === 1 ? 'it' : 'them'} on the wheel.`
}

/** The whole wheel as one sentence, for a screen reader (AREA-6). */
export function describeWheel(
  period: Period,
  areas: readonly { readonly name: string; readonly progress: Progress }[],
): string {
  const each = areas.map(({ name, progress }) => `${name}: ${describeAreaProgress(progress).toLowerCase()}`)
  return `Wheel of life ${IN_A_SENTENCE[period]}. ${each.join('; ')}.`
}

/** What the page says with no area yet (AREA-5). */
export const NO_AREAS = 'No areas yet. Add the areas of your life below, such as Health, Career or Family, then bind tags to them.'

/** What an area with no tags says in its row (AREA-9). */
export const NO_AREA_TAGS = 'No tags bound yet. Bind one so its tasks count here.'

export const AREA_NAME_TAKEN = 'There is an area called that already.'

export const AREA_NAME_EMPTY = 'Type a name for the area first.'

export const AREA_NAME_TOO_LONG = `An area name can be at most ${String(MAX_AREA_NAME_LENGTH)} characters, on one line.`

/** Why one area more than there can be is refused (AREA-2). */
export const AREA_LIMIT = `You can have up to ${String(MAX_AREAS)} areas, as many as the wheel has room to name.`

/** What each of the wheel's hues is called, for the colour picker and a screen reader (AREA-15). */
export const AREA_COLOR_NAMES: Record<AreaColor, string> = {
  blue: 'Blue',
  orange: 'Orange',
  teal: 'Teal',
  amber: 'Amber',
  pink: 'Pink',
  green: 'Green',
  violet: 'Violet',
  red: 'Red',
}

/** The choice that leaves an area's colour to the app (AREA-15). */
export const AREA_COLOR_AUTOMATIC = 'Automatic'

/** What the colour panel says under its swatches (AREA-15). */
export const AREA_COLOR_HINT = 'Automatic gives the area the first color no other area has.'
