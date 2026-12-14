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
import { useId, useState, type KeyboardEvent } from 'react'
import {
  areaColors,
  isAreaLimitReached,
  isAreaName,
  wheelOfLife,
  type Area,
  type AreaColor,
  type AreaId,
  type Period,
  type Task,
} from '../../core'
import {
  AREA_LIMIT,
  AREA_NAME_EMPTY,
  AREA_NAME_TAKEN,
  AREA_NAME_TOO_LONG,
  AREAS_HEADING,
  AREAS_INTRO,
  AREAS_LIST_HEADING,
  AREAS_ORDER_HINT,
  describeNothingInAreas,
  describeOutside,
  NO_AREA_TAGS,
  NO_AREAS,
} from '../areaLabels'
import { NestedMouseSensor, NestedTouchSensor } from '../dragSensors'
import { deleteControl, dragGrip } from '../rowControls'
import { AreaColorPicker } from './AreaColorPicker'
import { GripIcon } from './GripIcon'
import { InfoButton } from './InfoButton'
import { PencilIcon } from './PencilIcon'
import { PeriodChoice } from './PeriodChoice'
import { TagPicker } from './TagPicker'
import { WheelOfLifeChart } from './WheelOfLifeChart'
import { t } from '../language'
import { tagColorOf, useTagColors } from '../tagColors'
import { tagChipTone } from '../tagTones'
import { DRAG_INSTRUCTIONS } from '../dragLabels'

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
/** A card rides straight up and down: the areas are one column. */
const straightUpAndDown: Modifier = ({ transform }) => ({ ...transform, x: 0 })
const chip = 'flex max-w-40 min-w-0 items-center gap-0.5 rounded-full py-0.5 pr-0.5 pl-2 text-xs'
/** A bound tag's label while the tag has no colour (TAG-26). */
const chipPlain = 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'

interface AreasPageProps {
  areas: readonly Area[]
  /** Every task; the wheel counts as the progress bars do, leaving the trash out (AREA-6). */
  tasks: readonly Task[]
  /** Every tag there is, to bind. */
  knownTags: readonly string[]
  now: Date
  /** Makes an area. False when there is one of that name already, or as many as there can be. */
  onAdd: (name: string) => boolean
  /** Renames an area. False when another is called that already. */
  onRename: (id: AreaId, name: string) => boolean
  /** An area dropped where another one is, in the order of priority (AREA-14). */
  onMove: (id: AreaId, overId: AreaId) => void
  /** A colour chosen for an area, or null to leave it automatic (AREA-15). */
  onRecolor: (id: AreaId, color: AreaColor | null) => void
  onBind: (id: AreaId, tag: string) => void
  onUnbind: (id: AreaId, tag: string) => void
  onDelete: (id: AreaId) => void
}

/**
 * The Areas of life page (AREA-1): the wheel of life for today, this week or
 * this month (AREA-6 to AREA-8), and under it the areas themselves, made and
 * changed in place (AREA-2 to AREA-4, AREA-9).
 */
export function AreasPage({
  areas,
  tasks,
  knownTags,
  now,
  onAdd,
  onRename,
  onMove,
  onRecolor,
  onBind,
  onUnbind,
  onDelete,
}: AreasPageProps) {
  const [period, setPeriod] = useState<Period>('today')
  const wheel = wheelOfLife(areas, tasks, period, now)
  const outside = describeOutside(wheel.outside, period)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-1.5">
        <h2 className="text-lg leading-6 text-neutral-900 dark:text-neutral-100">{AREAS_HEADING}</h2>
        <InfoButton label={AREAS_HEADING}>
          {AREAS_INTRO.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </InfoButton>
      </div>

      {areas.length === 0 ? (
        <p className="py-4 text-center text-sm text-neutral-400 dark:text-neutral-600">{NO_AREAS}</p>
      ) : (
        <div className="flex flex-col gap-3">
          <PeriodChoice period={period} onChange={setPeriod} name="areas-period" />
          <section aria-label={AREAS_HEADING} className={`${card} flex flex-col gap-3 px-4 py-4`}>
            <WheelOfLifeChart wheel={wheel} period={period} />
            {wheel.inAreas.total === 0 && <p className={`${note} text-center`}>{describeNothingInAreas(period)}</p>}
            {outside !== null && <p className={`${note} text-center`}>{outside}</p>}
          </section>
        </div>
      )}

      <AreaList
        areas={areas}
        knownTags={knownTags}
        onAdd={onAdd}
        onRename={onRename}
        onMove={onMove}
        onRecolor={onRecolor}
        onBind={onBind}
        onUnbind={onUnbind}
        onDelete={onDelete}
      />
    </div>
  )
}

/** Why a name typed for an area is refused, or a new one at all. */
type Refusal = 'empty' | 'invalid' | 'taken' | 'full'

const REFUSALS: Record<Refusal, string> = {
  empty: AREA_NAME_EMPTY,
  invalid: AREA_NAME_TOO_LONG,
  taken: AREA_NAME_TAKEN,
  full: AREA_LIMIT,
}

function checkName(name: string): Refusal | null {
  if (name.trim() === '') return 'empty'
  return isAreaName(name) ? null : 'invalid'
}

type AreaListProps = Omit<AreasPageProps, 'tasks' | 'now'>

/**
 * The areas, edited where they are listed, as the Balance categories are
 * (BAL-7 to BAL-10): a box on top makes one, and each row renames itself in
 * place, takes a colour of its own (AREA-15), binds and unbinds its tags, and
 * deletes itself. The rows are dragged
 * into the order of priority (AREA-14), as the journal's sections are (JRN-11). A refused name is said
 * under its box rather than the button being dimmed, so the reason is there
 * when the click is.
 */
function AreaList({ areas, knownTags, onAdd, onRename, onMove, onRecolor, onBind, onUnbind, onDelete }: AreaListProps) {
  const colors = areaColors(areas)
  const headingId = useId()
  const [typed, setTyped] = useState('')
  const [refused, setRefused] = useState<Refusal | null>(null)
  // The area being renamed, what has been typed over its name, and why it was last refused.
  const [editing, setEditing] = useState<Editing | null>(null)

  // A few pixels with a mouse, a held moment with a finger, as a journal
  // section asks (JRN-11); a press in the rename box is selecting text.
  const sensors = useSensors(
    useSensor(NestedMouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(NestedTouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const nameOf = (id: string | number) => areas.find((area) => area.id === id)?.name ?? ''
  /** Where an area is, as a person counts. */
  const placeOf = (id: string | number) =>
    t({ en: `position ${String(areas.findIndex((area) => area.id === id) + 1)} of ${String(areas.length)}`, uk: `позиція ${String(areas.findIndex((area) => area.id === id) + 1)} з ${String(areas.length)}` })

  const announcements: Announcements = {
    onDragStart: ({ active }) => t({ en: `Picked up “${nameOf(active.id)}”, ${placeOf(active.id)}.`, uk: `Узято «${nameOf(active.id)}», ${placeOf(active.id)}.` }),
    onDragOver: ({ active, over }) =>
      over === null
        ? t({ en: `“${nameOf(active.id)}” is not over the areas.`, uk: `«${nameOf(active.id)}» не над сферами.` })
        : t({ en: `“${nameOf(active.id)}” is over ${placeOf(over.id)}.`, uk: `«${nameOf(active.id)}» над: ${placeOf(over.id)}.` }),
    onDragEnd: ({ active, over }) =>
      over === null ? t({ en: `“${nameOf(active.id)}” dropped.`, uk: `«${nameOf(active.id)}» відпущено.` }) : t({ en: `“${nameOf(active.id)}” dropped at ${placeOf(over.id)}.`, uk: `«${nameOf(active.id)}» відпущено: ${placeOf(over.id)}.` }),
    onDragCancel: ({ active }) => t({ en: `Moving “${nameOf(active.id)}” was cancelled.`, uk: `Переміщення «${nameOf(active.id)}» скасовано.` }),
  }

  function handleAdd() {
    const refusal = checkName(typed) ?? (isAreaLimitReached(areas) ? 'full' : null)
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

    const area = areas.find((candidate) => candidate.id === editing.id)
    if (area === undefined) {
      setEditing(null)
      return
    }

    const refusal = checkName(editing.name)
    // A name that will not do leaves the box open with it still in, to fix or give up on.
    if (refusal !== null) {
      setEditing({ ...editing, refused: refusal })
      return
    }

    if (editing.name.trim() === area.name || onRename(area.id, editing.name)) {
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
      // Giving up leaves the area named as it was, as dropping a title edit does.
      event.preventDefault()
      setEditing(null)
    }
  }

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className={heading}>
        {AREAS_LIST_HEADING}
      </h2>

      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            name="area-name"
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
            placeholder={t({ en: 'Add an area', uk: 'Додати сферу' })}
            aria-label={t({ en: 'Name of the new area', uk: 'Назва нової сфери' })}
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

      {areas.length > 1 && <p className={note}>{AREAS_ORDER_HINT}</p>}

      {areas.length > 0 && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[straightUpAndDown]}
          accessibility={{ announcements, screenReaderInstructions: DRAG_INSTRUCTIONS }}
          onDragEnd={({ active, over }) => {
            if (over !== null && active.id !== over.id) onMove(String(active.id), String(over.id))
          }}
        >
          <SortableContext items={areas.map((area) => area.id)} strategy={verticalListSortingStrategy}>
            <ul className="flex flex-col gap-1.5">
              {areas.map((area, index) => (
                <AreaRow
                  key={area.id}
                  area={area}
                  color={colors[index]}
                  knownTags={knownTags}
                  editing={editing?.id === area.id ? editing : null}
                  onStartRename={() => { setEditing({ id: area.id, name: area.name, refused: null }) }}
                  onType={(name) => { setEditing({ id: area.id, name, refused: null }) }}
                  onRenameKeys={handleRenameKeys}
                  onCommitRename={commitRename}
                  onRecolor={onRecolor}
                  onBind={onBind}
                  onUnbind={onUnbind}
                  onDelete={onDelete}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
    </section>
  )
}

interface Editing {
  readonly id: AreaId
  readonly name: string
  readonly refused: Refusal | null
}

interface AreaRowProps {
  area: Area
  /** The colour it is drawn in, chosen or automatic, as its wedge is (AREA-15). */
  color: AreaColor
  knownTags: readonly string[]
  /** The rename under way, when it is this area's. */
  editing: Editing | null
  onStartRename: () => void
  onType: (name: string) => void
  onRenameKeys: (event: KeyboardEvent<HTMLInputElement>) => void
  onCommitRename: () => void
  onRecolor: (id: AreaId, color: AreaColor | null) => void
  onBind: (id: AreaId, tag: string) => void
  onUnbind: (id: AreaId, tag: string) => void
  onDelete: (id: AreaId) => void
}

/** One area's card: dragged into its place in the order of priority (AREA-14), renamed, bound, deleted. */
function AreaRow({
  area,
  color,
  knownTags,
  editing,
  onStartRename,
  onType,
  onRenameKeys,
  onCommitRename,
  onRecolor,
  onBind,
  onUnbind,
  onDelete,
}: AreaRowProps) {
  const tagColors = useTagColors()
  const { setNodeRef, setActivatorNodeRef, listeners, attributes, isDragging, transform, transition } = useSortable({
    id: area.id,
  })

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`group/card relative ${card} flex flex-col gap-2 py-2 pr-1.5 pl-3${isDragging ? ' z-10 shadow-lg' : ''}`}
    >
      {/* Shown on hover, and where the keyboard reaches it; a phone holds the name instead. */}
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={t({ en: `Move the area “${area.name}”`, uk: `Перемістити сферу «${area.name}»` })}
        title={t({ en: 'Drag to move', uk: 'Перетягніть, щоб перемістити' })}
        className={
          isDragging ? `${grip} opacity-100` : `${grip} opacity-0 group-hover/card:opacity-100 focus-visible:opacity-100`
        }
      >
        <GripIcon className="size-3.5" />
      </button>

      <div
        // A pointer picks the card up anywhere on its name row: a few pixels
        // with a mouse, a held moment with a finger, so a tap is still a tap
        // and a swipe still scrolls. The keys only move it from the grip.
        {...listeners}
        onContextMenu={(event) => { event.preventDefault() }}
        className="flex touch-manipulation items-center gap-2 select-none"
      >
        <AreaColorPicker
          name={area.name}
          chosen={area.color}
          shown={color}
          onChange={(chosen) => { onRecolor(area.id, chosen) }}
        />
        {editing !== null ? (
          <input
            type="text"
            name="area-name"
            value={editing.name}
            onChange={(event) => { onType(event.target.value) }}
            onKeyDown={onRenameKeys}
            onBlur={onCommitRename}
            // Asking to rename is asking to type: the caret goes there, over the old name.
            autoFocus
            aria-label={t({ en: `Name of the area "${area.name}"`, uk: `Назва сфери «${area.name}»` })}
            aria-invalid={editing.refused !== null}
            autoComplete="off"
            enterKeyHint="done"
            className={field}
          />
        ) : (
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
            {area.name}
          </span>
        )}

        {editing === null && (
          <button
            type="button"
            onClick={onStartRename}
            aria-label={t({ en: `Rename the area "${area.name}"`, uk: `Перейменувати сферу «${area.name}»` })}
            title={t({ en: 'Rename area', uk: 'Перейменувати сферу' })}
            className={smallControl}
          >
            <PencilIcon className="size-3.5 shrink-0" />
          </button>
        )}

        <button
          type="button"
          onClick={() => { onDelete(area.id) }}
          aria-label={t({ en: `Delete the area "${area.name}"`, uk: `Видалити сферу «${area.name}»` })}
          title={t({ en: 'Delete area', uk: 'Видалити сферу' })}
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
        {area.tags.length === 0 ? (
          <span className={note}>{NO_AREA_TAGS}</span>
        ) : (
          <ul aria-label={t({ en: `Tags bound to ${area.name}`, uk: `Теги, прив’язані до «${area.name}»` })} className="flex min-w-0 flex-wrap gap-1">
            {area.tags.map((tag) => (
              <li key={tag} className={`${chip} ${tagChipTone(tagColorOf(tagColors, tag), chipPlain)}`}>
                <span className="min-w-0 truncate">#{tag}</span>
                <button
                  type="button"
                  onClick={() => { onUnbind(area.id, tag) }}
                  aria-label={t({ en: `Unbind "${tag}" from ${area.name}`, uk: `Відв’язати «${tag}» від «${area.name}»` })}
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
          tags={area.tags}
          known={knownTags}
          onAdd={(tag) => { onBind(area.id, tag) }}
          onRemove={(tag) => { onUnbind(area.id, tag) }}
          label={t({ en: `Tags bound to ${area.name}`, uk: `Теги, прив’язані до «${area.name}»` })}
          align="left"
        />
      </div>
    </li>
  )
}
