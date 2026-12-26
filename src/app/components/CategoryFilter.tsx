import { filterableCategories, type Category, type CategoryChoice } from '../../core'
import { FILTER_CLEAR, FILTER_LABEL, OTHER_LABEL } from '../balanceLabels'
import { categoryColors } from '../balancePieces'
import { OTHER_COLOR } from '../chartColors'
import { CloseIcon } from './CloseIcon'

const chip =
  'flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 text-sm whitespace-nowrap outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-blue-500 [-webkit-tap-highlight-color:transparent] md:min-h-8 md:px-3'
const chipOn =
  'border-neutral-400 bg-neutral-200/80 font-medium text-neutral-900 dark:border-neutral-500 dark:bg-neutral-800 dark:text-neutral-100'
/** Off, and Show all: the same but for the edge, which only a category has. */
const quiet =
  'text-neutral-500 hover:bg-neutral-100 active:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800/60 dark:active:bg-neutral-800/60'
const chipOff = `border-neutral-200 dark:border-neutral-800 ${quiet}`
const clear = `border-transparent ${quiet}`

interface CategoryFilterProps {
  /** Every Balance category, in the order they were dragged into (BAL-20). */
  categories: readonly Category[]
  /** What is chosen; nothing is every task. */
  chosen: readonly CategoryChoice[]
  onChange: (chosen: readonly CategoryChoice[]) => void
}

/**
 * The Balance categories as a strip of chips over the tasks (BAL-22): pressing
 * one shows only its tasks, pressing more adds theirs, and pressing one again
 * takes it off. Other is the tasks in no category. Drawn only once a category
 * has a tag, there being nothing to tell the tasks apart by before that.
 *
 * It scrolls sideways rather than wrapping, as a section's strip does (UI-84).
 */
export function CategoryFilter({ categories, chosen, onChange }: CategoryFilterProps) {
  const offered = filterableCategories(categories)
  if (offered.length === 0) return null

  const colors = categoryColors(categories)
  const choices = [
    ...offered.map((category) => ({
      key: category.id,
      label: category.name,
      fill: (colors.get(category.id) ?? OTHER_COLOR).fill,
    })),
    { key: 'other', label: OTHER_LABEL, fill: OTHER_COLOR.fill },
  ]

  function toggle(key: CategoryChoice) {
    onChange(chosen.includes(key) ? chosen.filter((choice) => choice !== key) : [...chosen, key])
  }

  return (
    <div
      role="group"
      aria-label={FILTER_LABEL}
      className="-mx-4 overflow-x-auto -my-1 px-4 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <div className="flex w-max gap-1.5">
        {choices.map(({ key, label, fill }) => {
          const on = chosen.includes(key)
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              onClick={() => { toggle(key) }}
              className={`${chip} ${on ? chipOn : chipOff}`}
            >
              <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${fill}`} />
              <span className="max-w-40 truncate">{label}</span>
            </button>
          )
        })}
        {chosen.length > 0 && (
          <button type="button" onClick={() => { onChange([]) }} className={`${chip} ${clear}`}>
            <CloseIcon />
            {FILTER_CLEAR}
          </button>
        )}
      </div>
    </div>
  )
}
