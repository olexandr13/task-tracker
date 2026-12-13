import { useState } from 'react'
import type { Task, TaskId } from '../../core'
import { deleteControl } from '../rowControls'
import { ConfirmSheet, type Confirmation } from './ConfirmSheet'
import { TrashIcon } from './TrashIcon'
import { plural, t } from '../language'

interface TrashListProps {
  /** Already filtered and ordered by `trashedTasks`: newest deletion first. */
  tasks: Task[]
  onRestore: (id: TaskId) => void
  onPurge: (id: TaskId) => void
  onEmpty: () => void
}

const action = 'shrink-0 rounded-lg px-2 py-1 text-xs transition-colors'

/** Asked before the trash is emptied, the one thing here that cannot be undone (TRASH-10). */
function askEmpty(count: number): Confirmation {
  return {
    question: t({ en: 'Empty the trash?', uk: 'Очистити кошик?' }),
    lines:
      count === 1
        ? [t({ en: 'The task in it is deleted for good.', uk: 'Завдання в ньому буде видалено назавжди.' }), t({ en: '"Restore" cannot bring it back after that.', uk: 'Після цього «Відновити» його не поверне.' })]
        : [t({ en: `All ${String(count)} tasks in it are deleted for good.`, uk: `Усі ${String(count)} ${plural(count, { en: ['task', 'tasks'], uk: ['завдання', 'завдання', 'завдань'] })} у ньому буде видалено назавжди.` }), t({ en: '"Restore" cannot bring them back after that.', uk: 'Після цього «Відновити» їх не поверне.' })],
    confirm: t({ en: 'Empty trash', uk: 'Очистити кошик' }),
  }
}

/**
 * What has been deleted and has not yet been cleared out. Everything here is
 * still recoverable, so the only irreversible controls are the two that say so.
 */
export function TrashList({ tasks, onRestore, onPurge, onEmpty }: TrashListProps) {
  const [asking, setAsking] = useState(false)
  // Emptied elsewhere — on another device, or by the day running out — while asked, there is
  // nothing left to ask about.
  if (asking && tasks.length === 0) setAsking(false)

  if (tasks.length === 0) {
    return (
      <p className="py-10 text-center text-neutral-400 dark:text-neutral-600">
        {t({ en: 'The trash is empty. Deleted tasks wait here for a day.', uk: 'Кошик порожній. Видалені завдання чекають тут добу.' })}
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-neutral-500 dark:text-neutral-400">{t({ en: 'Deleted tasks are kept for a day.', uk: 'Видалені завдання зберігаються добу.' })}</p>
        <button
          type="button"
          // The one action here that cannot be undone from the screen it happens on,
          // so it is the one that asks first.
          onClick={() => { setAsking(true) }}
          className={`${action} text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40`}
        >
          {t({ en: 'Empty trash', uk: 'Очистити кошик' })}
        </button>
      </div>

      <ul className="flex flex-col gap-2">
        {tasks.map((task) => (
          <li
            key={task.id}
            className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white px-3 py-3 dark:border-neutral-800 dark:bg-neutral-900"
          >
            <TrashIcon className="size-4 shrink-0 text-neutral-300 dark:text-neutral-600" />

            <p className="min-w-0 flex-1 truncate text-neutral-500 dark:text-neutral-400">{task.title}</p>

            <button
              type="button"
              onClick={() => { onRestore(task.id) }}
              className={`${action} text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-neutral-100`}
            >
              {t({ en: 'Restore', uk: 'Відновити' })}
            </button>

            <button
              type="button"
              onClick={() => { onPurge(task.id) }}
              aria-label={t({ en: `Delete "${task.title}" for good`, uk: `Видалити «${task.title}» назавжди` })}
              title={t({ en: 'Delete for good', uk: 'Видалити назавжди' })}
              className={`shrink-0 rounded-lg px-2 py-1 text-lg leading-none ${deleteControl}`}
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      {asking && (
        <ConfirmSheet
          confirmation={askEmpty(tasks.length)}
          onCancel={() => { setAsking(false) }}
          onConfirm={() => {
            setAsking(false)
            onEmpty()
          }}
        />
      )}
    </div>
  )
}
