import type { PeriodPoints, RewardPeriod } from '../../core'
import { describeAmount, describePoints } from '../rewardLabels'
import { t } from '../language'

interface RewardTotalsProps {
  /** As `rewardTotals` gives them. */
  totals: Record<RewardPeriod, PeriodPoints>
}

const PERIODS: readonly { readonly period: RewardPeriod; readonly label: string }[] = [
  { period: 'today', label: t({ en: 'Today', uk: 'Сьогодні' }) },
  { period: 'week', label: t({ en: 'This week', uk: 'Цей тиждень' }) },
  { period: 'month', label: t({ en: 'This month', uk: 'Цей місяць' }) },
  { period: 'year', label: t({ en: 'This year', uk: 'Цей рік' }) },
]

/**
 * Points earned in each period, one tile each, with what was redeemed in it
 * underneath when anything was, and under that what skipping habits lost
 * (HAB-34) — off the balance, but not spent on anything, so said apart.
 */
export function RewardTotals({ totals }: RewardTotalsProps) {
  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {PERIODS.map(({ period, label }) => {
        const { earned, redeemed, lost } = totals[period]
        return (
          <div
            key={period}
            className="flex flex-col gap-0.5 rounded-xl border border-neutral-200 bg-white px-3 py-2.5 dark:border-neutral-800 dark:bg-neutral-900"
          >
            <dt className="text-xs text-neutral-500 dark:text-neutral-400">{label}</dt>
            <dd className="flex flex-col">
              <span
                aria-label={`${describePoints(earned)} earned`}
                className="text-xl font-semibold text-neutral-900 tabular-nums dark:text-neutral-100"
              >
                {describeAmount(earned)}
              </span>
              {redeemed > 0 && (
                <span className="text-xs text-neutral-500 tabular-nums dark:text-neutral-400">−{describeAmount(redeemed)} redeemed</span>
              )}
              {lost > 0 && (
                <span className="text-xs text-rose-700/80 tabular-nums dark:text-rose-400/80">−{describeAmount(lost)} for skips</span>
              )}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
