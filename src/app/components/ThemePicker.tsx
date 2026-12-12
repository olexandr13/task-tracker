import { useId } from 'react'
import { THEMES, type Theme } from '../../storage/themeRepository'
import { InfoButton } from './InfoButton'
import { t } from '../language'

const LABELS: Record<Theme, string> = {
  system: t({ en: 'System', uk: 'Системна' }),
  light: t({ en: 'Light', uk: 'Світла' }),
  dark: t({ en: 'Dark', uk: 'Темна' }),
}

const HEADING = t({ en: 'Theme', uk: 'Тема' })

/** A segment of the control; its radio is the one it wears the focus ring for. */
const segment =
  'flex min-h-10 cursor-pointer items-center justify-center rounded-md px-3 text-sm text-neutral-500 transition-colors outline-offset-2 hover:text-neutral-900 has-checked:bg-white has-checked:font-medium has-checked:text-neutral-900 has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-blue-500 md:min-h-8 dark:text-neutral-400 dark:hover:text-neutral-100 dark:has-checked:bg-neutral-700 dark:has-checked:text-neutral-100'

interface ThemePickerProps {
  theme: Theme
  onChange: (theme: Theme) => void
}

/**
 * The theme, under Appearance on Settings (UI-63): one control of three segments, one of them
 * always chosen. Each is a real radio behind its label, so the arrow keys move
 * along them as in any radio group, and the page changes as they do.
 */
export function ThemePicker({ theme, onChange }: ThemePickerProps) {
  const name = useId()
  const headingId = useId()

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-1.5">
        <h3 id={headingId} className="text-sm font-medium">
          {HEADING}
        </h3>
        <InfoButton label={HEADING}>
          <p>
            {t({
              en: 'System follows this device’s light or dark mode. Kept on this device only.',
              uk: 'Системна — як світлий чи темний режим цього пристрою. Зберігається лише на цьому пристрої.',
            })}
          </p>
        </InfoButton>
      </div>

      <div
        role="radiogroup"
        aria-labelledby={headingId}
        className="mt-3 grid grid-cols-3 gap-1 rounded-lg bg-neutral-100 p-1 md:max-w-xs dark:bg-neutral-800"
      >
        {THEMES.map((value) => (
          <label key={value} className={segment}>
            <input
              type="radio"
              name={name}
              value={value}
              checked={theme === value}
              onChange={() => { onChange(value) }}
              className="sr-only"
            />
            {LABELS[value]}
          </label>
        ))}
      </div>
    </div>
  )
}
