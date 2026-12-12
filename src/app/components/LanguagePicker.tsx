import { useId } from 'react'
import { LANGUAGES, type Language, type LanguageChoice } from '../../core'
import { t } from '../language'
import { InfoButton } from './InfoButton'

/** Each language by its own name, read alike in either: whoever cannot read the page can still find theirs. */
const NAMES: Record<Language, string> = { en: 'English', uk: 'Українська' }

/** A segment of the control; its radio is the one it wears the focus ring for. */
const segment =
  'flex min-h-10 cursor-pointer items-center justify-center rounded-md px-3 text-sm text-neutral-500 transition-colors outline-offset-2 hover:text-neutral-900 has-checked:bg-white has-checked:font-medium has-checked:text-neutral-900 has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-blue-500 md:min-h-8 dark:text-neutral-400 dark:hover:text-neutral-100 dark:has-checked:bg-neutral-700 dark:has-checked:text-neutral-100'

/** The choices in the order shown: the device's first, as the theme's System is. */
const CHOICES: readonly (LanguageChoice)[] = [null, ...LANGUAGES]

interface LanguagePickerProps {
  choice: LanguageChoice
  onChange: (choice: LanguageChoice) => void
}

/**
 * The language, under Appearance on Settings (LANG-3): one control of three
 * segments — the device's language, English, Ukrainian — one always chosen,
 * built as the theme's is (UI-63). Picking one draws the page again in it.
 */
export function LanguagePicker({ choice, onChange }: LanguagePickerProps) {
  const headingId = useId()
  const heading = t({ en: 'Language', uk: 'Мова' })

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-1.5">
        <h3 id={headingId} className="text-sm font-medium">
          {heading}
        </h3>
        <InfoButton label={heading}>
          <p>
            {t({
              en: 'Device follows the language this device is set to: Ukrainian where it prefers Ukrainian, English otherwise. Kept in your account, so it is the same on all your devices. The page reloads in the language you pick.',
              uk: '«Як на пристрої» — мовою, яку вибрано на цьому пристрої: українською, якщо він віддає перевагу українській, інакше англійською. Зберігається у вашому акаунті, тож на всіх ваших пристроях однаково. Сторінка перезавантажиться вибраною мовою.',
            })}
          </p>
        </InfoButton>
      </div>

      <div
        role="radiogroup"
        aria-labelledby={headingId}
        className="mt-3 grid grid-cols-3 gap-1 rounded-lg bg-neutral-100 p-1 md:max-w-sm dark:bg-neutral-800"
      >
        {CHOICES.map((value) => (
          <label key={value ?? 'device'} className={segment} lang={value ?? undefined}>
            <input
              type="radio"
              name="language"
              value={value ?? 'device'}
              checked={choice === value}
              onChange={() => { onChange(value) }}
              className="sr-only"
            />
            {value === null ? t({ en: 'Device', uk: 'Як на пристрої' }) : NAMES[value]}
          </label>
        ))}
      </div>
    </div>
  )
}
