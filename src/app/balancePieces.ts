import { categoryAges, MAX_CATEGORIES, type BalanceTotals, type CategoryId } from '../core'
import { OTHER_LABEL } from './balanceLabels'
import { chartColor, OTHER_COLOR } from './chartColors'
import { chartPieces, type ChartPiece } from './chartPieces'

/** What a piece of a Balance chart stands for: a category, or Other (BAL-5). */
export type PieceKey = CategoryId | 'other'

/** One piece of a Balance chart, as it is drawn and named (BAL-6). */
export type BalancePiece = ChartPiece

/**
 * The pieces of a period or a day that have anything in them — time, or tasks
 * completed (BAL-17): each category in the order given — the one they were
 * dragged into (BAL-20) — then Other. A category wears the colour of its place
 * in the order they were made, so neither moving one nor one with no time
 * changes the others' colours; there are never more categories than colours
 * (MAX_CATEGORIES), so none is ever reused.
 */
export function balancePieces(totals: BalanceTotals): BalancePiece[] {
  const ages = categoryAges(totals.categories.map(({ category }) => category))

  return chartPieces(
    [
      ...totals.categories.map(({ category, amount }) => {
        const age = ages.get(category.id) ?? MAX_CATEGORIES
        return {
          key: category.id,
          label: category.name,
          amount,
          color: age < MAX_CATEGORIES ? chartColor(age) : OTHER_COLOR,
        }
      }),
      { key: 'other', label: OTHER_LABEL, amount: totals.other, color: OTHER_COLOR },
    ],
    totals.total,
  )
}
