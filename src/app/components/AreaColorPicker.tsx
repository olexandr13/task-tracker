import { useRef, useState } from 'react'
import { AREA_COLORS, type AreaColor } from '../../core'
import { AREA_COLOR_AUTOMATIC, AREA_COLOR_HINT, AREA_COLOR_NAMES } from '../areaLabels'
import { areaChartColor } from '../chartColors'
import { panelOption as option, panelOptionOff as optionOff, panelOptionOn as optionOn } from '../panelControls'
import { PickerPanel } from './PickerPanel'
import { t } from '../language'

interface AreaColorPickerProps {
  /** The area's name, for what the button and the panel are called. */
  name: string
  /** The colour chosen for it, or null while it is automatic. */
  chosen: AreaColor | null
  /** The colour it is drawn in: the chosen one, or the one it takes automatically. */
  shown: AreaColor
  onChange: (color: AreaColor | null) => void
}

/**
 * An area's colour (AREA-15): its swatch, which opens a panel of the wheel's
 * eight hues and **Automatic**, the one in use marked. Like the goal picker it
 * closes on a choice, a colour being the whole of the job.
 */
export function AreaColorPicker({ name, chosen, shown, onChange }: AreaColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const label = t({ en: `Color of ${name}`, uk: `Колір «${name}»` })

  function choose(color: AreaColor | null) {
    onChange(color)
    setIsOpen(false)
  }

  return (
    <div
      ref={root}
      className="relative shrink-0"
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
        aria-label={`${label}: ${chosen === null ? `${AREA_COLOR_AUTOMATIC}, ${AREA_COLOR_NAMES[shown].toLowerCase()}` : AREA_COLOR_NAMES[shown]}`}
        title={t({ en: 'Change color', uk: 'Змінити колір' })}
        className="-mx-1 grid size-8 place-items-center rounded-lg transition-colors hover:bg-neutral-100 md:size-6 dark:hover:bg-neutral-800"
      >
        <span aria-hidden="true" className={`size-3 rounded-sm ${areaChartColor(shown).fill}`} />
      </button>

      {isOpen && (
        <PickerPanel
          anchor={root}
          label={label}
          align="left"
          width="w-60 md:w-52"
          content="gap-1.5 p-2 md:p-1.5"
          onClose={() => { setIsOpen(false) }}
        >
          <div role="group" aria-label={t({ en: 'Colors', uk: 'Кольори' })} className="grid grid-cols-4 gap-1.5">
            {AREA_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                aria-pressed={chosen === color}
                aria-label={AREA_COLOR_NAMES[color]}
                title={AREA_COLOR_NAMES[color]}
                onClick={() => { choose(color) }}
                className={`grid h-10 place-items-center rounded-lg transition-colors hover:bg-neutral-100 md:h-8 dark:hover:bg-neutral-800 ${
                  chosen === color ? 'ring-2 ring-blue-500 ring-inset' : ''
                }`}
              >
                <span aria-hidden="true" className={`size-5 rounded-full md:size-4 ${areaChartColor(color).fill}`} />
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-pressed={chosen === null}
            onClick={() => { choose(null) }}
            className={chosen === null ? `${option} ${optionOn}` : `${option} ${optionOff}`}
          >
            <span aria-hidden="true" className="w-5 shrink-0 md:w-3">
              {chosen === null ? '✓' : ''}
            </span>
            <span className="min-w-0 truncate">{AREA_COLOR_AUTOMATIC}</span>
          </button>
          <p className="px-2 text-xs text-neutral-500 dark:text-neutral-400">{AREA_COLOR_HINT}</p>
        </PickerPanel>
      )}
    </div>
  )
}
