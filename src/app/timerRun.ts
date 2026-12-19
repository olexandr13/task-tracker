import { elapsedSeconds } from '../core'

/** A live timer on a task (TIME-15) or a Balance category (BAL-21), as its panel and its controls show it. */
export interface TimerRun {
  readonly running: boolean
  readonly startedAt: string | null
  /** Wall clock while the timer ticks; ignored when not running. */
  readonly clock: Date
  readonly onStart: () => void
  /** Ends the run, logging it with the comment typed for it or null for none (TIME-23). */
  readonly onStop: (comment: string | null) => void
}

/** How long the run has gone on, in seconds; 0 while nothing runs. */
export function runSeconds(timer: TimerRun | undefined): number {
  return timer?.running === true && timer.startedAt !== null ? elapsedSeconds(timer.startedAt, timer.clock) : 0
}
