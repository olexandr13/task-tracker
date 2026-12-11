import { useEffect, useState } from 'react'
import { nextKeyTime, type CaseSettings, type RewardEntry, type Task } from '../core'

/** What the countdown timer needs to know. */
export interface KeyTimerState {
  /** Milliseconds until the next key, or null when there is nothing to wait for. */
  readonly remainingMs: number | null
  /** Which way the next key comes: 'clear' (no timer) or 'daily' (random time). */
  readonly way: 'clear' | 'daily' | null
  /** The moment the next key arrives, for display. */
  readonly at: Date | null
}

/** Whether to watch for the daily case. */
export interface DailyCaseWatch {
  /** False while Cases is switched off or still loading: nothing is waited for (FEAT-3, CHST-29). */
  readonly watching?: boolean
}

export interface KeyTimerControl extends KeyTimerState {
  /**
   * The moment Cases should be read at. The caller's `now`, until the daily
   * case's time is reached while watching — then that moment, so the case
   * becomes ready without waiting for whoever passed `now` to notice.
   */
  readonly now: Date
}

/**
 * Watches the daily case's arrival (CHST-28, CHST-29), at the moment that is
 * this account's.
 *
 * The countdown on the case ticks on its own. This waits for the moment itself,
 * once, so the case becomes ready then. Nothing is said: the dot on the way in
 * shows it (CHST-22).
 */
export function useKeyTimer(
  tasks: readonly Task[],
  entries: readonly RewardEntry[],
  settings: CaseSettings,
  accountId: string,
  now: Date,
  watch: DailyCaseWatch = {},
): KeyTimerControl {
  const watching = watch.watching ?? true
  const [clock, setClock] = useState(now)

  // Whoever is asking may be behind the arrival this hook has already seen.
  const moment = now.getTime() >= clock.getTime() ? now : clock
  const next = nextKeyTime(tasks, entries, settings, accountId, moment)
  const dueAt = next?.at.getTime() ?? null

  useEffect(() => {
    if (!watching || dueAt === null) return

    // Armed from the wall clock, not from a render's `now`, so a later render
    // does not start the wait over. Already due as watching starts: the case is
    // ready already.
    const left = () => dueAt - Date.now()
    if (left() <= 0) return

    const id = window.setTimeout(() => {
      setClock(new Date(dueAt))
    }, left())

    return () => { window.clearTimeout(id) }
  }, [dueAt, watching])

  return {
    remainingMs: next === null ? null : Math.max(0, next.at.getTime() - moment.getTime()),
    way: next?.way ?? null,
    at: next?.at ?? null,
    now: moment,
  }
}
