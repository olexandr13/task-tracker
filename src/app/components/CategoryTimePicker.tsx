import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { recentCategoryTime, type Category, type TimeEntryChange, type TimeEntryId } from '../../core'
import { CATEGORY_TIME_BUTTON, CATEGORY_TIME_COMMENT_HINT, CATEGORY_TIME_LIST, describeCategoryTimerButton, describeCategoryTimeTitle } from '../balanceLabels'
import { describeElapsedClock } from '../durationLabels'
import { controlOff, controlRunning, rowControlIcon, rowControlLabel } from '../rowControls'
import { runSeconds, type TimerRun } from '../timerRun'
import { ClockIcon } from './ClockIcon'
import { PickerPanel } from './PickerPanel'
import { PlayIcon } from './PlayIcon'
import { StopIcon } from './StopIcon'
import { LogTimeFields, SessionList } from './TimeLogFields'
import { TimerControl } from './TimerControl'

/** Stopping the timer, in the red its panel's Stop has. */
const stopTone = 'text-red-600 hover:bg-red-600/10 dark:text-red-400 dark:hover:bg-red-400/10'

interface CategoryTimePickerProps {
  category: Category
  /** The moment the sessions are read for, to say when each was logged. */
  now: Date
  /** A session logged straight to the category, with the comment typed for it or null for none. */
  onLog: (minutes: number, comment: string | null) => void
  onRemove: (entryId: TimeEntryId) => void
  /** A session's length or comment changed in place (BAL-15, TIME-24). */
  onChange: (entryId: TimeEntryId, change: TimeEntryChange) => void
  /** The timer, as it stands for this category (BAL-21). */
  timer: TimerRun
  /** Opens the panel as a press on Log time would: the running timer's chip was followed here (BAL-21). */
  startOpen?: boolean
  /** Which edge of the button the panel lines up with: the one nearer the middle of the screen. */
  align?: 'left' | 'right'
}

/**
 * Time logged straight to a Balance category, with no task behind it (BAL-14):
 * a **Log time** button on the category that opens a panel laid out as a
 * task's clock is (TIME-3) — a comment, the quick sessions and a box for any
 * other length — and under it the sessions logged here, each with a pencil to
 * change it and an **×** to take it back (BAL-15). The panel stays open after
 * logging, so the new session is in view.
 *
 * Beside it a play button starts a timer on the category at one press, and
 * stops it at the next (BAL-21); while it runs, Log time shows the live clock
 * instead. The panel has the same timer, as a task's clock does (TIME-15).
 */
export function CategoryTimePicker({
  category,
  now,
  onLog,
  onRemove,
  onChange,
  timer,
  startOpen = false,
  align = 'right',
}: CategoryTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  // What the next session logged here went on; spaces alone say nothing.
  const [comment, setComment] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const title = describeCategoryTimeTitle(category.name)
  const timerLabel = describeCategoryTimerButton(category.name, timer.running)
  const sessions = recentCategoryTime(category, now)

  function toggle() {
    if (!isOpen) setComment('')
    setIsOpen(!isOpen)
  }

  // Closing the panel lets go of a comment not yet used, so only an open one says anything.
  const said = isOpen && comment.trim() !== '' ? comment.trim() : null

  /** Logs a session with the comment typed, which then goes: it was this session's. */
  function log(minutes: number) {
    onLog(minutes, said)
    setComment('')
  }

  function stopTimer() {
    timer.onStop(said)
    setComment('')
  }

  // After the button is drawn rather than with it: the panel is placed against it.
  const openAtStart = useEffectEvent(() => {
    if (!isOpen) toggle()
  })

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- the button has to be on the page before its panel opens
    if (startOpen) openAtStart()
  }, [startOpen])

  return (
    <div
      ref={root}
      className="relative flex shrink-0 items-center gap-1"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isOpen) {
          event.stopPropagation()
          setIsOpen(false)
        }
      }}
    >
      <button
        type="button"
        onClick={timer.running ? stopTimer : timer.onStart}
        aria-label={timerLabel}
        title={timerLabel}
        className={`${rowControlIcon} ${timer.running ? stopTone : controlOff}`}
      >
        {timer.running ? <StopIcon /> : <PlayIcon />}
      </button>

      <button
        type="button"
        onClick={toggle}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={title}
        title={title}
        className={`${rowControlLabel} ${timer.running ? controlRunning : controlOff} gap-1 text-sm tabular-nums md:text-xs`}
      >
        <ClockIcon className="size-4 shrink-0 md:size-3.5" />
        {timer.running ? describeElapsedClock(runSeconds(timer)) : CATEGORY_TIME_BUTTON}
      </button>

      {isOpen && (
        <PickerPanel
          anchor={root}
          label={title}
          align={align}
          width="w-[min(22rem,calc(100vw-2rem))] md:w-60"
          content="gap-3 rounded-2xl p-3 md:gap-2 md:rounded-xl md:p-2"
          showing={sessions.length}
          onClose={() => { setIsOpen(false) }}
        >
          <p className="truncate px-1 text-base font-semibold text-neutral-900 md:text-sm dark:text-neutral-100">
            {title}
          </p>

          <TimerControl timer={timer} onStop={stopTimer} />

          <LogTimeFields
            comment={comment}
            onCommentChange={setComment}
            onLog={log}
            commentHint={CATEGORY_TIME_COMMENT_HINT}
          />

          {sessions.length > 0 && (
            <SessionList
              sessions={sessions}
              now={now}
              onRemove={onRemove}
              onChange={onChange}
              label={CATEGORY_TIME_LIST}
            />
          )}
        </PickerPanel>
      )}
    </div>
  )
}
