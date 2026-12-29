import { useCallback, useEffect, useRef, useState } from 'react'
import {
  caseSlots,
  caseBlock,
  caseIdFor,
  caseJackpot,
  caseOpened,
  caseOpenings,
  caseQuarter,
  caseSpan,
  nextShareAt,
  openSpan,
  toLocalDay,
  type CaseSlot,
  type CaseSource,
  type CaseBlock,
  type CaseOpen,
  type CaseQuarter,
  type CaseSettings,
  type CaseSpan,
  type OpenedCase,
  type RewardEntry,
  type Task,
  type TodayPlan,
} from '../core'
import type { CaseDeviceRepository } from '../storage/caseDeviceRepository'
import { useDeviceSetting } from './useDeviceSetting'
import { useKeyTimer, type DailyCaseWatch, type KeyTimerState } from './useCaseKey'

/** What a screen needs to put Cases in front of someone. */
export interface Cases {
  /** Whether the ledger and the tasks it is measured against have arrived yet. */
  readonly isLoading: boolean
  readonly settings: CaseSettings
  /** Everything earned today, bonuses too: what practice plays for to begin with (CHST-7, CHST-21). */
  readonly jackpot: number
  /** What each case can pay, from the tasks and the ledger as they stand (CHST-10). */
  readonly spans: Readonly<Record<CaseSource, CaseSpan>>
  /** Why there is nothing to open, or null while a key is waiting. */
  readonly blocked: CaseBlock | null
  /** What today's case gave, or null while it is still shut. */
  readonly opened: RewardEntry | null
  /** What each case opened today gave, in the order the page shows the cases (CHST-33). */
  readonly openings: readonly OpenedCase[]
  /** Which quarter of the jackpot today's opening came to, where this device saw it happen (CHST-24). */
  readonly lastQuarter: CaseQuarter | null
  readonly sound: boolean
  readonly setSound: (on: boolean) => void
  /** Today's cases: ready, still on the way, or opened and kept until the day ends (CHST-28). */
  readonly slots: readonly CaseSlot[]
  /**
   * Opens one ready case: draws what it gives, writes it, and hands it back
   * for the opening to be drawn. Today's case when none is named. Null while
   * that case is not ready.
   */
  readonly open: (source?: CaseSource) => CaseOpen | null
  readonly setSettings: (settings: CaseSettings) => void
  /** When the bonus key arrives, while that is what is being waited for. */
  readonly keyTimer: KeyTimerState
}

/** The half of the ledger Cases reads and writes. */
interface Ledger {
  readonly entries: readonly RewardEntry[]
  readonly cases: CaseSettings
  readonly saveEarning: (entry: RewardEntry) => void
  readonly setCaseSettings: (settings: CaseSettings) => void
}

/**
 * Cases as its page reads it: whether a key is waiting, what it plays for,
 * and the one way to open it (CHST-2, CHST-14).
 *
 * **What an opening gives is written before any of it is drawn.** The ledger
 * names an entry by its task and its day, and a pull of the lever is an entry
 * under an id of its own — so it is recorded the moment it is drawn, counted
 * once however many devices see it, and there is nothing a reload in the middle
 * of the reel could draw a second time. The reel is a replay of something that
 * already happened.
 *
 * `tasks` is the live tasks, which is what "everything in Today" is asked of,
 * `plan` how they fall into Today's blocks, two of which earn a case (CHST-34),
 * `accountId` whose Drop moment it is (CHST-29), and `ready` says whether they
 * all and the ledger have arrived. **Nothing is
 * answered before they have.** A ledger not read yet reads as a case not
 * opened, which would say a key was waiting over one already spent — and worse,
 * would let an opening write over what the morning's gave, the two being one
 * entry of the ledger. So until both are in, Cases is loading and has
 * nothing to give, as a mode's switch waits rather than guessing (MODE-8).
 */
export function useCases(
  tasks: readonly Task[],
  plan: TodayPlan,
  ledger: Ledger,
  device: CaseDeviceRepository,
  accountId: string,
  now: Date,
  ready: boolean,
  watch: DailyCaseWatch = {},
): Cases {
  const [kept, setKept] = useDeviceSetting(device)

  const settings = ledger.cases
  // While Cases is off, or the ledger has not arrived, neither the Drop's
  // moment nor the Haul's midnight is watched (CHST-29, CHST-30, FEAT-3).
  const watching = ready && (watch.watching ?? true)
  const keyTimer = useKeyTimer(tasks, ledger.entries, settings, accountId, now, { watching })
  // Monday midnight, so the Haul becomes ready while the app is still open on
  // Sunday. Null once Monday has begun: the caller's `now` is already that day.
  const shareDue = nextShareAt(now)?.getTime() ?? null
  const [shareClock, setShareClock] = useState<Date | null>(null)
  useEffect(() => {
    if (!watching || shareDue === null) return
    // Already due as watching starts: the caller's `now` is what the day is,
    // and a Monday that has passed in the wall clock is not this screen's day.
    // The timeout is only for a Monday that arrives while the app stays open.
    const wait = shareDue - Date.now()
    if (wait <= 0) return
    const id = window.setTimeout(() => {
      setShareClock(new Date(shareDue))
    }, wait)
    return () => {
      window.clearTimeout(id)
    }
  }, [watching, shareDue])
  const moment = shareClock !== null && shareClock.getTime() > keyTimer.now.getTime() ? shareClock : keyTimer.now
  const today = toLocalDay(moment)
  const blocked = ready ? caseBlock(tasks, plan, ledger.entries, accountId, moment) : 'unclear'
  const opened = caseOpened(ledger.entries, moment)
  const openings = caseOpenings(ledger.entries, moment)
  const jackpot = caseJackpot(ledger.entries, moment)
  const spanOf = (source: CaseSource) => caseSpan(source, tasks, plan, ledger.entries, settings, moment)
  const spans = {
    must: spanOf('must'),
    nice: spanOf('nice'),
    today: spanOf('today'),
    daily: spanOf('daily'),
    week: spanOf('week'),
  }
  const slots = caseSlots(tasks, plan, ledger.entries, accountId, moment)

  // The last opening and the Haul's notice both belong to a day, so a day that has
  // turned leaves them behind rather than glowing over this morning's cases.
  const lastQuarter = kept.lastOpen !== null && kept.lastOpen.day === today ? kept.lastOpen.quarter : null

  // What the latest change left, ahead of the render that draws it, so two
  // changes in one go each build on the one before (STORE-39).
  const latest = useRef(kept)
  useEffect(() => {
    latest.current = kept
  }, [kept])

  // The day this screen has already opened, ahead of the ledger saying so. The
  // write goes out and comes back through the subscription, which is a moment
  // later however fast it is; without this, two presses inside that moment would
  // each draw an opening and the second would write over the first, the two
  // being one entry of the ledger (CHST-4).
  const openedHere = useRef<Set<string>>(new Set())

  const open = useCallback((source: CaseSource = 'today'): CaseOpen | null => {
    const day = toLocalDay(moment)
    const mark = `${day}/${source}`
    if (!ready || openedHere.current.has(mark)) return null
    const slot = caseSlots(tasks, plan, ledger.entries, accountId, moment).find((item) => item.source === source)
    if (slot?.state !== 'ready') return null

    const result = openSpan(caseSpan(source, tasks, plan, ledger.entries, settings, moment))
    openedHere.current.add(mark)
    ledger.saveEarning({ taskId: caseIdFor(source), day, points: result.points })
    setKept({ ...latest.current, lastOpen: { day, quarter: caseQuarter(result.points, result.jackpot) } })
    return result
  }, [ready, tasks, plan, ledger, settings, accountId, moment, setKept])

  const setSound = useCallback(
    (on: boolean) => {
      setKept({ ...latest.current, sound: on })
    },
    [setKept],
  )

  return {
    isLoading: !ready,
    settings,
    jackpot,
    spans,
    blocked,
    opened,
    openings,
    lastQuarter,
    sound: kept.sound,
    setSound,
    slots,
    open,
    setSettings: ledger.setCaseSettings,
    keyTimer,
  }
}
