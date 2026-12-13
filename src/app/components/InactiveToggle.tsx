import { controlOff, controlOn, rowControlIcon } from '../rowControls'
import { PauseIcon } from './PauseIcon'
import { t } from '../language'

interface InactiveToggleProps {
  inactive: boolean
  onChange: (inactive: boolean) => void
  /** What this toggle is for, when there is more than one on screen. */
  label?: string
}

/**
 * Sets a task aside, or brings it back (TASK-76). A pressed toggle is set
 * aside; clicking it flips that with nothing to confirm, as Urgent does.
 *
 * Lives on a woken wide-screen row and in a sheet's row of icons, beside
 * Urgent, not on the resting row, which shows it by being faded (TASK-78).
 */
export function InactiveToggle({ inactive, onChange, label = t({ en: 'Inactive', uk: 'Неактивне' }) }: InactiveToggleProps) {
  return (
    <button
      type="button"
      onClick={() => { onChange(!inactive) }}
      aria-pressed={inactive}
      aria-label={label}
      title={inactive ? t({ en: 'Inactive', uk: 'Неактивне' }) : t({ en: 'Make inactive', uk: 'Зробити неактивним' })}
      className={inactive ? `${rowControlIcon} ${controlOn}` : `${rowControlIcon} ${controlOff}`}
    >
      <PauseIcon />
    </button>
  )
}
