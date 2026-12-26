import { CSS } from '@dnd-kit/utilities'
import { useEffect, useEffectEvent, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import {
  habitLastDays,
  habitRate,
  habitStats,
  habitsToday,
  hasOpenSubtasks,
  isChecklistThrough,
  isComplete,
  isSkippedToday,
  isTimeGoalReached,
  restsOf,
  type HabitDayState,
  type HabitRate,
  type List,
  type LocalDay,
  type LocalTime,
  type Task,
  type TaskId,
} from '../../core'
import { describeDays, describeHabitsToday, describeNextRest, describeRate, describeRests, HABIT_DAY_LABELS } from '../habitLabels'
import { useRestLimit } from '../habitRests'
import { toDraft, toRepeat, type RepeatDraft } from '../repeatDraft'
import { dragGrip } from '../rowControls'
import { HABIT_DAY_TONES } from '../habitTones'
import { textOffsetAtPoint } from '../textOffsetAtPoint'
import { useRefusal } from '../useRefusal'
import { useSortableTask } from '../useSortableTask'
import { ChevronIcon } from './ChevronIcon'
import { CompletionBox } from './CompletionBox'
import { CompletionRefusal } from './CompletionRefusal'
import { FlameIcon } from './FlameIcon'
import { GripIcon } from './GripIcon'
import { HabitGrid } from './HabitGrid'
import { MoreVerticalIcon } from './MoreVerticalIcon'
import { SortableTasks } from './SortableTasks'
import { TaskSheet } from './TaskSheet'
import type { TaskActions } from '../taskActions'
import type { TaskTimer } from '../useTaskTimer'
import type { Reveal, RevealPart } from '../view'
import { t } from '../language'

interface HabitListProps {
  /** Already chosen and ordered by `habitTasks`. */
  habits: Task[]
  /** The moment the record is read for: which day is today, and whether it is done. */
  now: Date
  /** Whether each card starts open; changing it resets the cards to that default. */
  showDetails: boolean
  /** Every tag there is, to offer when editing a habit. */
  knownTags: readonly string[]
  /** Every list there is, to offer when filing a habit. */
  lists: readonly List[]
  /** What an empty page says, when it is not for want of habits: a filter hiding them all (BAL-23). */
  emptyMessage?: string
  /** What a card can do to its habit. */
  actions: TaskActions
  /** Marks a day up to today done, or not done: what clicking a day in the grid asks for. */
  onSetDay: (id: TaskId, day: LocalDay, done: boolean) => void
  timer?: Pick<TaskTimer, 'clock' | 'start' | 'stop' | 'isRunningFor' | 'state'>
  /** The habit being gone to (TIME-20): its card is brought into view and its sheet opened. */
  reveal?: Reveal | null
  /** Its card has been brought into view and its sheet opened. */
  onRevealed?: () => void
}

const LEGEND: readonly HabitDayState[] = ['done', 'missed', 'skipped', 'untracked']

/** How many days a folded card's run shows beside its streak. */
const GLANCE_DAYS = 7

/**
 * The width the streak keeps on a folded card, whatever it says. "1 day" and
 * "12 days" are not the same width, so without it every card's week of squares
 * would start somewhere else and the rows would not line up down the page. Wide
 * enough for a year of days; a longer streak than that pushes its own week
 * along rather than being cut off.
 */
const GLANCE_STREAK_WIDTH = 'min-w-[5.25rem]'

/** How far back each rate looks, in days, today included, and what it is called. */
const RATE_WINDOWS: readonly (readonly [days: number, label: string])[] = [
  [7, t({ en: 'Last 7 days', uk: 'Останні 7 днів' })],
  [30, t({ en: 'Last 30 days', uk: 'Останні 30 днів' })],
  [365, t({ en: 'Last year', uk: 'Останній рік' })],
]

/** The title and the box that replaces it, at the head of the habit's sheet: the size is the caller's. */
const titleBox = 'min-w-0 text-left'

/**
 * One drag group for the whole page (HAB-27). The task views keep done, overdue
 * and high priority rows apart because that is how they draw them; here every habit is
 * one flat list, ticked off or not (HAB-2), so every card is a place any other
 * can land in.
 */
const HABIT_DRAG_GROUP = 'habits'

/** Level with the card's first line, where the box and the title are. */
const grip = `${dragGrip} top-3`

/**
 * The ⋮ on the card's line: a thumb's size on a phone (UI-47), without growing
 * the card, the margin giving back what it takes.
 */
const lineControl =
  'relative z-20 -m-2 grid size-10 shrink-0 place-items-center rounded-lg text-neutral-400 outline-offset-2 transition-colors focus-visible:outline-2 focus-visible:outline-blue-500 active:bg-neutral-100 md:m-0 md:size-6 md:rounded-md dark:text-neutral-500 dark:active:bg-neutral-800'

/**
 * Every habit's record, one card each: whether today is done, how the streak
 * stands, and the days behind it. The habits are the tasks themselves, so
 * ticking one off here is ticking it off in the list, and the other way round.
 * A card's ⋮ opens the same sheet a task row uses on a phone, so a habit can
 * be edited without leaving the page.
 */
export function HabitList({
  habits,
  now,
  showDetails,
  knownTags,
  lists,
  emptyMessage = t({ en: 'No habits yet. Give a task a daily repeat and it is tracked here.', uk: 'Звичок ще немає. Задайте завданню щоденний повтор, і воно відстежуватиметься тут.' }),
  actions,
  onSetDay,
  timer,
  reveal = null,
  onRevealed,
}: HabitListProps) {
  // Per-card folds override the page default; clearing them when the default
  // changes is what "every card resets" means (HAB-23). A line under the cards
  // says what they are. The legend sits under that, and only while at least
  // one grid is open — it names shades that otherwise are not on the page.
  const [openOverrides, setOpenOverrides] = useState<ReadonlyMap<TaskId, boolean>>(() => new Map())
  const [appliedDefault, setAppliedDefault] = useState(showDetails)
  if (appliedDefault !== showDetails) {
    setAppliedDefault(showDetails)
    setOpenOverrides(new Map())
  }

  function isOpen(id: TaskId): boolean {
    return openOverrides.get(id) ?? showDetails
  }

  function toggleOpen(id: TaskId) {
    setOpenOverrides((prev) => {
      const next = new Map(prev)
      next.set(id, !(prev.get(id) ?? showDetails))
      return next
    })
  }

  if (habits.length === 0) {
    return (
      <p className="py-10 text-center text-neutral-400 dark:text-neutral-600">
        {emptyMessage}
      </p>
    )
  }

  const anyOpen = habits.some((habit) => isOpen(habit.id))
  const today = habitsToday(habits, now)
  const allDone = today.due > 0 && today.done === today.due

  return (
    <div className="flex flex-col gap-3">
      {/* How today stands across every habit (HAB-41); nothing to count while today asks nothing. */}
      {today.due > 0 && (
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          <span className="sr-only">{describeHabitsToday(today)}</span>
          <span aria-hidden="true">
            <span
              className={`font-semibold tabular-nums ${
                allDone ? 'text-green-700 dark:text-green-400' : 'text-neutral-900 dark:text-neutral-100'
              }`}
            >
              {String(today.done)}/{String(today.due)}
            </span>{' '}
            done today
          </span>
        </p>
      )}

      <SortableTasks tasks={habits}>
        <ul className="flex flex-col gap-3">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              now={now}
              knownTags={knownTags}
              lists={lists}
              actions={actions}
              onSetDay={onSetDay}
              timer={timer}
              revealed={reveal?.taskId === habit.id ? reveal.part : null}
              onRevealed={onRevealed}
              isOpen={isOpen(habit.id)}
              onToggleOpen={() => { toggleOpen(habit.id) }}
            />
          ))}
        </ul>
      </SortableTasks>

      <p className="text-xs text-neutral-500 dark:text-neutral-400">
        {t({ en: 'Tasks that repeat every day.', uk: 'Завдання, що повторюються щодня.' })}
      </p>

      {anyOpen && (
        <ul aria-label={t({ en: 'Legend', uk: 'Легенда' })} className="flex items-center gap-3 self-end">
          {LEGEND.map((state) => (
            <li key={state} className="flex items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
              <span className={`size-3 rounded-[3px] ring-1 ring-neutral-900/5 ring-inset dark:ring-white/5 ${HABIT_DAY_TONES[state]}`} />
              {HABIT_DAY_LABELS[state]}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/**
 * One habit. A list of year-long grids is a long way to scroll for a box to
 * tick, so a card starts folded to the box, the title and, under it, the streak
 * and the last week, and a tap on its line unfolds the numbers and the days.
 * Each card folds on its own, so opening one never moves the one being reached
 * for.
 *
 * The title has the width of the card to itself, wrapping rather than being cut
 * off: what a habit is matters more than anything said about it. The toggle's
 * hit area is stretched over the card's line so ticking the box or opening the
 * edit sheet does not unfold the card.
 *
 * The ⋮ opens the task's sheet so the habit can be renamed, scheduled, timed
 * and the rest without leaving. The time is logged there, not on the card, and
 * so is today skipped as a rest rather than a miss (HAB-31).
 *
 * A card can be picked up and dropped among the others to put the habits in a
 * new order (HAB-27), the same way a row is (TASK-37): anywhere on it with a
 * pointer, from the grip in the gutter with the keyboard. Its habit is a task,
 * so the order it lands in is the task list's.
 */
function HabitCard({
  habit,
  now,
  isOpen,
  onToggleOpen,
  knownTags,
  lists,
  actions,
  onSetDay,
  timer,
  revealed,
  onRevealed,
}: {
  habit: Task
  isOpen: boolean
  onToggleOpen: () => void
  revealed: RevealPart | null
} & Omit<HabitListProps, 'habits' | 'showDetails' | 'reveal' | 'emptyMessage'>) {
  const done = isComplete(habit, now)
  const timeReady = !done && isTimeGoalReached(habit, now)
  // A habit's checklist comes back open with every occurrence (CHK-16), so its
  // box asks for the parts each day before it will tick the day off (CHK-11).
  // Once today's parts are all ticked, the box offers the same green invitation
  // a reached time goal does (CHK-32), just for a different reason.
  const subtasksReady = !done && isChecklistThrough(habit, now)
  const ready = timeReady ? 'time' : subtasksReady ? 'subtasks' : undefined
  const { refused, refuse } = useRefusal()
  const blocked = !done && hasOpenSubtasks(habit, now)
  // While rests are limited, the card says how many it has (HAB-39).
  const rests = useRestLimit()
  const standing = rests === null ? null : restsOf(habit, rests, now)
  const { currentStreak, bestStreak } = habitStats(habit, now)
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(() => toDraft(habit.repeat, now))
  const [editedTitle, setEditedTitle] = useState<string | null>(null)
  const caret = useRef<number | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const card = useRef<HTMLLIElement>(null)
  // Whether a finger is on the card, which the phone's own long press does not say.
  const fingerDown = useRef(false)
  const recordId = useId()
  const isTitleEditing = editedTitle !== null
  const { setNodeRef, setActivatorNodeRef, listeners, attributes, isDragging, transform, transition } =
    useSortableTask(habit, now, HABIT_DRAG_GROUP)

  useEffect(() => {
    const element = input.current
    if (element === null) return

    element.focus()
    const at = Math.min(caret.current ?? element.value.length, element.value.length)
    element.setSelectionRange(at, at)
  }, [isTitleEditing])

  // Gone to from elsewhere (TIME-20): the sheet opens with the render that asks,
  // and the card is scrolled to once it is drawn.
  const [wasRevealed, setWasRevealed] = useState<RevealPart | null>(null)
  if (revealed !== wasRevealed) {
    setWasRevealed(revealed)
    if (revealed !== null) setIsEditing(true)
  }

  const bringUp = useEffectEvent(() => {
    card.current?.scrollIntoView({ block: 'center' })
    onRevealed?.()
  })

  useEffect(() => {
    if (revealed !== null) bringUp()
  }, [revealed])

  function closeEdit() {
    if (editedTitle !== null) {
      const trimmed = editedTitle.trim()
      if (trimmed.length > 0) actions.rename(habit.id, trimmed)
      setEditedTitle(null)
    }
    setIsEditing(false)
  }

  /** A day picked for the habit starts its rule there (DUE-12); the rule itself stays. */
  function changeDay(day: LocalDay | null) {
    actions.changeDay(habit.id, day)
  }

  /** An hour picked for the habit is the hour every occurrence is due at (DUE-19). */
  function changeTime(time: LocalTime | null) {
    actions.changeTime(habit.id, time)
  }

  function handleRepeatChange(next: RepeatDraft) {
    setDraft(next)
    actions.changeRepeat(habit.id, toRepeat(next))
  }

  function startEdit(event: MouseEvent<HTMLButtonElement>) {
    caret.current =
      event.detail === 0 ? null : textOffsetAtPoint(event.currentTarget, event.clientX, event.clientY)
    setEditedTitle(habit.title)
  }

  function commitEdit() {
    const trimmed = editedTitle?.trim() ?? ''
    if (trimmed.length > 0) actions.rename(habit.id, trimmed)
    setEditedTitle(null)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      commitEdit()
      return
    }

    if (event.key === 'Escape') {
      // The box only ever lives in the sheet, where dropping the edit on its own
      // reads as nothing having happened — the box looks much like the title it
      // replaced — so the sheet goes with it (HAB-26). Keeping the key here stops
      // the sheet's own Escape from saving what was just dropped, and unmounting
      // the box means the blur that follows cannot save it either.
      event.stopPropagation()
      setEditedTitle(null)
      setIsEditing(false)
    }
  }

  const titleClass = done
    ? `${titleBox} cursor-text pr-[13px] break-words text-neutral-400 line-through dark:text-neutral-600`
    : `${titleBox} cursor-text pr-[13px] break-words text-neutral-900 dark:text-neutral-100`
  const titleEditor =
    editedTitle === null ? (
      <button type="button" onClick={startEdit} aria-label={t({ en: `Edit "${habit.title}"`, uk: `Редагувати «${habit.title}»` })} className={`${titleClass} text-lg`}>
        {habit.title}
      </button>
    ) : (
      <input
        ref={input}
        type="text"
        name="habit-title"
        value={editedTitle}
        onChange={(event) => { setEditedTitle(event.target.value) }}
        onKeyDown={handleKeyDown}
        onBlur={commitEdit}
        aria-label={t({ en: `Title of "${habit.title}"`, uk: `Назва «${habit.title}»` })}
        autoComplete="off"
        enterKeyHint="done"
        className={`${titleBox} flex-1 bg-transparent text-lg text-neutral-900 focus:outline-none dark:text-neutral-100`}
      />
    )

  // Dashed and faded while it is being carried, as a row is, so what is left
  // behind reads as the place it would land rather than the card itself.
  const surface = isDragging
    ? 'border-dashed border-neutral-300 opacity-50 dark:border-neutral-700'
    : habit.inactive
      ? // Set aside: kept on the page, half there, asking nothing of today (TASK-78).
        'border-neutral-200 opacity-50 dark:border-neutral-800'
      : 'border-neutral-200 dark:border-neutral-800'

  return (
    <li
      ref={(element) => {
        card.current = element
        setNodeRef(element)
      }}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      // A pointer picks the card up anywhere on it; the keyboard only from the
      // grip, which is where these listeners check a key press came from — so
      // the grid's own arrow keys and Space (HAB-19) are left alone.
      {...listeners}
      onTouchStart={(event) => {
        listeners?.onTouchStart?.(event)
        fingerDown.current = true
      }}
      onTouchEnd={() => { fingerDown.current = false }}
      onTouchCancel={() => { fingerDown.current = false }}
      onContextMenu={(event) => {
        event.preventDefault()
        // The phone's own long press: a finger held on the card is picking it up
        // (HAB-29), and the ⋮ is there for the sheet.
        if (fingerDown.current) return
        setIsEditing(true)
      }}
      className={[
        `group relative flex touch-manipulation flex-col rounded-xl border bg-white dark:bg-neutral-900 ${surface}`,
        // The card shakes whole, as a row does: it is the habit that is not done.
        refused && 'refusal-shake',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* In the page's gutter, so it takes nothing from the card. Shown on hover, and where the keyboard reaches it. */}
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        aria-label={t({ en: `Move "${habit.title}"`, uk: `Перемістити «${habit.title}»` })}
        title={t({ en: 'Drag to move', uk: 'Перетягніть, щоб перемістити' })}
        className={
          isDragging ? `${grip} opacity-100` : `${grip} opacity-0 group-hover:opacity-100 focus-visible:opacity-100`
        }
      >
        <GripIcon className="size-3.5" />
      </button>

      <div className="relative flex items-start gap-2.5 px-4 py-3">
        {/* Above the toggle's hit area, so ticking off never unfolds the card. Level with the title's first line. */}
        <CompletionBox
          title={habit.title}
          done={done}
          ready={ready}
          skipped={!done && isSkippedToday(habit, now)}
          today
          blocked={blocked}
          onBlocked={refuse}
          onComplete={() => { actions.complete(habit.id) }}
          onUncomplete={() => { actions.uncomplete(habit.id) }}
          className="relative z-10 mt-0.5 md:mt-0"
        />

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="text-base font-medium break-words md:text-sm">{habit.title}</h2>
          {/* In the title's own column, under the words, where the card's glance sits. */}
          {refused && <CompletionRefusal />}
          {!isOpen && <Glance habit={habit} streak={currentStreak} left={standing?.left ?? null} now={now} />}
        </div>

        {/*
          Level with the title, not centred in the header: unfolding hides the streak
          line, and centering would jump the icons with it. Not positioned itself, so
          the chevron's hit area stretches over the whole line rather than this group.
        */}
        <div className="flex shrink-0 self-start items-center gap-2.5 md:-my-0.5">
          <button
            type="button"
            onClick={() => { setIsEditing(true) }}
            aria-haspopup="dialog"
            aria-expanded={isEditing}
            aria-hidden={isEditing ? true : undefined}
            tabIndex={isEditing ? -1 : undefined}
            aria-label={t({ en: `Edit "${habit.title}"`, uk: `Редагувати «${habit.title}»` })}
            title={t({ en: 'Edit', uk: 'Редагувати' })}
            className={lineControl}
          >
            <MoreVerticalIcon className="size-4" />
          </button>

          <button
            type="button"
            onClick={onToggleOpen}
            aria-expanded={isOpen}
            aria-controls={recordId}
            aria-label={t({ en: `Record of "${habit.title}"`, uk: `Історія «${habit.title}»` })}
            className="grid size-6 shrink-0 place-items-center rounded-md text-neutral-400 outline-offset-2 after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-neutral-500"
          >
            <ChevronIcon className={`size-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      <div
        id={recordId}
        className={`${isOpen ? 'flex' : 'hidden'} @container flex-col gap-4 px-4 pt-0.5 pb-3.5`}
      >
        <dl
          className={`grid grid-cols-2 gap-x-4 gap-y-3 @xs:grid-cols-3 ${standing === null ? '@lg:grid-cols-5' : '@lg:grid-cols-6'}`}
        >
          <Stat label={t({ en: 'Current streak', uk: 'Поточна серія' })}>
            <span className="flex items-center gap-1">
              <Flame streak={currentStreak} />
              {describeDays(currentStreak)}
            </span>
          </Stat>
          <Stat label={t({ en: 'Best streak', uk: 'Найкраща серія' })}>{describeDays(bestStreak)}</Stat>
          {standing !== null && (
            <Stat label={t({ en: 'Rests', uk: 'Перепочинки' })}>
              {String(standing.left)}
              <span className="ml-1.5 text-xs font-normal text-neutral-500 dark:text-neutral-400">
                {describeNextRest(standing)}
              </span>
            </Stat>
          )}
          {RATE_WINDOWS.map(([days, label]) => (
            <Stat key={days} label={label}>
              <Rate rate={habitRate(habit, days, now)} />
            </Stat>
          ))}
        </dl>

        <HabitGrid task={habit} now={now} onSetDay={(day, dayDone) => { onSetDay(habit.id, day, dayDone) }} />
      </div>

      {isEditing && (
        <TaskSheet
          task={habit}
          now={now}
          knownTags={knownTags}
          lists={lists}
          draft={draft}
          title={titleEditor}
          onClose={closeEdit}
          actions={{
            ...actions,
            remove: (id) => {
              setIsEditing(false)
              actions.remove(id)
            },
          }}
          onChangeDay={changeDay}
          onChangeTime={changeTime}
          onChangeRepeat={handleRepeatChange}
          timer={timer}
          openTime={revealed === 'time'}
        />
      )}
    </li>
  )
}

/**
 * What a folded card says under its title (HAB-21): the streak, and how the
 * last week went, a square a day with today on the right, in the grid's shades
 * — and while rests are limited, how many the habit has (HAB-39), after the
 * week where there is room for it and under the streak where there is not.
 */
function Glance({
  habit,
  streak,
  left,
  now,
}: {
  habit: Task
  streak: number
  /** The rests it has to spend, or null while rests are not limited. */
  left: number | null
  now: Date
}) {
  const days = habitLastDays(habit, GLANCE_DAYS, now)
  const kept = days.filter((day) => day.state === 'done').length

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span
        className={`flex items-center gap-1 text-sm font-medium whitespace-nowrap tabular-nums text-neutral-700 dark:text-neutral-300 ${GLANCE_STREAK_WIDTH}`}
      >
        <Flame streak={streak} />
        <span className="sr-only">{t({ en: 'Current streak: ', uk: 'Поточна серія: ' })}</span>
        {describeDays(streak)}
      </span>
      <span
        role="img"
        aria-label={t({ en: `Last ${String(GLANCE_DAYS)} days: done on ${describeDays(kept)}`, uk: `Останні ${String(GLANCE_DAYS)} днів: виконано ${describeDays(kept)}` })}
        className="flex items-center gap-[3px]"
      >
        {days.map(({ day, state }) => (
          <span
            key={day}
            className={`size-2.5 rounded-[3px] ${HABIT_DAY_TONES[state]}`}
          />
        ))}
      </span>
      {left !== null && (
        <span className="text-xs whitespace-nowrap text-neutral-500 dark:text-neutral-400">{describeRests(left)}</span>
      )}
    </div>
  )
}

/** Lit while there is a streak (HAB-5). */
function Flame({ streak }: { streak: number }) {
  return (
    <FlameIcon
      className={streak > 0 ? 'size-4 shrink-0 text-orange-500' : 'size-4 shrink-0 text-neutral-300 dark:text-neutral-600'}
    />
  )
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col-reverse gap-0.5">
      <dt className="text-xs text-neutral-500 dark:text-neutral-400">{label}</dt>
      <dd className="text-base font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">{children}</dd>
    </div>
  )
}

/** "84%", with the days behind it beside it in a quieter voice: "25/30". */
function Rate({ rate }: { rate: HabitRate }) {
  return (
    <>
      {describeRate(rate)}
      {rate.days > 0 && (
        <span className="ml-1.5 text-xs font-normal text-neutral-500 dark:text-neutral-400">
          {String(rate.done)}/{String(rate.days)}
        </span>
      )}
    </>
  )
}
