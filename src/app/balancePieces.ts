import { categoryAges, MAX_CATEGORIES, type BalanceTotals, type Category, type CategoryChoice, type CategoryId } from '../core'
import { OTHER_LABEL } from './balanceLabels'
import { chartColor, OTHER_COLOR, type ChartColor } from './chartColors'
import { chartPieces, type ChartPiece } from './chartPieces'

/** What a piece of a Balance chart stands for: a category, or Other (BAL-5). */
export type PieceKey = CategoryChoice

/** One piece of a Balance chart, as it is drawn and named (BAL-6). */
export type BalancePiece = ChartPiece

/**
 * The colour each category wears wherever it is drawn (BAL-6): its place in the
 * order they were made, so every category there is has to be given.
 */
export function categoryColors(categories: readonly Category[]): Map<CategoryId, ChartColor> {
  return new Map(
    [...categoryAges(categories)].map(([id, age]) => [id, age < MAX_CATEGORIES ? chartColor(age) : OTHER_COLOR]),
  )
}

/**
 * The pieces of a period or a day that have anything in them — time, or tasks
 * completed (BAL-17): each category in the order given — the one they were
 * dragged into (BAL-20) — then Other. A category wears the colour of its place
 * in the order they were made, so neither moving one nor one with no time
 * changes the others' colours; there are never more categories than colours
 * (MAX_CATEGORIES), so none is ever reused.
 */
export function balancePieces(totals: BalanceTotals): BalancePiece[] {
  const colors = categoryColors(totals.categories.map(({ category }) => category))

  return chartPieces(
    [
      ...totals.categories.map(({ category, amount }) => ({
        key: category.id,
        label: category.name,
        amount,
        color: colors.get(category.id) ?? OTHER_COLOR,
      })),
      { key: 'other', label: OTHER_LABEL, amount: totals.other, color: OTHER_COLOR },
    ],
    totals.total,
  )
}
