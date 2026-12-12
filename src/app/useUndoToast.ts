import { useCallback, useEffect, useRef, useState } from 'react'
import {
  isSkipPenalty,
  type ActivityEntry,
  type Area,
  type Category,
  type JournalEntry,
  type Note,
  type PrizeId,
  type Redemption,
  type RewardEntry,
  type Task,
  type TaskId,
} from '../core'
import { describeEntryDeleted } from './activityLabels'
import { describeLineDeleted } from './journalLabels'
import { describeNoteDeleted } from './notesLabels'
import { describePoints, describeRedemptionTitle, describeSkipCharged } from './rewardLabels'
import { t } from './language'

/** How long the offer to undo stays on screen. */
const UNDO_WINDOW_MS = 5000

/**
 * What was just done and can be taken straight back: a deletion (task in the
 * trash, or an earning / redemption gone for good once the offer lapses), a
 * completion (the task stays done if the offer lapses; the toast only reopens
 * it), points just spent (RWD-41), which the toast is also the confirmation
 * of — the row that was redeemed does not change, so without it a click would
 * look like nothing happening. A Balance category deleted (BAL-10) or an area of
 * life (AREA-4) is gone for good once the offer lapses, as an earning is, and so is a record taken out of
 * the activity log (ACT-11), a line taken out of the journal (JRN-5) and a
 * note deleted (NOTE-6). A
 * habit skipped says what the skip cost (HAB-34), and undoing takes the skip
 * back, which gives the points back with it.
 */
export type UndoPending =
  | { kind: 'task'; task: Task }
  | { kind: 'earning'; entry: RewardEntry; title: string }
  | { kind: 'redemption'; redemption: Redemption }
  | { kind: 'redeem'; redemption: Redemption; wishId: PrizeId | null }
  | { kind: 'completion'; taskId: TaskId }
  | { kind: 'skip'; taskId: TaskId; title: string; points: number }
  | { kind: 'category'; category: Category }
  | { kind: 'area'; area: Area }
  | { kind: 'activity'; entry: ActivityEntry }
  | { kind: 'journal'; entry: JournalEntry }
  | { kind: 'note'; note: Note }

/** `Deleted “Call Mum”`. */
function deleted(title: string): string {
  return t({ en: `Deleted “${title}”`, uk: `Видалено «${title}»` })
}

/** What the toast says happened. Completions say nothing: the tick already did. */
export function undoMessage(pending: Exclude<UndoPending, { kind: 'completion' }>): string {
  switch (pending.kind) {
    case 'task':
      return deleted(pending.task.title)
    case 'earning':
      return deleted(pending.title)
    case 'redemption':
      return isSkipPenalty(pending.redemption)
        ? t({ en: `Deleted ${describeRedemptionTitle(pending.redemption)}`, uk: `Видалено: ${describeRedemptionTitle(pending.redemption)}` })
        : deleted(pending.redemption.note)
    case 'redeem':
      return t({
        en: `Redeemed “${pending.redemption.note}” for ${describePoints(pending.redemption.points)}`,
        uk: `Обміняно «${pending.redemption.note}» за ${describePoints(pending.redemption.points)}`,
      })
    case 'skip':
      return describeSkipCharged(pending.title, pending.points)
    case 'category':
      return t({ en: `Deleted the category “${pending.category.name}”`, uk: `Видалено категорію «${pending.category.name}»` })
    case 'area':
      return t({ en: `Deleted the area “${pending.area.name}”`, uk: `Видалено сферу «${pending.area.name}»` })
    case 'activity':
      return describeEntryDeleted(pending.entry)
    case 'journal':
      return describeLineDeleted(pending.entry)
    case 'note':
      return describeNoteDeleted(pending.note)
  }
}

/**
 * The short window in which a deletion or a completion can be taken straight back.
 *
 * For a task deletion, nothing is lost when the offer lapses — it is in the trash
 * either way. For an earning or a redemption, the record is already gone and this
 * is the only chance to put it back. For a completion, the task stays done; the
 * toast only saves reopening it by hand. A second offer replaces the first
 * rather than stacking toasts.
 */
export function useUndoToast() {
  const [pending, setPending] = useState<UndoPending | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimer = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current)
    }
    timer.current = null
  }, [])

  /**
   * A second offer replaces the first rather than stacking one toast on
   * another, so two timers can never cross and leave the offer pointing at
   * something that is no longer the one just done.
   */
  const show = useCallback(
    (item: UndoPending) => {
      clearTimer()
      setPending(item)
      timer.current = setTimeout(() => {
        timer.current = null
        setPending(null)
      }, UNDO_WINDOW_MS)
    },
    [clearTimer],
  )

  const dismiss = useCallback(() => {
    clearTimer()
    setPending(null)
  }, [clearTimer])

  useEffect(() => clearTimer, [clearTimer])

  return { pending, show, dismiss }
}
