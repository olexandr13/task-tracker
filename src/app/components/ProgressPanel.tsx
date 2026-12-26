import { Fragment } from 'react'
import { summarize, summarizeBlocks, type BlockProgress, type Period, type Progress, type Task, type TodayPlan } from '../../core'
import { t } from '../language'
import { MILESTONE_LABELS } from '../todayLabels'
import { TickIcon } from './TickIcon'

interface ProgressPanelProps {
  tasks: Task[]
  /** Which block a task is in, which says which milestone it counts towards (PROG-18). */
  plan: TodayPlan
  /** The moment the bars are drawn for; which period a task falls in depends on it. */
  now: Date
  /** Soften the bars while Procrastination mode is on (JUST-5). */
  dimmed?: boolean
}

const PERIODS: readonly { readonly period: Period; readonly label: string }[] = [
  { period: 'today', label: t({ en: 'Today', uk: 'Сьогодні' }) },
  { period: 'week', label: t({ en: 'Week', uk: 'Тиждень' }) },
  { period: 'month', label: t({ en: 'Month', uk: 'Місяць' }) },
]

/** How today, this week and this month are going, one bar each. */
export function ProgressPanel({ tasks, plan, now, dimmed = false }: ProgressPanelProps) {
  return (
    <div
      className={`flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3.5 dark:border-neutral-800 dark:bg-neutral-900${dimmed ? ' opacity-25' : ''}`}
    >
      {PERIODS.map(({ period, label }) => (
        <ProgressBar
          key={period}
          label={label}
          progress={summarize(tasks, period, now)}
          blocks={summarizeBlocks(tasks, period, plan, now)}
        />
      ))}
    </div>
  )
}

interface ProgressBarProps {
  label: string
  progress: Progress
  /** The stretches of the bar, each ending in its milestone. */
  blocks: readonly BlockProgress[]
}

/**
 * One period's bar: a stretch for each block, longer the more tasks it holds,
 * ending in a milestone that is ticked once the block is done. The length goes by
 * the square root of the count, so the few that must be done are not a speck
 * beside a month of everything else. Each stretch fills
 * by itself, so optional work never reads as progress on what must be done. In
 * words only the first milestone not reached is named: the one to go for next.
 */
function ProgressBar({ label, progress, blocks }: ProgressBarProps) {
  const { completed, total, remaining, percent } = progress
  const empty = total === 0
  const next = blocks.find((block) => block.remaining > 0)
  // Done ahead of the next milestone: drawn paler, so the full green leads up to that one.
  const isAhead = (block: BlockProgress) => next !== undefined && blocks.indexOf(block) > blocks.indexOf(next)
  const caption = empty
    ? t({ en: 'Nothing due', uk: 'Нічого не заплановано' })
    : next === undefined ? ALL_DONE : describeBlock(next)
  const overall = `${String(completed)}/${String(total)} · ${describeRemaining(remaining)}`

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-medium text-neutral-700 dark:text-neutral-300">{label}</span>
        <span className="text-right tabular-nums text-neutral-500 dark:text-neutral-400">{caption}</span>
      </div>

      <div className="flex items-center gap-2">
        <div
          role="progressbar"
          aria-label={label}
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuetext={empty ? caption : [overall, ...blocks.map(describeBlock)].join(', ')}
          className="flex h-3.5 min-w-0 flex-1 items-center gap-0.5"
        >
          {empty && <div className={track} />}
          {blocks.map((block) => (
            <Fragment key={block.block}>
              <div className={`${track} min-w-3`} style={{ flexGrow: Math.sqrt(block.total) }} title={describeBlock(block)}>
                <div
                  className={`h-full rounded-full transition-[width,background-color] duration-300 ${isAhead(block) ? 'bg-green-600/40' : 'bg-green-600'}`}
                  style={{ width: `${String(block.percent)}%` }}
                />
              </div>
              <Milestone
                reached={block.remaining === 0}
                next={block === next}
                ahead={isAhead(block)}
                title={describeBlock(block)}
              />
            </Fragment>
          ))}
        </div>

        <span
          title={empty ? undefined : overall}
          className="w-9 shrink-0 text-right text-xs tabular-nums text-neutral-500 dark:text-neutral-400"
        >
          {empty ? '—' : `${String(percent)}%`}
        </span>
      </div>
    </div>
  )
}

const track = 'h-1.5 flex-1 basis-0 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800'

interface MilestoneProps {
  reached: boolean
  /** The first not reached, the one to go for. */
  next: boolean
  /** Past the next one, so paler when reached before it. */
  ahead: boolean
  title: string
}

/** The end of a block's stretch: ticked once reached, and ringed in green while it is the next to reach. */
function Milestone({ reached, next, ahead, title }: MilestoneProps) {
  const look = reached
    ? ahead ? 'border-transparent bg-green-600/40 text-white' : 'border-green-600 bg-green-600 text-white'
    : next ? 'border-green-600 dark:border-green-500' : 'border-neutral-300 dark:border-neutral-700'

  return (
    <span
      title={title}
      className={`grid size-3.5 shrink-0 place-items-center rounded-full border-2 transition-colors duration-300 ${look}`}
    >
      {reached && <TickIcon className="size-2.5" />}
    </span>
  )
}

const ALL_DONE = t({ en: 'All done', uk: 'Усе виконано' })

function describeBlock({ block, completed, total }: BlockProgress): string {
  return `${MILESTONE_LABELS[block]} · ${String(completed)}/${String(total)}`
}

function describeRemaining(remaining: number): string {
  return remaining === 0 ? t({ en: 'all done', uk: 'усе виконано' }) : t({ en: `${String(remaining)} left`, uk: `залишилось ${String(remaining)}` })
}
