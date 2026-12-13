import type { Period } from '../../core'
import { PERIOD_CHOICES } from '../balanceLabels'
import { t } from '../language'

/** A segment of the period control; its radio is the one it wears the focus ring for (as ThemePicker). */
const segment =
  'flex min-h-10 cursor-pointer items-center justify-center rounded-md px-3 text-sm text-neutral-500 transition-colors outline-offset-2 hover:text-neutral-900 has-checked:bg-white has-checked:font-medium has-checked:text-neutral-900 has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-blue-500 md:min-h-8 dark:text-neutral-400 dark:hover:text-neutral-100 dark:has-checked:bg-neutral-700 dark:has-checked:text-neutral-100'

interface PeriodChoiceProps {
  period: Period
  onChange: (period: Period) => void
  /** The radios' name: one per page that has the control (UI-69). */
  name: string
}

/**
 * Today, Week or Month, as three segments over what they choose for: the
 * Balance page's charts (BAL-2) and the wheel of life (AREA-6).
 */
export function PeriodChoice({ period, onChange, name }: PeriodChoiceProps) {
  return (
    <div
      role="radiogroup"
      aria-label={t({ en: 'Period', uk: 'Період' })}
      className="grid grid-cols-3 gap-1 rounded-lg bg-neutral-100 p-1 md:max-w-xs dark:bg-neutral-800"
    >
      {PERIOD_CHOICES.map((choice) => (
        <label key={choice.period} className={segment}>
          <input
            type="radio"
            name={name}
            value={choice.period}
            checked={period === choice.period}
            onChange={() => { onChange(choice.period) }}
            className="sr-only"
          />
          {choice.label}
        </label>
      ))}
    </div>
  )
}
