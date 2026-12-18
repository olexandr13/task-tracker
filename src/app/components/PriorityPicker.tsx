import { useRef, useState } from 'react'
import { DEFAULT_PRIORITY, PRIORITIES, type Priority } from '../../core'
import { panelOption as option, panelOptionOff as optionOff, panelOptionOn as optionOn } from '../panelControls'
import { controlOff, controlOn, rowControlIcon } from '../rowControls'
import { describePriority, PRIORITY_WORDS, TASK_WORDS } from '../taskLabels'
import { FlagIcon } from './FlagIcon'
import { PickerPanel } from './PickerPanel'
import { t } from '../language'

interface PriorityPickerProps {
  priority: Priority
  onChange: (priority: Priority) => void
  /** What this picker is for, when there is more than one on screen. */
  label?: string
  /** Which edge of the button the panel lines up with: the one nearer the middle of the screen. */
  align?: 'left' | 'right'
}

/**
 * How much a task matters (TASK-60): a flag, tinted once the task is anything but
 * normal, that opens a panel with the three priorities, the task's own ticked.
 * Like the list picker it **closes on a choice**, a task having one priority.
 *
 * Lives on a woken wide-screen row and in a sheet's row of icons (UI-63), not on
 * the resting row: a priority is given from details (or the task's menu), not
 * from a control slot on every task (TASK-62, TASK-63).
 */
export function PriorityPicker({ priority, onChange, label = TASK_WORDS.priority, align = 'right' }: PriorityPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const set = priority !== DEFAULT_PRIORITY

  return (
    <div
      ref={root}
      className="relative min-w-0 shrink"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isOpen) {
          event.stopPropagation()
          setIsOpen(false)
        }
      }}
    >
      <button
        type="button"
        onClick={() => { setIsOpen(!isOpen) }}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={`${label}: ${PRIORITY_WORDS[priority]}`}
        title={describePriority(priority) ?? t({ en: 'Set a priority', uk: 'Задати пріоритет' })}
        className={`${rowControlIcon} w-full ${set ? controlOn : controlOff}`}
      >
        <FlagIcon />
      </button>

      {isOpen && (
        <PickerPanel
          anchor={root}
          label={label}
          align={align}
          width="w-44 md:w-36"
          content="gap-0.5 p-1.5 md:p-1"
          onClose={() => { setIsOpen(false) }}
        >
          <div role="group" aria-label={TASK_WORDS.priority} className="flex flex-col">
            {PRIORITIES.map((choice) => (
              <button
                key={choice}
                type="button"
                aria-pressed={choice === priority}
                onClick={() => {
                  onChange(choice)
                  setIsOpen(false)
                }}
                className={choice === priority ? `${option} ${optionOn}` : `${option} ${optionOff}`}
              >
                <span aria-hidden="true" className="w-5 shrink-0 md:w-3">
                  {choice === priority ? '✓' : ''}
                </span>
                {PRIORITY_WORDS[choice]}
              </button>
            ))}
          </div>
        </PickerPanel>
      )}
    </div>
  )
}
