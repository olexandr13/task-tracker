import { currentLanguage, locale, t } from './language'

/**
 * How time spent reads on screen, and how it is typed. The rules for goals and
 * sessions live in ../core; wording is presentation, so it stays here.
 */

/** `45m`, `1h`, `1h 30m`. */
export function describeDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  // Typed back into a box as it reads, so whatever it says is read again (`readDuration`).
  if (currentLanguage() === 'uk') {
    if (hours === 0) return `${String(rest)} хв`
    return rest === 0 ? `${String(hours)} год` : `${String(hours)} год ${String(rest)} хв`
  }
  if (hours === 0) return `${String(rest)}m`
  return rest === 0 ? `${String(hours)}h` : `${String(hours)}h ${String(rest)}m`
}

/**
 * A session's length in whole minutes, as time is shown everywhere: its seconds
 * count toward the total, not on screen. A timer's run under a minute is `<1m`.
 */
export function describeSessionLength(seconds: number): string {
  return seconds < 60 ? t({ en: '<1m', uk: '<1 хв' }) : describeDuration(Math.floor(seconds / 60))
}

/** As `describeDuration`, closed up to fit under a row's control: `1h30`. */
function describeDurationShort(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (currentLanguage() === 'uk') {
    if (hours === 0) return `${String(rest)}хв`
    return rest === 0 ? `${String(hours)}год` : `${String(hours)}:${String(rest).padStart(2, '0')}`
  }
  if (hours === 0) return `${String(rest)}m`
  return rest === 0 ? `${String(hours)}h` : `${String(hours)}h${String(rest).padStart(2, '0')}`
}

/** What a row spells out under its clock: `20m/1h`, or the time alone without a goal: `20m`. */
export function describeTimeProgress(spent: number, goal: number | null): string {
  return goal === null ? describeDurationShort(spent) : `${describeDurationShort(spent)}/${describeDurationShort(goal)}`
}

/** What the clock says about itself, to a screen reader and as its tooltip: `20m of 1h`. */
export function describeTimeSummary(spent: number, goal: number | null): string {
  if (goal === null) {
    return spent === 0
      ? t({ en: 'No time goal', uk: 'Без цілі за часом' })
      : t({ en: `${describeDuration(spent)} spent`, uk: `Витрачено ${describeDuration(spent)}` })
  }
  return t({ en: `${describeDuration(spent)} of ${describeDuration(goal)}`, uk: `${describeDuration(spent)} з ${describeDuration(goal)}` })
}

/**
 * A live run as a clock: `0:45`, `12:05`, `1:02:03`. Seconds always show so a
 * short run is still visibly moving.
 */
export function describeElapsedClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const rest = seconds % 60
  const mm = String(minutes).padStart(hours > 0 ? 2 : 1, '0')
  const ss = String(rest).padStart(2, '0')
  return hours > 0 ? `${String(hours)}:${mm}:${ss}` : `${String(minutes)}:${ss}`
}

/** What a row says while a timer is running: `12m running`. */
export function describeTimerRunning(elapsedSeconds: number): string {
  const minutes = Math.floor(elapsedSeconds / 60)
  return t({ en: `${describeDurationShort(minutes)} running`, uk: `Триває ${describeDurationShort(minutes)}` })
}

/** When a session was logged: its time today, or the day and time before that. */
export function describeLoggedAt(loggedAt: string, now: Date): string {
  const at = new Date(loggedAt)
  const time = new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(at)
  const sameDay =
    at.getFullYear() === now.getFullYear() && at.getMonth() === now.getMonth() && at.getDate() === now.getDate()
  if (sameDay) return time
  return `${new Intl.DateTimeFormat(locale(), { month: 'short', day: 'numeric' }).format(at)}, ${time}`
}

// English units, and the Ukrainian the boxes are filled with when the app is in Ukrainian (LANG-1).
const MINUTES = String.raw`(?:m|min|mins|minutes?|хв|хвилин[аи]?)`
const HOURS = String.raw`(?:h|hr|hrs|hours?|г|год|годин[аи]?)`

/** `90`, `90m`, `90 min`. */
const JUST_MINUTES = new RegExp(String.raw`^(\d+)\s*${MINUTES}?$`)
/** `1h`, `1.5h`, `1h30`, `1h 30m`, `2 hours 15 min`. */
const HOURS_AND_MINUTES = new RegExp(String.raw`^(\d+(?:[.,]\d+)?)\s*${HOURS}\s*(?:(\d+)\s*${MINUTES}?)?$`)
/** `1:30`. */
const CLOCK = /^(\d+):([0-5]\d)$/

/**
 * What a length box understands, as its **i** shows it (TIME-11): what to type,
 * and what it means. Each one parses to a session (durationLabels.test.ts).
 */
export const LENGTH_EXAMPLES: ReadonlyArray<{ typed: readonly string[]; means: string }> = [
  { typed: ['25'], means: t({ en: 'A number on its own is minutes.', uk: 'Просто число — це хвилини.' }) },
  { typed: currentLanguage() === 'uk' ? ['25m', '25 хв'] : ['25m', '25 min'], means: t({ en: 'Minutes.', uk: 'Хвилини.' }) },
  { typed: currentLanguage() === 'uk' ? ['2h', '2 год'] : ['2h', '2 hours'], means: t({ en: 'Hours.', uk: 'Години.' }) },
  { typed: ['1.5h'], means: t({ en: 'Part of an hour: this is 1 hour 30 minutes.', uk: 'Частина години: це 1 година 30 хвилин.' }) },
  { typed: currentLanguage() === 'uk' ? ['1h30', '1 год 30 хв'] : ['1h30', '1h 30m'], means: t({ en: 'Hours and minutes.', uk: 'Години й хвилини.' }) },
  { typed: ['1:30'], means: t({ en: 'Hours and minutes, written as on a clock.', uk: 'Години й хвилини, як на годиннику.' }) },
]

/**
 * Minutes from what was typed, the ways a person writes a length of time: a
 * bare number is minutes. Null for anything else. Whether the length is one a
 * goal or a session can be is the caller's to ask of ../core.
 */
export function parseDuration(text: string): number | null {
  const typed = text.trim().toLowerCase()

  const clock = CLOCK.exec(typed)
  if (clock !== null) return Number(clock[1]) * 60 + Number(clock[2])

  const minutes = JUST_MINUTES.exec(typed)
  if (minutes !== null) return Number(minutes[1])

  const hours = HOURS_AND_MINUTES.exec(typed)
  if (hours !== null) return Math.round(Number(hours[1]?.replace(',', '.')) * 60) + Number(hours[2] ?? 0)

  return null
}
