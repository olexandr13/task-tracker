import { describeElapsedClock } from '../durationLabels'
import { t } from '../language'
import { runSeconds, type TimerRun } from '../timerRun'
import { PlayIcon } from './PlayIcon'
import { StopIcon } from './StopIcon'

interface TimerControlProps {
  timer: TimerRun
  /** Stop pressed: the panel ends the run with whatever comment is typed in it. */
  onStop: () => void
}

/**
 * The timer in a clock's panel (TIME-15, BAL-21): **Start timer** across its
 * width, giving way while it runs to the live clock with **Stop** beside it.
 */
export function TimerControl({ timer, onStop }: TimerControlProps) {
  return timer.running ? (
    <div
      role="group"
      aria-label={t({ en: 'Timer', uk: 'Таймер' })}
      className="flex h-11 items-center gap-2.5 rounded-xl bg-blue-600/10 pr-1.5 pl-3.5 md:h-8 md:gap-2 md:rounded-lg md:pr-1 md:pl-2.5 dark:bg-blue-400/10"
    >
      <span aria-hidden="true" className="task-timer-running size-2 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400" />
      <span role="timer" className="text-lg font-semibold tabular-nums text-blue-700 md:text-sm dark:text-blue-300">
        {describeElapsedClock(runSeconds(timer))}
      </span>
      <button
        type="button"
        onClick={onStop}
        className="ml-auto flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-red-600 px-3 text-sm font-medium text-white transition-colors hover:bg-red-700 active:bg-red-700 md:h-6 md:rounded-md md:px-2 md:text-xs dark:bg-red-500 dark:hover:bg-red-400 [&>svg]:size-3.5 md:[&>svg]:size-3"
      >
        <StopIcon />
        {t({ en: 'Stop', uk: 'Стоп' })}
      </button>
    </div>
  ) : (
    <div role="group" aria-label={t({ en: 'Timer', uk: 'Таймер' })}>
      <button
        type="button"
        onClick={timer.onStart}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-base font-medium text-white transition-colors hover:bg-blue-700 active:bg-blue-700 md:h-8 md:gap-1.5 md:rounded-lg md:text-sm dark:bg-blue-500 dark:hover:bg-blue-400 dark:active:bg-blue-400 [&>svg]:size-4 md:[&>svg]:size-3.5"
      >
        <PlayIcon />
        {t({ en: 'Start timer', uk: 'Запустити таймер' })}
      </button>
    </div>
  )
}
