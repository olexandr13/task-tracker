import { elapsedSeconds } from '../../core'
import { describeElapsedClock } from '../durationLabels'
import { t } from '../language'

interface RunningTimerChipProps {
  /** The task or the Balance category the timer is running on. */
  title: string
  startedAt: string
  clock: Date
  /** What a tap on the title does, said when it is pointed at: going to the task, or to the category. */
  openHint: string
  /** Goes to what the timer is running on (TIME-20, BAL-21). */
  onOpen: () => void
  onStop: () => void
}

/**
 * An always-on reminder that a timer is running somewhere: what it is on,
 * the live clock, and Stop — so closing the panel or scrolling away cannot
 * hide it on web or phone. A tap on the title and clock goes there.
 */
export function RunningTimerChip({ title, startedAt, clock, openHint, onOpen, onStop }: RunningTimerChipProps) {
  const elapsed = describeElapsedClock(elapsedSeconds(startedAt, clock))
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto flex max-w-full items-center gap-1 rounded-xl border border-blue-500/40 bg-neutral-900 p-1 text-sm text-white shadow-xl dark:border-blue-400/40 dark:bg-neutral-100 dark:text-neutral-900"
    >
      <button
        type="button"
        onClick={onOpen}
        title={openHint}
        className="task-timer-running min-w-0 flex-1 truncate rounded-lg py-2 pr-1 pl-3 text-left transition-colors hover:bg-white/10 active:bg-white/10 dark:hover:bg-black/5 dark:active:bg-black/5"
      >
        {t({ en: `Timer on “${title}”`, uk: `Таймер: «${title}»` })} · {elapsed}
      </button>
      <button
        type="button"
        onClick={onStop}
        className="shrink-0 rounded-lg px-3 py-2 font-medium text-red-300 transition-colors hover:bg-white/10 dark:text-red-600 dark:hover:bg-black/5"
      >
        {t({ en: 'Stop', uk: 'Стоп' })}
      </button>
    </div>
  )
}
