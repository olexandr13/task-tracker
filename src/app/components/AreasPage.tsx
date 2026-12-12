import { useId, useState, type KeyboardEvent } from 'react'
import {
  isAreaLimitReached,
  isAreaName,
  wheelOfLife,
  type Area,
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
  describeNothingInAreas,
  describeOutside,
  NO_AREA_TAGS,
  NO_AREAS,
} from '../areaLabels'
import { chartColor } from '../chartColors'
import { deleteControl } from '../rowControls'
import { InfoButton } from './InfoButton'
import { PencilIcon } from './PencilIcon'
import { PeriodChoice } from './PeriodChoice'
import { TagPicker } from './TagPicker'
import { WheelOfLifeChart } from './WheelOfLifeChart'

const heading = 'text-sm font-medium text-neutral-700 dark:text-neutral-300'
const card = 'rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900'
const note = 'text-xs text-neutral-500 dark:text-neutral-400'
const field =
  'min-w-0 flex-1 rounded-lg border border-neutral-300 bg-transparent px-2.5 py-2 text-base text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none md:px-2 md:py-1 md:text-sm dark:border-neutral-700 dark:text-neutral-100 dark:placeholder:text-neutral-500'
const warning = 'px-1 text-xs text-red-600 dark:text-red-400'
const smallControl =
  'flex size-8 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900 md:size-6 dark:hover:bg-neutral-800 dark:hover:text-neutral-100'
const chip =
  'flex max-w-40 min-w-0 items-center gap-0.5 rounded-full bg-neutral-100 py-0.5 pr-0.5 pl-2 text-xs text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'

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
  onBind: (id: AreaId, tag: string) => void
  onUnbind: (id: AreaId, tag: string) => void
  onDelete: (id: AreaId) => void
}

/**
 * The Areas of life page (AREA-1): the wheel of life for today, this week or
 * this month (AREA-6 to AREA-8), and under it the areas themselves, made and
 * changed in place (AREA-2 to AREA-4, AREA-9).
 */
export function AreasPage({ areas, tasks, knownTags, now, onAdd, onRename, onBind, onUnbind, onDelete }: AreasPageProps) {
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
 * place, binds and unbinds its tags, and deletes itself. A refused name is said
 * under its box rather than the button being dimmed, so the reason is there
 * when the click is.
 */
function AreaList({ areas, knownTags, onAdd, onRename, onBind, onUnbind, onDelete }: AreaListProps) {
  const headingId = useId()
  const [typed, setTyped] = useState('')
  const [refused, setRefused] = useState<Refusal | null>(null)
  // The area being renamed, what has been typed over its name, and why it was last refused.
  const [editing, setEditing] = useState<{ id: AreaId; name: string; refused: Refusal | null } | null>(null)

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
            placeholder="Add an area"
            aria-label="Name of the new area"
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
            Add
          </button>
        </div>
        {refused !== null && (
          <p role="alert" className={warning}>
            {REFUSALS[refused]}
          </p>
        )}
      </div>

      {areas.length > 0 && (
        <ul className="flex flex-col gap-1.5">
          {areas.map((area, index) => (
            <li key={area.id} className={`${card} flex flex-col gap-2 py-2 pr-1.5 pl-3`}>
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-sm ${chartColor(index).fill}`} />
                {editing?.id === area.id ? (
                  <input
                    type="text"
                    name="area-name"
                    value={editing.name}
                    onChange={(event) => { setEditing({ id: area.id, name: event.target.value, refused: null }) }}
                    onKeyDown={handleRenameKeys}
                    onBlur={commitRename}
                    // Asking to rename is asking to type: the caret goes there, over the old name.
                    autoFocus
                    aria-label={`Name of the area "${area.name}"`}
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

                {editing?.id !== area.id && (
                  <button
                    type="button"
                    onClick={() => { setEditing({ id: area.id, name: area.name, refused: null }) }}
                    aria-label={`Rename the area "${area.name}"`}
                    title="Rename area"
                    className={smallControl}
                  >
                    <PencilIcon className="size-3.5 shrink-0" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => { onDelete(area.id) }}
                  aria-label={`Delete the area "${area.name}"`}
                  title="Delete area"
                  className={`flex h-8 shrink-0 items-center rounded-lg px-2 text-base leading-none md:h-6 md:px-1.5 ${deleteControl}`}
                >
                  ×
                </button>
              </div>

              {editing?.id === area.id && editing.refused !== null && (
                <p role="alert" className={warning}>
                  {REFUSALS[editing.refused]}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-1.5">
                {area.tags.length === 0 ? (
                  <span className={note}>{NO_AREA_TAGS}</span>
                ) : (
                  <ul aria-label={`Tags bound to ${area.name}`} className="flex min-w-0 flex-wrap gap-1">
                    {area.tags.map((tag) => (
                      <li key={tag} className={chip}>
                        <span className="min-w-0 truncate">#{tag}</span>
                        <button
                          type="button"
                          onClick={() => { onUnbind(area.id, tag) }}
                          aria-label={`Unbind "${tag}" from ${area.name}`}
                          title="Unbind tag"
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
                  label={`Tags bound to ${area.name}`}
                  align="left"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
