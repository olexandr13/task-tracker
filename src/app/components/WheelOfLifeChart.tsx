import { areaColors, type Period, type WheelOfLife } from '../../core'
import { describeAreaProgress, describeWheel, describeWheelCentre } from '../areaLabels'
import { areaChartColor } from '../chartColors'
import { t } from '../language'

const SIZE = 360
const CENTRE = SIZE / 2
/** How far the busiest area's wedge reaches. */
const RADIUS = 112
/** Where the names sit, just outside the wheel. */
const LABEL_RADIUS = RADIUS + 16
const HOLE = 30
/** As much of a name as the wheel has room for; the legend under it spells every one out. */
const LABEL_CHARACTERS = 14

function point(radius: number, angle: number): string {
  return `${(CENTRE + radius * Math.cos(angle)).toFixed(2)} ${(CENTRE + radius * Math.sin(angle)).toFixed(2)}`
}

/** A wedge from the middle out to `radius`, between two angles; a whole disc when they go all the way round. */
function wedge(radius: number, from: number, to: number): string {
  if (radius <= 0) return ''
  if (to - from >= Math.PI * 2 - 1e-6) {
    return `M ${point(radius, Math.PI)} A ${String(radius)} ${String(radius)} 0 1 0 ${point(radius, 0)} A ${String(radius)} ${String(radius)} 0 1 0 ${point(radius, Math.PI)} Z`
  }
  const large = to - from > Math.PI ? 1 : 0
  return `M ${String(CENTRE)} ${String(CENTRE)} L ${point(radius, from)} A ${String(radius)} ${String(radius)} 0 ${String(large)} 1 ${point(radius, to)} Z`
}

function shortened(name: string): string {
  return name.length > LABEL_CHARACTERS ? `${name.slice(0, LABEL_CHARACTERS - 1)}…` : name
}

interface WheelOfLifeChartProps {
  wheel: WheelOfLife
  period: Period
}

/**
 * The wheel of life (AREA-6): a wedge for each area, in the order the areas
 * were made, clockwise from the top. A wedge reaches as far as its area's
 * tasks in the period, the busiest one to the rim — by area, not by length, so
 * twice the tasks is twice the colour — and the part of it that is done is
 * solid, the rest pale. The middle says what the areas come to together
 * (AREA-7), and a legend under the wheel names every area with its count, so
 * the colours are never the only way to tell them apart.
 */
export function WheelOfLifeChart({ wheel, period }: WheelOfLifeChartProps) {
  const count = wheel.areas.length
  // Each area's own colour, or the one it takes automatically, as its row has (AREA-15).
  const colors = areaColors(wheel.areas.map(({ area }) => area))
  const busiest = Math.max(1, ...wheel.areas.map(({ progress }) => progress.total))
  const span = (Math.PI * 2) / count
  const reach = (tasks: number) => (tasks === 0 ? 0 : HOLE + (RADIUS - HOLE) * Math.sqrt(tasks / busiest))
  const centre = describeWheelCentre(wheel.inAreas)

  return (
    <div className="flex flex-col items-center gap-4">
      <svg
        viewBox={`0 0 ${String(SIZE)} ${String(SIZE)}`}
        role="img"
        aria-label={describeWheel(
          period,
          wheel.areas.map(({ area, progress }) => ({ name: area.name, progress })),
        )}
        className="w-full max-w-sm overflow-visible"
      >
        <circle cx={CENTRE} cy={CENTRE} r={RADIUS} className="fill-neutral-100 dark:fill-neutral-800" />

        {wheel.areas.map(({ area, progress }, index) => {
          const from = -Math.PI / 2 + index * span
          const to = from + span
          const { shape } = areaChartColor(colors[index])
          return (
            <g key={area.id}>
              <path d={wedge(reach(progress.total), from, to)} className={`${shape} opacity-30`} />
              <path d={wedge(reach(progress.completed), from, to)} className={shape} />
            </g>
          )
        })}

        {/* The spokes between the areas, over the wedges, so neighbours stay apart whatever their colour. */}
        {count > 1 &&
          wheel.areas.map(({ area }, index) => (
            <path
              key={area.id}
              d={`M ${String(CENTRE)} ${String(CENTRE)} L ${point(RADIUS, -Math.PI / 2 + index * span)}`}
              strokeWidth={2}
              className="stroke-white dark:stroke-neutral-900"
            />
          ))}
        <circle cx={CENTRE} cy={CENTRE} r={RADIUS} fill="none" className="stroke-neutral-200 dark:stroke-neutral-700" />
        <circle cx={CENTRE} cy={CENTRE} r={HOLE} className="fill-white dark:fill-neutral-900" />

        <text
          x={CENTRE}
          y={CENTRE - 1}
          textAnchor="middle"
          className="fill-neutral-900 text-[15px] font-semibold tabular-nums dark:fill-neutral-100"
        >
          {centre.figure}
        </text>
        <text x={CENTRE} y={CENTRE + 13} textAnchor="middle" className="fill-neutral-500 text-[10px] dark:fill-neutral-400">
          {centre.caption}
        </text>

        {wheel.areas.map(({ area, progress }, index) => {
          const middle = -Math.PI / 2 + (index + 0.5) * span
          const cos = Math.cos(middle)
          const sin = Math.sin(middle)
          // Centred only right over or under the wheel: a name centred a little to one side would
          // reach across the top into its neighbour's, as the twelve of a full wheel would.
          const anchor = cos > 0.1 ? 'start' : cos < -0.1 ? 'end' : 'middle'
          // Under the wheel the two lines hang below their point; above it they stand on it.
          const top = sin > 0.3 ? 4 : sin < -0.3 ? -14 : -4
          const x = CENTRE + LABEL_RADIUS * cos
          const y = CENTRE + LABEL_RADIUS * sin + top
          return (
            <text key={area.id} x={x} y={y} textAnchor={anchor} aria-hidden="true">
              <tspan x={x} dy="0.7em" className="fill-neutral-700 text-[12px] font-medium dark:fill-neutral-200">
                {shortened(area.name)}
              </tspan>
              <tspan x={x} dy="1.25em" className="fill-neutral-500 text-[11px] tabular-nums dark:fill-neutral-400">
                {progress.total === 0 ? '–' : `${String(progress.completed)}/${String(progress.total)}`}
              </tspan>
            </text>
          )
        })}
      </svg>

      <ul aria-label={t({ en: 'Areas on the wheel', uk: 'Сфери на колесі' })} className="grid w-full max-w-md gap-x-6 gap-y-1.5 sm:grid-cols-2">
        {wheel.areas.map(({ area, progress }, index) => (
          <li key={area.id} className="flex min-w-0 items-center gap-2 text-sm">
            <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-sm ${areaChartColor(colors[index]).fill}`} />
            <span className="min-w-0 flex-1 truncate text-neutral-800 dark:text-neutral-200">{area.name}</span>
            <span className="shrink-0 text-neutral-500 tabular-nums dark:text-neutral-400">
              {describeAreaProgress(progress)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
