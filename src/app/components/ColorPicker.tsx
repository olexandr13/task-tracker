import { useRef, useState, type ReactNode } from 'react'
import type { Hue } from '../../core'
import { HUE_NAMES } from '../colorLabels'
import { hueChartColor } from '../chartColors'
import { panelOption as option, panelOptionOff as optionOff, panelOptionOn as optionOn } from '../panelControls'
import { PickerPanel } from './PickerPanel'
import { t } from '../language'

interface ColorPickerProps<H extends Hue> {
  /** The hues to choose from, in their order: the wheel's eight for an area, every one for a tag. */
  hues: readonly H[]
  /** What the panel is called: `Color of Health`. */
  label: string
  /** What the button is called, saying the colour it is now. */
  buttonLabel: string
  /** The colour chosen, or null for the choice that is no colour of its own. */
  chosen: H | null
  /** What that choice is called: `Automatic` for an area, `No color` for a tag. */
  noneLabel: string
  /** A line under the choices, saying what that choice does; none when it says itself. */
  hint?: string
  /** What the button shows: a swatch of the colour in use, a tag's glyph. */
  children: ReactNode
  onChange: (color: H | null) => void
}

/**
 * A colour, chosen from a button that opens a panel of hues — the wheel's eight
 * for an area, all sixteen for a tag — and one choice for none of them — an area's Automatic (AREA-15), a tag's No color
 * (TAG-26) — the one in use marked. Like the goal picker it closes on a choice,
 * a colour being the whole of the job.
 */
export function ColorPicker<H extends Hue>({ hues, label, buttonLabel, chosen, noneLabel, hint, children, onChange }: ColorPickerProps<H>) {
  const [isOpen, setIsOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  function choose(color: H | null) {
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
        aria-label={buttonLabel}
        title={t({ en: 'Change color', uk: 'Змінити колір' })}
        className="-mx-1 grid size-8 place-items-center rounded-lg transition-colors hover:bg-neutral-100 md:size-6 dark:hover:bg-neutral-800"
      >
        {children}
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
            {hues.map((color) => (
              <button
                key={color}
                type="button"
                aria-pressed={chosen === color}
                aria-label={HUE_NAMES[color]}
                title={HUE_NAMES[color]}
                onClick={() => { choose(color) }}
                className={`grid h-10 place-items-center rounded-lg transition-colors hover:bg-neutral-100 md:h-8 dark:hover:bg-neutral-800 ${
                  chosen === color ? 'ring-2 ring-blue-500 ring-inset' : ''
                }`}
              >
                <span aria-hidden="true" className={`size-5 rounded-full md:size-4 ${hueChartColor(color).fill}`} />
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
            <span className="min-w-0 truncate">{noneLabel}</span>
          </button>
          {hint !== undefined && <p className="px-2 text-xs text-neutral-500 dark:text-neutral-400">{hint}</p>}
        </PickerPanel>
      )}
    </div>
  )
}
