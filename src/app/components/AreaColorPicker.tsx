import { AREA_COLORS, type AreaColor } from '../../core'
import { AREA_COLOR_AUTOMATIC, AREA_COLOR_HINT, AREA_COLOR_NAMES } from '../areaLabels'
import { areaChartColor } from '../chartColors'
import { colorOf } from '../colorLabels'
import { ColorPicker } from './ColorPicker'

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
 * eight hues and **Automatic**, the one in use marked.
 */
export function AreaColorPicker({ name, chosen, shown, onChange }: AreaColorPickerProps) {
  const label = colorOf(name)

  return (
    <ColorPicker
      hues={AREA_COLORS}
      label={label}
      buttonLabel={`${label}: ${chosen === null ? `${AREA_COLOR_AUTOMATIC}, ${AREA_COLOR_NAMES[shown].toLowerCase()}` : AREA_COLOR_NAMES[shown]}`}
      chosen={chosen}
      noneLabel={AREA_COLOR_AUTOMATIC}
      hint={AREA_COLOR_HINT}
      onChange={onChange}
    >
      <span aria-hidden="true" className={`size-3 rounded-sm ${areaChartColor(shown).fill}`} />
    </ColorPicker>
  )
}
