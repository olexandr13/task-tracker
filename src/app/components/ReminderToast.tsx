import { t } from '../language'
import { BellIcon } from './BellIcon'
import { CloseIcon } from './CloseIcon'

interface ReminderToastProps {
  /** The task whose hour has come round — the first, where several have. */
  title: string
  /** How many more are standing behind it, 0 when it is the only one. */
  more: number
  /** Goes to that task and opens it (REM-4). */
  onOpen: () => void
  onDismiss: () => void
}

/**
 * The hour a task was due at has come round and it is still to do, so the app
 * says so. A tap on it goes to that task, as the nudge and the running timer's
 * chip do: the next step is one move rather than a decision.
 *
 * The task is named on a line of its own, as it is written — emoji and all, with
 * no quotes round it — under a small line saying why it is there. Where several
 * hours struck together the first is named and the rest counted on that small
 * line: a list of titles at the foot of the screen would be a second screen.
 */
export function ReminderToast({ title, more, onOpen, onDismiss }: ReminderToastProps) {
  const why = t({ en: 'Due now', uk: 'Час настав' })
  const others = more > 0 ? t({ en: ` · and ${String(more)} more`, uk: ` · і ще ${String(more)}` }) : ''

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto flex max-w-full items-center gap-1 rounded-2xl bg-neutral-900 p-1.5 text-white shadow-xl dark:bg-neutral-100 dark:text-neutral-900"
    >
      <button
        type="button"
        onClick={onOpen}
        title={t({ en: 'Go to the task', uk: 'Перейти до завдання' })}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-xl py-1.5 pr-2 pl-1.5 text-left transition-colors hover:bg-white/10 active:bg-white/10 dark:hover:bg-black/5 dark:active:bg-black/5"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-blue-300 dark:bg-blue-600/15 dark:text-blue-600">
          <BellIcon className="size-[18px]" />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-xs font-medium text-blue-300 dark:text-blue-600">
            {why}
            {others}
          </span>
          <span className="truncate text-[15px] leading-snug font-medium">{title}</span>
        </span>
      </button>
      <button
        type="button"
        onClick={onDismiss}
        aria-label={t({ en: 'Dismiss', uk: 'Закрити' })}
        className="flex size-9 shrink-0 items-center justify-center rounded-xl text-neutral-400 transition-colors hover:bg-white/10 hover:text-white dark:text-neutral-500 dark:hover:bg-black/5 dark:hover:text-neutral-900"
      >
        <CloseIcon className="size-4" />
      </button>
    </div>
  )
}
