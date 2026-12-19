import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  useSensor,
  useSensors,
  type Announcements,
  type Modifier,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useCallback, useEffect, useEffectEvent, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import {
  balanceByDay,
  balanceCompletions,
  balanceSessions,
  balanceTotals,
  completionsByDay,
  completionTotals,
  isCategoryLimitReached,
  isCategoryName,
  toLocalDay,
  type BalanceTotals,
  type Category,
  type CategoryId,
  type DayBalance,
  type Period,
  type Task,
  type TimeEntryChange,
  type TimeEntryId,
} from '../../core'
import {
  BALANCE_HEADING,
  BALANCE_INTRO,
  CATEGORIES_HELP,
  CATEGORIES_ORDER_HINT,
  CATEGORY_LIMIT,
  CATEGORY_NAME_EMPTY,
  CATEGORY_NAME_TAKEN,
  CATEGORY_NAME_TOO_LONG,
  COMPLETIONS_HEADING,
  NO_CATEGORIES_HINT,
  NOTHING_COMPLETED,
  NOTHING_LOGGED,
  PERIOD_IN_A_SENTENCE,
  TIME_HEADING,
} from '../balanceLabels'
import { balancePieces, type BalancePiece, type PieceKey } from '../balancePieces'
import { TASKS_MEASURE, TIME_MEASURE, type ChartMeasure } from '../chartLabels'
import { DRAG_INSTRUCTIONS } from '../dragLabels'
import { NestedMouseSensor, NestedTouchSensor } from '../dragSensors'
import { deleteControl, dragGrip } from '../rowControls'
import type { TaskTimer } from '../useTaskTimer'
import { BalanceCompletionList } from './BalanceCompletionList'
import { BalanceSessionList } from './BalanceSessionList'
import { CategoryTimePicker } from './CategoryTimePicker'
import { DayColumnsChart } from './DayColumnsChart'
import { GripIcon } from './GripIcon'
import { InfoButton } from './InfoButton'
import { PeriodChoice } from './PeriodChoice'
import { PencilIcon } from './PencilIcon'
import { SplitChart } from './SplitChart'
import { TagPicker } from './TagPicker'
import { t } from '../language'
import { tagColorOf, useTagColors } from '../tagColors'
import { tagChipTone } from '../tagTones'

const heading = 'text-sm font-medium text-neutral-700 dark:text-neutral-300'
const card = 'rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900'
const note = 'text-xs text-neutral-500 dark:text-neutral-400'
const field =
  'min-w-0 flex-1 rounded-lg border border-neutral-300 bg-transparent px-2.5 py-2 text-base text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none md:px-2 md:py-1 md:text-sm dark:border-neutral-700 dark:text-neutral-100 dark:placeholder:text-neutral-500'
const warning = 'px-1 text-xs text-red-600 dark:text-red-400'
const smallControl =
  'flex size-8 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900 md:size-6 dark:hover:bg-neutral-800 dark:hover:text-neutral-100'
/** In the page's gutter, level with the name, so it takes nothing from the card. */
const grip = `${dragGrip} top-3`
/** A card rides straight up and down: the categories are one column. */
const straightUpAndDown: Modifier = ({ transform }) => ({ ...transform, x: 0 })
const chip = 'flex max-w-40 min-w-0 items-center gap-0.5 rounded-full py-0.5 pr-0.5 pl-2 text-xs'
/** A bound tag's label while the tag has no colour (TAG-26). */
const chipPlain = 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'

interface BalancePageProps {
  categories: readonly Category[]
  /** Every task, the trash too: time on a deleted task still counts until it is purged (BAL-3). */
  tasks: readonly Task[]
  /** Every tag there is, to bind. */
  knownTags: readonly string[]
  now: Date
  /** Makes a category. False when there is one of that name already, or as many as there can be. */
  onAdd: (name: string) => boolean
  /** Renames a category. False when another is called that already. */
  onRename: (id: CategoryId, name: string) => boolean
  /** A category dropped where another one is (BAL-20). */
  onMove: (id: CategoryId, overId: CategoryId) => void
  onBind: (id: CategoryId, tag: string) => void
  onUnbind: (id: CategoryId, tag: string) => void
  /** Logs time straight to a category, with what it went on or null for nothing said (BAL-14). */
  onLogTime: (id: CategoryId, minutes: number, comment: string | null) => void
  /** Takes back a session logged straight to a category (BAL-15). */
  onRemoveTime: (id: CategoryId, entryId: TimeEntryId) => void
  /** Changes how long a session logged straight to a category was and what it went on (BAL-15). */
  onChangeTime: (id: CategoryId, entryId: TimeEntryId, change: TimeEntryChange) => void
  onDelete: (id: CategoryId) => void
  /** This device's timer, which can run on a category (BAL-21). */
  timer: Pick<TaskTimer, 'state' | 'clock' | 'startCategory' | 'stop'>
  /** The category being gone to from the running timer's chip, or null (BAL-21). */
  revealed?: CategoryId | null
  /** Told once that category is in view, for the request to be let go of. */
  onRevealed?: () => void
}

/**
 * The Balance page (BAL-1): how the time logged in a period, and the tasks
 * completed in it, divide between the categories the owner names, each bound
 * to tags, so a day of nothing but work shows as one. Above, the totals for
 * Today, this week or this month; below, the categories themselves, made,
 * renamed, bound and deleted in place, and time logged straight to one (BAL-14).
 *
 * The period is not kept: the page opens on Today, which is the one asked about
 * most — whether there has been any rest yet (BAL-2).
 */
export function BalancePage({ tasks, ...listed }: BalancePageProps) {
  const { categories, now } = listed
  const [period, setPeriod] = useState<Period>('today')

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-1.5">
        <h2 className="text-lg leading-6 text-neutral-900 dark:text-neutral-100">{BALANCE_HEADING}</h2>
        <InfoButton label={BALANCE_HEADING}>
          {BALANCE_INTRO.map((line) => (
            <p key={line}>{line}</p>
          ))}
          {CATEGORIES_HELP.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </InfoButton>
      </div>

      <div className="flex flex-col gap-3">
        <PeriodChoice period={period} onChange={setPeriod} name="balance-period" />

        {/* Side by side where there is room for both, so the two divisions read across; stacked on a phone. */}
        <div className="grid gap-3 lg:grid-cols-2">
          <ChartCard
            title={TIME_HEADING}
            measure={TIME_MEASURE}
            period={period}
            now={now}
            totals={balanceTotals(categories, tasks, period, now)}
            byDay={() => balanceByDay(categories, tasks, period, now)}
            nothing={NOTHING_LOGGED[period]}
            listFor={(piece) => (
              <BalanceSessionList
                piece={piece}
                sessions={balanceSessions(categories, tasks, categoryOf(piece.key), period, now)}
                when={PERIOD_IN_A_SENTENCE[period]}
                now={now}
              />
            )}
          >
            {categories.length === 0 && <p className={note}>{NO_CATEGORIES_HINT}</p>}
          </ChartCard>
  
          <ChartCard
            title={COMPLETIONS_HEADING}
            measure={TASKS_MEASURE}
            period={period}
            now={now}
            totals={completionTotals(categories, tasks, period, now)}
            byDay={() => completionsByDay(categories, tasks, period, now)}
            nothing={NOTHING_COMPLETED[period]}
            listFor={(piece) => (
              <BalanceCompletionList
                piece={piece}
                completions={balanceCompletions(categories, tasks, categoryOf(piece.key), period, now)}
                when={PERIOD_IN_A_SENTENCE[period]}
                today={toLocalDay(now)}
              />
            )}
          />
        </div>
      </div>

      <Categories {...listed} />
    </div>
  )
}

/** The category a piece stands for, or null for Other (BAL-5). */
function categoryOf(key: PieceKey): CategoryId | null {
  return key === 'other' ? null : key
}

interface ChartCardProps {
  title: string
  /** What the charts count — time spent, or tasks completed — and how they read. */
  measure: ChartMeasure
  period: Period
  now: Date
  totals: BalanceTotals
  /** The period day by day, worked out only where it is drawn: a week or a month (BAL-13, BAL-18). */
  byDay: () => readonly DayBalance[]
  /** What stands in for the charts when nothing was counted in the period. */
  nothing: string
  /** What is listed under the charts for the piece pressed in the legend (BAL-16, BAL-19). */
  listFor: (piece: BalancePiece) => ReactNode
  /** Anything said at the foot of the card. */
  children?: ReactNode
}

/**
 * One measure of the period (BAL-6, BAL-17): its total and one bar divided
 * between the categories, with the legend under it, and on a week or a month
 * the same day by day (BAL-13, BAL-18). A piece pressed in the legend stays
 * picked out across both charts of the card, and across a change of period,
 * and what is behind it is listed under them (BAL-16, BAL-19) — only then, so
 * the page does not open on a long list.
 */
function ChartCard({ title, measure, period, now, totals, byDay, nothing, listFor, children }: ChartCardProps) {
  const headingId = useId()
  const [pinned, setPinned] = useState<PieceKey | null>(null)
  const [pointed, setPointed] = useState<PieceKey | null>(null)

  const pieces = balancePieces(totals)
  // Picking out something the period has nothing for would only fade everything.
  const wanted = pointed ?? pinned
  const active = pieces.some((piece) => piece.key === wanted) ? wanted : null
  // Only a press lists what is behind a piece: pointing would push the page about under the pointer.
  const listed = pieces.find((piece) => piece.key === pinned) ?? null

  return (
    <section aria-labelledby={headingId} className={`${card} flex flex-col gap-3 px-4 py-3.5`}>
      <h2 id={headingId} className={heading}>
        {title}
      </h2>

      {totals.total === 0 ? (
        <p className="py-2 text-sm text-neutral-500 dark:text-neutral-400">{nothing}</p>
      ) : (
        <>
          <SplitChart
            pieces={pieces}
            total={totals.total}
            measure={measure}
            when={PERIOD_IN_A_SENTENCE[period]}
            active={active}
            pinned={pinned}
            onPin={(key) => { setPinned(pinned === key ? null : key) }}
            onPreview={setPointed}
          />

          {period !== 'today' && (
            <DayColumnsChart
              // Keyed by the period, so a day chosen in a week is not looked for in a month.
              key={period}
              columns={byDay().map((day) => ({ day: day.day, total: day.total, pieces: balancePieces(day) }))}
              measure={measure}
              period={period}
              today={toLocalDay(now)}
              active={active}
            />
          )}

          {listed !== null && listFor(listed)}
        </>
      )}

      {children}
    </section>
  )
}

type CategoriesProps = Omit<BalancePageProps, 'tasks'>

/** Why a name typed for a category is refused, or a new one at all. */
type Refusal = 'empty' | 'invalid' | 'taken' | 'full'

const REFUSALS: Record<Refusal, string> = {
  empty: CATEGORY_NAME_EMPTY,
  invalid: CATEGORY_NAME_TOO_LONG,
  taken: CATEGORY_NAME_TAKEN,
  full: CATEGORY_LIMIT,
}

function checkName(name: string): Refusal | null {
  if (name.trim() === '') return 'empty'
  return isCategoryName(name) ? null : 'invalid'
}

/**
 * The categories, edited where they are listed (BAL-7 to BAL-10): a box on top
 * makes one, and each row renames itself in place, binds and unbinds its tags,
 * takes time logged straight to it (BAL-14) or timed on it (BAL-21), and
 * deletes itself. The rows are dragged into the owner's order (BAL-20), as the
 * areas of life are (AREA-14). A refused name
 * is said under its box rather than the button being dimmed, so the reason is
 * there when the click is.
 */
function Categories({ categories, onAdd, onRename, onMove, revealed = null, ...row }: CategoriesProps) {
  const headingId = useId()
  const [typed, setTyped] = useState('')
  const [refused, setRefused] = useState<Refusal | null>(null)
  // The category being renamed, what has been typed over its name, and why it was last refused.
  const [editing, setEditing] = useState<Editing | null>(null)

  // A few pixels with a mouse, a held moment with a finger, as an area of life asks (AREA-14).
  const sensors = useSensors(
    useSensor(NestedMouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(NestedTouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const nameOf = (id: string | number) => categories.find((category) => category.id === id)?.name ?? ''
  /** Where a category is, as a person counts. */
  const placeOf = (id: string | number) => {
    const place = String(categories.findIndex((category) => category.id === id) + 1)
    const count = String(categories.length)
    return t({ en: `position ${place} of ${count}`, uk: `позиція ${place} з ${count}` })
  }

  const announcements: Announcements = {
    onDragStart: ({ active }) =>
      t({ en: `Picked up “${nameOf(active.id)}”, ${placeOf(active.id)}.`, uk: `Узято «${nameOf(active.id)}», ${placeOf(active.id)}.` }),
    onDragOver: ({ active, over }) =>
      over === null
        ? t({ en: `“${nameOf(active.id)}” is not over the categories.`, uk: `«${nameOf(active.id)}» не над категоріями.` })
        : t({ en: `“${nameOf(active.id)}” is over ${placeOf(over.id)}.`, uk: `«${nameOf(active.id)}» над: ${placeOf(over.id)}.` }),
    onDragEnd: ({ active, over }) =>
      over === null
        ? t({ en: `“${nameOf(active.id)}” dropped.`, uk: `«${nameOf(active.id)}» відпущено.` })
        : t({ en: `“${nameOf(active.id)}” dropped at ${placeOf(over.id)}.`, uk: `«${nameOf(active.id)}» відпущено: ${placeOf(over.id)}.` }),
    onDragCancel: ({ active }) =>
      t({ en: `Moving “${nameOf(active.id)}” was cancelled.`, uk: `Переміщення «${nameOf(active.id)}» скасовано.` }),
  }

  function handleAdd() {
    const refusal = checkName(typed) ?? (isCategoryLimitReached(categories) ? 'full' : null)
    if (refusal !== null) {
      setRefused(refusal)
      return
    }

    if (onAdd(typed)) {
      setTyped('')
      setRefused(null)
    } else {
      setRefused('taken')
    }
  }

  function commitRename() {
    if (editing === null) return

    const category = categories.find((candidate) => candidate.id === editing.id)
    if (category === undefined) {
      setEditing(null)
      return
    }

    const refusal = checkName(editing.name)
    // A name that will not do leaves the box open with it still in, to fix or give up on.
    if (refusal !== null) {
      setEditing({ ...editing, refused: refusal })
      return
    }

    if (editing.name.trim() === category.name || onRename(category.id, editing.name)) {
      setEditing(null)
    } else {
      setEditing({ ...editing, refused: 'taken' })
    }
  }

  function handleRenameKeys(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      commitRename()
    } else if (event.key === 'Escape') {
      // Giving up leaves the category named as it was, as dropping a title edit does.
      event.preventDefault()
      setEditing(null)
    }
  }

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className={heading}>
        {t({ en: 'Categories', uk: 'Категорії' })}
      </h2>

      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            name="category-name"
            value={typed}
            onChange={(event) => {
              setTyped(event.target.value)
              setRefused(null)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                handleAdd()
              }
            }}
            placeholder={t({ en: 'Add a category', uk: 'Додати категорію' })}
            aria-label={t({ en: 'Name of the new category', uk: 'Назва нової категорії' })}
            aria-invalid={refused !== null}
            autoComplete="off"
            enterKeyHint="done"
            className={field}
          />
          <button
            type="button"
            onClick={handleAdd}
            className="shrink-0 self-stretch rounded-lg px-3 text-base text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 active:bg-neutral-100 md:self-auto md:px-2.5 md:py-1 md:text-sm dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 dark:active:bg-neutral-800"
          >
            {t({ en: 'Add', uk: 'Додати' })}
          </button>
        </div>
        {refused !== null && (
          <p role="alert" className={warning}>
            {REFUSALS[refused]}
          </p>
        )}
      </div>

      {categories.length === 0 ? (
        <p className="py-4 text-center text-sm text-neutral-400 dark:text-neutral-600">
          {t({ en: 'No categories yet. Add one above, such as Work or Rest.', uk: 'Категорій ще немає. Додайте одну вгорі, як-от Робота чи Відпочинок.' })}
        </p>
      ) : (
        <>
          {categories.length > 1 && <p className={note}>{CATEGORIES_ORDER_HINT}</p>}

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[straightUpAndDown]}
            accessibility={{ announcements, screenReaderInstructions: DRAG_INSTRUCTIONS }}
            onDragEnd={({ active, over }) => {
              if (over !== null && active.id !== over.id) onMove(String(active.id), String(over.id))
            }}
          >
            <SortableContext items={categories.map((category) => category.id)} strategy={verticalListSortingStrategy}>
              <ul className="flex flex-col gap-1.5">
                {categories.map((category) => (
                  <CategoryRow
                    key={category.id}
                    {...row}
                    category={category}
                    editing={editing?.id === category.id ? editing : null}
                    onStartRename={() => { setEditing({ id: category.id, name: category.name, refused: null }) }}
                    onType={(name) => { setEditing({ id: category.id, name, refused: null }) }}
                    onRenameKeys={handleRenameKeys}
                    onCommitRename={commitRename}
                    revealed={revealed === category.id}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        </>
      )}
    </section>
  )
}

/** A rename under way: whose, what has been typed, and why it was last refused. */
interface Editing {
  readonly id: CategoryId
  readonly name: string
  readonly refused: Refusal | null
}

interface CategoryRowProps
  extends Omit<CategoriesProps, 'categories' | 'onAdd' | 'onRename' | 'onMove' | 'revealed'> {
  category: Category
  /** The rename under way, when it is this category's. */
  editing: Editing | null
  onStartRename: () => void
  onType: (name: string) => void
  onRenameKeys: (event: KeyboardEvent<HTMLInputElement>) => void
  onCommitRename: () => void
  /** Whether the running timer's chip was followed here (BAL-21). */
  revealed: boolean
}

/** One category's card: dragged into its place (BAL-20), renamed, timed, bound, deleted. */
function CategoryRow({
  category,
  knownTags,
  now,
  editing,
  onStartRename,
  onType,
  onRenameKeys,
  onCommitRename,
  onBind,
  onUnbind,
  onLogTime,
  onRemoveTime,
  onChangeTime,
  onDelete,
  timer,
  revealed,
  onRevealed,
}: CategoryRowProps) {
  const tagColors = useTagColors()
  const row = useRef<HTMLLIElement | null>(null)
  const { setNodeRef, setActivatorNodeRef, listeners, attributes, isDragging, transform, transition } = useSortable({
    id: category.id,
  })
  // The same function every render, so a timer's tick does not take the card from under a drag.
  const setRow = useCallback(
    (element: HTMLLIElement | null) => {
      row.current = element
      setNodeRef(element)
    },
    [setNodeRef],
  )
  // The timer's run, when it is on this category (BAL-21).
  const { state } = timer
  const run = state.status === 'running' && state.kind === 'category' && state.categoryId === category.id ? state : null

  const bringUp = useEffectEvent(() => {
    row.current?.scrollIntoView({ block: 'center' })
    onRevealed?.()
  })

  useEffect(() => {
    if (revealed) bringUp()
  }, [revealed])

  return (
    <li
      ref={setRow}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`group/card relative ${card} flex flex-col gap-2 py-2 pr-1.5 pl-3${isDragging ? ' z-10 shadow-lg' : ''}`}
    >
      {/* Shown on hover, and where the keyboard reaches it; a phone holds the name instead. */}
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={t({ en: `Move the category “${category.name}”`, uk: `Перемістити категорію «${category.name}»` })}
        title={t({ en: 'Drag to move', uk: 'Перетягніть, щоб перемістити' })}
        className={
          isDragging ? `${grip} opacity-100` : `${grip} opacity-0 group-hover/card:opacity-100 focus-visible:opacity-100`
        }
      >
        <GripIcon className="size-3.5" />
      </button>

      <div className="flex items-center gap-1">
        {editing !== null ? (
          <input
            type="text"
            name="category-name"
            value={editing.name}
            onChange={(event) => { onType(event.target.value) }}
            onKeyDown={onRenameKeys}
            onBlur={onCommitRename}
            // Asking to rename is asking to type: the caret goes there, over the old name.
            autoFocus
            aria-label={t({ en: `Name of the category "${category.name}"`, uk: `Назва категорії «${category.name}»` })}
            aria-invalid={editing.refused !== null}
            autoComplete="off"
            enterKeyHint="done"
            className={field}
          />
        ) : (
          <span
            // A pointer picks the card up by its name: a few pixels with a mouse,
            // a held moment with a finger, so a swipe still scrolls. Not from the
            // controls beside it, whose panel has boxes to select text in.
            {...listeners}
            onContextMenu={(event) => { event.preventDefault() }}
            className="min-w-0 flex-1 touch-manipulation truncate py-1 text-sm font-medium text-neutral-900 select-none dark:text-neutral-100"
          >
            {category.name}
          </span>
        )}

        {editing === null && (
          <CategoryTimePicker
            category={category}
            now={now}
            onLog={(minutes, comment) => { onLogTime(category.id, minutes, comment) }}
            onRemove={(entryId) => { onRemoveTime(category.id, entryId) }}
            onChange={(entryId, change) => { onChangeTime(category.id, entryId, change) }}
            timer={{
              running: run !== null,
              startedAt: run?.startedAt ?? null,
              clock: timer.clock,
              onStart: () => { timer.startCategory(category.id) },
              onStop: timer.stop,
            }}
            startOpen={revealed}
          />
        )}

        {editing === null && (
          <button
            type="button"
            onClick={onStartRename}
            aria-label={t({ en: `Rename the category "${category.name}"`, uk: `Перейменувати категорію «${category.name}»` })}
            title={t({ en: 'Rename category', uk: 'Перейменувати категорію' })}
            className={smallControl}
          >
            <PencilIcon className="size-3.5 shrink-0" />
          </button>
        )}

        <button
          type="button"
          onClick={() => { onDelete(category.id) }}
          aria-label={t({ en: `Delete the category "${category.name}"`, uk: `Видалити категорію «${category.name}»` })}
          title={t({ en: 'Delete category', uk: 'Видалити категорію' })}
          className={`flex h-8 shrink-0 items-center rounded-lg px-2 text-base leading-none md:h-6 md:px-1.5 ${deleteControl}`}
        >
          ×
        </button>
      </div>

      {editing !== null && editing.refused !== null && (
        <p role="alert" className={warning}>
          {REFUSALS[editing.refused]}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        {category.tags.length === 0 ? (
          <span className={note}>{t({ en: 'No tags bound yet.', uk: 'Теги ще не прив’язано.' })}</span>
        ) : (
          <ul aria-label={t({ en: `Tags bound to ${category.name}`, uk: `Теги, прив’язані до «${category.name}»` })} className="flex min-w-0 flex-wrap gap-1">
            {category.tags.map((tag) => (
              <li key={tag} className={`${chip} ${tagChipTone(tagColorOf(tagColors, tag), chipPlain)}`}>
                <span className="min-w-0 truncate">#{tag}</span>
                <button
                  type="button"
                  onClick={() => { onUnbind(category.id, tag) }}
                  aria-label={t({ en: `Unbind "${tag}" from ${category.name}`, uk: `Відв’язати «${tag}» від «${category.name}»` })}
                  title={t({ en: 'Unbind tag', uk: 'Відв’язати тег' })}
                  className={`flex size-5 shrink-0 items-center justify-center rounded-full leading-none ${deleteControl}`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}

        <TagPicker
          tags={category.tags}
          known={knownTags}
          onAdd={(tag) => { onBind(category.id, tag) }}
          onRemove={(tag) => { onUnbind(category.id, tag) }}
          label={t({ en: `Tags bound to ${category.name}`, uk: `Теги, прив’язані до «${category.name}»` })}
          align="left"
        />
      </div>
    </li>
  )
}
