import { CSS } from '@dnd-kit/utilities'
import { useEffect, useEffectEvent, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent, type TouchEvent } from 'react'
import {
  canSkipOccurrence,
  countSubtasks,
  currentEntries,
  DEFAULT_PRIORITY,
  defaultReward,
  distinctTags,
  dueDay,
  elapsedSeconds,
  goalOf,
  hasDescription,
  hasOpenSubtasks,
  hasSubtasks,
  isChecklistThrough,
  hasTags,
  isComplete,
  isHabit,
  isHabitRepeat,
  sameRepeat,
  isOverdue,
  isSkippedToday,
  isTimeGoalReached,
  PRIORITIES,
  listOf,
  pickableDays,
  restsOf,
  restsToSpend,
  sessionSeconds,
  skipOccurrence,
  skipCost as costOfSkip,
  sortGoals,
  listDepth,
  sortLists,
  wholeMinutes,
  type List,
  type LocalDay,
  type LocalTime,
  type Task,
  type TodayBlock,
  type TimeEntryChange,
  type TimeEntryId,
} from '../../core'
import { dateChoices, noDayNote, restsToday } from '../dateChoices'
import { describeDueDate, describePutOff, describeTimeOfDay } from '../dueLabels'
import { describeTimeProgress, describeTimerRunning } from '../durationLabels'
import { useFeatureOn } from '../features'
import { useKnownGoals } from '../goals'
import { describeNoRest } from '../habitLabels'
import { useRestLimit } from '../habitRests'
import { toDraft, toRepeat, type RepeatDraft } from '../repeatDraft'
import { describeRepeatBriefly } from '../repeatLabels'
import { describeReward, describeRewardHint } from '../rewardLabels'
import {
  controlMarker,
  controlMarkerHigh,
  controlMarkerLow,
  controlMarkerOverdue,
  controlMarkerRunning,
  controlOff,
  controlOn,
  deleteControl,
  detailReached,
  dragGrip,
  rowControlIcon,
} from '../rowControls'
import { isInTextEntry } from '../textEntry'
import { textOffsetAtPoint } from '../textOffsetAtPoint'
import { useRefusal } from '../useRefusal'
import { isHeldInPlace } from '../useLongPress'
import { usePhoneLayout } from '../usePhoneLayout'
import { useRowSwipe } from '../useRowSwipe'
import { dragGroupOf, useSortableTask } from '../useSortableTask'
import type { TaskActions } from '../taskActions'
import type { TaskTimer } from '../useTaskTimer'
import { VIEW_LABELS, type RevealPart } from '../view'
import { BottomSheet } from './BottomSheet'
import { CalendarIcon } from './CalendarIcon'
import { ChecklistIcon } from './ChecklistIcon'
import { ClockIcon } from './ClockIcon'
import { CompletionBox } from './CompletionBox'
import { CompletionRefusal } from './CompletionRefusal'
import { ContextMenu, type ContextMenuEntry } from './ContextMenu'
import { DueChoices } from './DueChoices'
import { DueTimeChoices } from './DueTimeChoices'
import { DuplicateIcon } from './DuplicateIcon'
import { FlagIcon } from './FlagIcon'
import { FloatingPanel } from './FloatingPanel'
import { FolderIcon } from './FolderIcon'
import { GripIcon } from './GripIcon'
import { InboxIcon } from './InboxIcon'
import { GoalPicker } from './GoalPicker'
import { ListPicker } from './ListPicker'
import { NoteIcon } from './NoteIcon'
import { RepeatIcon } from './RepeatIcon'
import { RestRefusal } from './RestRefusal'
import { RewardPicker } from './RewardPicker'
import { SchedulePicker } from './SchedulePicker'
import { StarIcon } from './StarIcon'
import { SubtaskList } from './SubtaskList'
import { TagIcon } from './TagIcon'
import { TagPanel } from './TagPanel'
import { TagPicker } from './TagPicker'
import { TaskDescription } from './TaskDescription'
import { TaskSheet } from './TaskSheet'
import { TimePicker } from './TimePicker'
import { PriorityPicker } from './PriorityPicker'
import { InactiveToggle } from './InactiveToggle'
import { PauseIcon } from './PauseIcon'
import { t } from '../language'
import { tagColorOf, useTagColors } from '../tagColors'
import { tagChipTone } from '../tagTones'
import { describeChecklistDone, describePriority, forTask, PRIORITY_WORDS, TASK_WORDS } from '../taskLabels'

interface TaskItemProps {
  task: Task
  now: Date
  /** Every tag there is, to offer in the task's menu when tagging it. */
  knownTags: readonly string[]
  /** Every list there is, to offer in the task's menu when filing it. */
  lists: readonly List[]
  /** Whether the row spells out what its controls hold at rest too, not only once woken. */
  showDetails?: boolean
  /** Soften the row while Procrastination mode has another task in focus (JUST-5). */
  dimmed?: boolean
  /** Give the focused row extra space from its neighbours (JUST-5). */
  emphasized?: boolean
  /** The block of Today the row is drawn in, which it is dragged inside of (LIST-28). */
  block?: TodayBlock | null
  /**
   * Whether the row is with the done work, where nothing is dragged. A list may
   * keep a done repeating task in its place instead, ticked and still moved
   * (TASK-80). Left out, a done task is.
   */
  sunk?: boolean
  /**
   * Folded away with its block (LIST-29). The row is still there, only not shown:
   * given a low priority from its own sheet, a task lands in the folded block,
   * and the sheet open on it has to stay.
   */
  hidden?: boolean
  /** What the row can do to its task. */
  actions: TaskActions
  /** The screen's timer, when one is offered for logging time by running a clock. */
  timer?: Pick<TaskTimer, 'clock' | 'start' | 'stop' | 'isRunningFor' | 'state'>
  /**
   * Gone to from elsewhere (TIME-20): brought into view and opened, as a click on
   * it would — and on a phone, with `time`, its sheet opens on the time panel.
   */
  revealed?: RevealPart | null
  /** Said once the row has been brought into view and opened. */
  onRevealed?: () => void
}

/**
 * The title and the box that replaces it start in the same place, so nothing
 * shifts. Their size is the caller's: small on a wide screen's row, a step up on
 * a phone's (UI-47), and larger again at the head of a phone's sheet (UI-48).
 */
const titleBox = 'min-w-0 text-left'

/**
 * Where the title starts, and so where everything the row holds lines up: the
 * row's own padding, the completion box, and the gap between them. A phone's
 * row has more of both around the box, so the indent is a little deeper.
 */
const indent = 'pl-11 md:pl-10'

/**
 * Each control sits in a slot of one icon button's width, so an icon is in the
 * same place on every row whatever its neighbours hold. The slot is the button
 * and nothing more: the controls belong together, so only the line's gap is
 * between them. It keeps its width while it is empty, which a resting row's
 * unset controls leave it (UI-18), so the icons that are there still line up.
 */
const slot = 'flex w-6 shrink-0 items-center'

/**
 * The columns of a task's line: the completion box, the title, the schedule (the
 * date or the repeat rule), checklist, time, reward and priority slots, the
 * description and delete.
 * The slots are fixed, so what is spelled out under them can run wider without
 * widening them. A phone has no room for the time and reward *controls* beside the
 * title; its time and reward are set from the sheet a tap opens instead, and the
 * rest row shows tinted marks for what is set (UI-50). The list
 * and the tags have no slot anywhere: a task is filed and tagged from its menu,
 * or on a phone from that sheet as well — and tags have no resting mark there
 * either (TAG-16). The priority comes after the reward, where the description beside
 * it spells nothing out and so leaves its word room (TASK-62).
 */
const lineColumns =
  'grid-cols-[auto_minmax(0,1fr)_repeat(2,--spacing(6))_auto_auto] md:grid-cols-[auto_minmax(0,1fr)_repeat(5,--spacing(6))_auto_auto]'

/**
 * A tag the task carries, on the line of details under its title: a label on the
 * task rather than part of what it says, the size of the details beside it.
 */
const chip = 'max-w-28 min-w-0 truncate rounded-full px-1.5'
/** A label's own grey: a tag's with no colour (TAG-26). */
const chipPlain = 'bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400'

/**
 * A task put off again and again (DUE-29), beside its title. A warning, though not
 * the red of a day gone by, which is the date's to say. A wide screen's title
 * already leaves room after it; a phone's does not, so the mark makes its own.
 */
const putOffChip =
  'ml-1.5 shrink-0 rounded-full bg-orange-500/10 px-1.5 text-xs leading-5 whitespace-nowrap text-orange-700 md:ml-0 md:text-[10px] md:leading-4 dark:bg-orange-400/10 dark:text-orange-300'

/** What a control holds, on the second line under it. */
const detail = 'row-start-2 pb-1 text-[10px] leading-3 whitespace-nowrap text-neutral-400 tabular-nums dark:text-neutral-500'

/** The same on a phone's own line under the title, a size up to sit under a larger title. */
const phoneDetail = 'text-xs leading-4 whitespace-nowrap text-neutral-500 tabular-nums dark:text-neutral-400'

/** Shares the shape of the pickers beside them: small controls, not a row. */
const rowButton = `${rowControlIcon} shrink-0`
/** Level with the row's single line. */
const grip = `${dragGrip} top-1`

export function TaskItem({
  task,
  now,
  knownTags,
  lists,
  showDetails = false,
  dimmed = false,
  emphasized = false,
  block = null,
  sunk,
  hidden = false,
  actions,
  timer,
  revealed = null,
  onRevealed,
}: TaskItemProps) {
  const phone = usePhoneLayout()
  // A list, a tag or a reward has no control, no mark and no menu entry while its
  // feature is switched off on Settings; what the task carries is kept (FEAT-3).
  const listsOn = useFeatureOn('lists')
  const goalsOn = useFeatureOn('goals')
  const tagsOn = useFeatureOn('tags')
  const tagColors = useTagColors()
  const rewardsOn = useFeatureOn('rewards')
  // Every goal there is, to link the task to (GOAL-13).
  const goals = useKnownGoals()
  const done = isComplete(task, now)
  const pressing = !done && task.priority === 'high'
  // Normal is what every task starts as, so it is nothing to show (TASK-62).
  const prioritized = task.priority !== DEFAULT_PRIORITY
  const checklist = countSubtasks(task, now)
  // The time that counts for the occurrence in play; once it meets the goal the
  // box invites a tick, and ticking it is still the owner's to do.
  const sessions = currentEntries(task.timeLog, task.repeat, now)
  const spentSeconds = sessionSeconds(sessions)
  const spent = wholeMinutes(spentSeconds)
  const timerRunning = timer?.isRunningFor(task.id) ?? false
  const timerStartedAt =
    timerRunning && timer !== undefined && timer.state.status === 'running'
      ? timer.state.startedAt
      : null
  const liveSeconds =
    timerRunning && timerStartedAt !== null && timer !== undefined
      ? elapsedSeconds(timerStartedAt, timer.clock)
      : 0
  const ready = !done && isTimeGoalReached(task, now)
  // The picker edits a draft; every change is saved straight away, so there is
  // no separate confirm step and nothing to lose by closing the panel.
  const [draft, setDraft] = useState(() => toDraft(task.repeat, now))
  // A rule the app refuses — a warm-up holding a habit back (WARM-4) — would
  // otherwise leave the picker claiming a habit the task is not, so a draft
  // that describes a habit while the task's own rule does not is put back to
  // the task's. Adjusted while rendering, which React redoes at once.
  if (isHabitRepeat(toRepeat(draft)) && !isHabitRepeat(task.repeat)) {
    setDraft(toDraft(task.repeat, now))
  }
  // The task's rule can also change from outside the picker — an undo putting
  // a repeat back (DUE-17), or another device — and the draft follows it when it
  // does, or the button would go on reading the rule the draft last held. A rule
  // the draft itself set already agrees with the task, so nothing moves and the
  // weekday and month-day choices it is keeping are safe (RPT-21). The draft
  // still leads the task the rest of the time, as it does the moment a day is
  // picked for a repeating task (DUE-12).
  const [ruleShown, setRuleShown] = useState(task.repeat)
  if (!sameRepeat(ruleShown, task.repeat)) {
    setRuleShown(task.repeat)
    if (!sameRepeat(toRepeat(draft), task.repeat)) setDraft(toDraft(task.repeat, now))
  }
  // Null unless the title is being edited. The text lives here rather than in the
  // task while it is being typed, so an abandoned edit leaves nothing behind.
  const [editedTitle, setEditedTitle] = useState<string | null>(null)
  // A woken row is the one being worked on: it spells its repeat rule out, opens
  // what it holds, and brings out the controls holding nothing yet (UI-18).
  const [isActive, setIsActive] = useState(false)
  // What the woken row is showing. Both come up with it — clicking a task is
  // asking to see the whole of it, not to be handed two more buttons to press —
  // and either can be put away again without leaving the row.
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false)
  const [isChecklistOpen, setIsChecklistOpen] = useState(false)
  // A phone's sheet opened from the running timer's chip opens on the time panel
  // (TIME-20), until the sheet is put away.
  const [sheetOnTime, setSheetOnTime] = useState(false)
  // Where the caret goes when the title opens as a box: where it was clicked, or
  // the end when there is no such place.
  const caret = useRef<number | null>(null)
  // Where the task's menu was opened, while it is open.
  const [menuAt, setMenuAt] = useState<{ x: number; y: number; fromKeyboard: boolean } | null>(null)
  // What last pressed on the row, a mouse or a finger, which a click does not say
  // everywhere; where a finger went down, while it is down; and whether it has
  // left that spot since, to tell holding it from dragging it.
  const pointer = useRef('mouse')
  const touchedAt = useRef<{ x: number; y: number } | null>(null)
  const touchStrayed = useRef(false)
  // Where the tag panel opens from the menu: where the menu was, while it is open.
  const [tagsAt, setTagsAt] = useState<{ x: number; y: number } | null>(null)
  // Where the date panel opens from the menu, the same way.
  const [dateAt, setDateAt] = useState<{ x: number; y: number } | null>(null)
  // A phone's swipe right asks for another day: its own sheet of day choices (UI-60).
  const [postponing, setPostponing] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const row = useRef<HTMLLIElement>(null)
  const line = useRef<HTMLDivElement>(null)
  const { setNodeRef, setActivatorNodeRef, listeners, attributes, isDragging, transform, transition } =
    useSortableTask(task, now, dragGroupOf(task, now, block, sunk ?? done))
  // The tick this row turned down, its checklist still having a part to do
  // (CHK-11). Every way of ticking the task off goes through it, so the row
  // answers the same however it was asked.
  const { refused, refuse } = useRefusal()
  // A skip from the row's menu turned down for want of a rest (HAB-38), answered the same way.
  const restRefusal = useRefusal()
  const blocked = !done && hasOpenSubtasks(task, now)
  // Every part ticked, task still not: the box offers the same green invitation
  // a reached time goal does (CHK-32), just for a different reason.
  const subtasksReady = !done && isChecklistThrough(task, now)
  // Right postpones (opens the day choices), left deletes — phone only, and not
  // while a sheet is open or the row is being dragged to a new place.
  const swipe = useRowSwipe(phone && !isActive && !postponing && !isDragging, row, {
    onPostpone: () => { setPostponing(true) },
    onDelete: () => { actions.remove(task.id) },
  })
  const isEditing = editedTitle !== null
  // What the controls hold, spelled out on a second line under each once woken, or
  // at rest too when the view asks for it: the date or the repeat rule, the checklist
  // count, the time and the reward, and the tags under the title. Otherwise the tinted
  // icons say what is set, so every resting row is one line high. A repeating task's
  // day is its rule's, and the rule is what is spelled out, so the date is a one-off's
  // alone here.
  // On a phone a tap opens the sheet rather than waking the row (UI-48), so only the
  // option spells them out, on a line of their own under the title (UI-42). Off, the
  // resting row says what is set with tinted marks alone (UI-50). The line stays while
  // the sheet is open, so the row behind it keeps its height.
  const detailed = phone ? showDetails : isActive || showDetails
  const day = dueDay(task, now)
  const scheduled = task.repeat !== null || day !== null
  const timed = task.timeGoal !== null || spentSeconds > 0 || timerRunning
  const rewarded = rewardsOn && task.reward !== null
  const checklisted = hasSubtasks(task)
  const described = hasDescription(task)
  const tagged = tagsOn && hasTags(task)
  // Labels, not controls: a click on one is a click on the row. One line of them,
  // each giving up room to the rest when there is not enough. In alphabetical order,
  // so the same tags read the same on every row (TAG-12).
  const tags =
    detailed && tagged ? (
      <ul aria-label={t({ en: 'Tags', uk: 'Теги' })} className="flex min-w-0 gap-1 overflow-hidden">
        {distinctTags(task.tags).map((tag) => (
          <li key={tag} className={`${chip} ${tagChipTone(tagColorOf(tagColors, tag), chipPlain)}`}>
            {tag}
          </li>
        ))}
      </ul>
    ) : null
  const overdue = isOverdue(task, now)
  // A one-off put off again and again says so beside its title (DUE-29), resting or
  // woken, on a phone and a wide screen alike: it is about how the task has gone
  // rather than what it holds, so it has no control and no slot of its own.
  const putOff = describePutOff(task, now)
  // Each said once and shown two ways: spelled out under the controls, or read out
  // from a phone's marks. A repeating task's day is its rule's, so the rule is what is said.
  const scheduleDay =
    task.repeat !== null ? describeRepeatBriefly(task.repeat) : day !== null ? describeDueDate(day, now) : null
  // The hour (DUE-19) rides with whichever of the two is said, being the same hour
  // on every day the task falls on — "Today 20:14", "Daily 09:00". No "at": room is short here.
  const scheduleLabel =
    scheduleDay !== null && task.dueTime !== null
      ? `${scheduleDay} ${describeTimeOfDay(task.dueTime)}`
      : scheduleDay
  const timeProgress = describeTimeProgress(spent, task.timeGoal)
  const timeLabel = (separator: string) =>
    !timerRunning
      ? timeProgress
      : spentSeconds > 0 || task.timeGoal !== null
        ? `${timeProgress}${separator}${describeTimerRunning(liveSeconds)}`
        : describeTimerRunning(liveSeconds)
  const rewardLabel = !rewarded || task.reward === null ? null : describeReward(task.reward)
  const schedule = detailed ? scheduleLabel : null
  const count = detailed && checklisted ? `${String(checklist.done)}/${String(checklist.total)}` : null
  const time = detailed && timed ? timeLabel(' · ') : null
  const points = detailed ? rewardLabel : null
  const priorityName = detailed && prioritized ? PRIORITY_WORDS[task.priority] : null
  // Inactive is read in details alone; the row's fade says it at rest (TASK-78).
  const inactiveLabel = detailed && task.inactive ? TASK_WORDS.inactive : null
  // On a phone, marks for what the task carries — set ones only, not buttons.
  // A tap on them is a tap on the row and opens the sheet. Tags have none: they
  // live in the sheet (TAG-16).
  const marks =
    phone && (scheduled || timed || rewarded || prioritized || checklisted || described)
      ? {
          label: [
            scheduleLabel,
            checklisted ? t({ en: `Checklist ${String(checklist.done)} of ${String(checklist.total)}`, uk: `Чекліст ${String(checklist.done)} з ${String(checklist.total)}` }) : null,
            timed ? timeLabel(', ') : null,
            rewardLabel,
            prioritized ? describePriority(task.priority) : null,
            described ? TASK_WORDS.description : null,
          ]
            .filter((part): part is string => part !== null)
            .join(', '),
          overdue: scheduled && task.repeat === null && overdue,
        }
      : null
  const timePicker = {
    goal: task.timeGoal,
    sessions,
    now,
    onLog: (minutes: number, comment: string | null) => { actions.logTime(task.id, minutes, comment) },
    onRemove: (entryId: TimeEntryId) => { actions.removeTimeEntry(task.id, entryId) },
    onChangeSession: (entryId: TimeEntryId, change: TimeEntryChange) => {
      actions.changeTimeEntry(task.id, entryId, change)
    },
    onChangeGoal: (minutes: number | null) => { actions.changeTimeGoal(task.id, minutes) },
    label: forTask(TASK_WORDS.time, task.title),
    timer:
      timer === undefined
        ? undefined
        : {
            running: timerRunning,
            startedAt: timerStartedAt,
            clock: timer.clock,
            onStart: () => { timer.start(task.id) },
            onStop: (comment: string | null) => { timer.stop(comment) },
          },
  }
  // The list the task is filed under, or null in the Inbox.
  const filed = listOf(task, lists)
  // The goal the task serves, or null for none (GOAL-6).
  const served = goalOf(task, goals)
  // Where skipping the occurrence in play would move the task on to, while it has one to skip.
  const skipTo = canSkipOccurrence(task, now) ? dueDay(skipOccurrence(task, now), now) : null
  // What skipping a habit costs, said beside the skip before it is chosen (HAB-34):
  // nothing while a rest pays for it (HAB-36), which it says instead.
  const rests = useRestLimit()
  const skipCost = rewardsOn ? costOfSkip(task, rests, now) : 0
  const restsLeft = restsToSpend(task, rests, now) ?? undefined
  // What a skip turned down says (HAB-38): only a habit, and only while rests are limited.
  const noRest =
    skipTo !== null && rests !== null && isHabit(task) ? describeNoRest(restsOf(task, rests, now).nextIn) : undefined
  const skip =
    skipTo === null
      ? undefined
      : { to: skipTo, cost: skipCost, rests: restsLeft, noRest, onSkip: () => actions.skip(task.id) }
  // The menu closes as a choice is made, so a skip it turned down is answered on the row itself;
  // the date panels say it under their own row of choices.
  const menuSkip =
    skip === undefined
      ? undefined
      : {
          ...skip,
          onSkip: () => {
            const outcome = skip.onSkip()
            if (outcome === 'noRest') restRefusal.refuse()
            return outcome
          },
        }
  // A habit resting today offers the rest back in the skip's place (HAB-31).
  const unskip = restsToday(task, now) ? () => { actions.unskip(task.id) } : undefined
  // Which days can be picked for it now (DUE-27): none once done, and a habit only before its first day.
  const pickable = pickableDays(task, now)
  // The quick day choices of the task's menu (DUE-14), which adds Select date,
  // having no calendar of its own. The day marked is the one the task is due on,
  // as the schedule button reads it.
  const dateOptions = {
    due: day,
    scheduled: task.dueDate,
    now,
    rule: task.repeat,
    pickable,
    skip: menuSkip,
    unskip,
    onChange: changeDay,
  }
  const dateIcons = dateChoices({ ...dateOptions, onSelectDate: () => { setDateAt(menuAt) } })
  const menuItems: ContextMenuEntry[] = [
    // The same quick choices as the date panel; Select date opens that panel, calendar and all, where the menu
    // was. A repeating task done for now has no day to offer, and then the row is left out (DUE-27).
    ...(dateIcons.length === 0 ? [] : [{ group: TASK_WORDS.date, icons: dateIcons }]),
    // One of three, so ticked as the lists are; no glyphs, the heading saying what they are (TASK-63).
    {
      group: TASK_WORDS.priority,
      items: PRIORITIES.map((priority) => ({
        label: PRIORITY_WORDS[priority],
        checked: priority === task.priority,
        onSelect: () => { actions.changePriority(task.id, priority) },
      })),
    },
    // Set aside for now: out of Today, Week and Month, faded everywhere else (TASK-76).
    // A mark that is on or off, not one of a set: tinted rather than ticked, so it
    // starts where Duplicate and Tags start (UI-31).
    {
      label: TASK_WORDS.inactive,
      icon: <PauseIcon />,
      toggled: task.inactive,
      onSelect: () => { actions.changeInactive(task.id, !task.inactive) },
    },
    { label: TASK_WORDS.duplicate, icon: <DuplicateIcon />, onSelect: () => { actions.duplicate(task.id) } },
    // A panel of its own rather than a group, since it takes typing and more than one choice.
    ...(tagsOn ? [{ label: TASK_WORDS.tags, icon: <TagIcon />, onSelect: () => { setTagsAt(menuAt) } }] : []),
    // Only once there is a list to choose: the Inbox alone is no choice at all.
    ...(!listsOn || lists.length === 0
      ? []
      : [
          {
            group: TASK_WORDS.list,
            items: [
              {
                label: VIEW_LABELS.inbox,
                icon: <InboxIcon />,
                checked: filed === null,
                onSelect: () => { actions.changeList(task.id, null) },
              },
              ...sortLists(lists).map((list) => ({
                label: list.name,
                icon: <FolderIcon />,
                depth: listDepth(list, lists),
                checked: list.id === filed?.id,
                onSelect: () => { actions.changeList(task.id, list.id) },
              })),
            ],
          },
        ]),
    // Only once there is a goal to choose, as with the lists (GOAL-13).
    ...(!goalsOn || goals.length === 0
      ? []
      : [
          {
            group: TASK_WORDS.goal,
            items: [
              {
                label: TASK_WORDS.noGoal,
                checked: served === null,
                onSelect: () => { actions.changeGoal(task.id, null) },
              },
              // No glyphs: the heading says what the group is, and No goal has none to match.
              ...sortGoals(goals).map((goal) => ({
                label: goal.name,
                checked: goal.id === served?.id,
                onSelect: () => { actions.changeGoal(task.id, goal.id) },
              })),
            ],
          },
        ]),
  ]

  useEffect(() => {
    const element = input.current
    if (element === null) return

    element.focus()
    // A caret rather than the whole title selected: an edit is usually a tweak to
    // what is already there, not a rewrite.
    const at = Math.min(caret.current ?? element.value.length, element.value.length)
    element.setSelectionRange(at, at)
  }, [isEditing])

  const putAway = useEffectEvent(rest)
  const putAwayOnEscape = useEffectEvent((event: globalThis.KeyboardEvent) => {
    if (event.key === 'Escape' && !isDragging) rest()
  })

  useEffect(() => {
    // A phone's sheet lives outside the row and closes itself.
    if (!isActive || phone) return

    function handlePointerDown(event: PointerEvent) {
      if (!row.current?.contains(event.target as Node)) putAway()
    }

    // A click on the row leaves the focus on the page, where the row's own key
    // handler cannot hear Escape. Panels and edit boxes stop it before it gets here.
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', putAwayOnEscape)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', putAwayOnEscape)
    }
  }, [isActive, phone])

  // Which part to open is taken with the render that asks: the request is let go
  // of as the row is brought up, before its sheet is drawn.
  const [wasRevealed, setWasRevealed] = useState<RevealPart | null>(null)
  if (revealed !== wasRevealed) {
    setWasRevealed(revealed)
    if (revealed === 'time') setSheetOnTime(true)
  }

  const bringUp = useEffectEvent(() => {
    row.current?.scrollIntoView({ block: 'center' })
    wake()
    onRevealed?.()
  })

  useEffect(() => {
    if (revealed !== null) bringUp()
  }, [revealed])

  /**
   * Opening the row: it shows what it holds. A row already awake is left as it
   * is, so focus moving between its controls does not bring back what was put away.
   */
  function wake() {
    if (isActive) return
    setIsActive(true)
    // On a phone the sheet always shows both; the toggles are a wide screen's.
    if (!phone) {
      setIsChecklistOpen(true)
      setIsDescriptionOpen(true)
    }
  }

  /** Letting it rest again, and putting away what it was showing. */
  function rest() {
    if (phone && editedTitle !== null) {
      const trimmed = editedTitle.trim()
      if (trimmed.length > 0) actions.rename(task.id, trimmed)
      setEditedTitle(null)
    }
    setIsActive(false)
    setIsChecklistOpen(false)
    setIsDescriptionOpen(false)
    setSheetOnTime(false)
  }

  /**
   * A click on a resting row wakes it. On a phone that is the sheet, and a
   * further click on the row does nothing — the dimmed page closes it. On a
   * wide screen only a click on the task's own line, clear of everything on it
   * that does something, does anything more: a mouse's rests it again, and a
   * finger's opens the task's menu where it landed — a finger has no
   * right-click, and a tap anywhere else rests the row. So a double tap opens
   * the menu. A click inside a control, a picker or a panel is about that, and
   * a button that closes one of those is not undone by the same click reaching
   * the row.
   */
  function handleClick(event: MouseEvent<HTMLLIElement>) {
    if (!isActive) {
      wake()
      return
    }

    if (phone) return

    const target = event.target as Element
    const onLine = target === event.currentTarget || line.current?.contains(target) === true
    if (!onLine || target.closest('button, input, [role="dialog"]') !== null) return

    if (pointer.current === 'mouse') rest()
    else setMenuAt({ x: event.clientX, y: event.clientY, fromKeyboard: false })
  }

  /** A finger that leaves where it went down is dragging, even if it comes back. */
  function handleTouchMove(event: TouchEvent<HTMLLIElement>) {
    const start = touchedAt.current
    const touch = event.touches[0]
    if (start === null || touch === undefined) return
    if (!isHeldInPlace(start, { x: touch.clientX, y: touch.clientY })) touchStrayed.current = true
  }

  /**
   * A finger held on the row until it is picked up (TaskDragAndDrop) and let go
   * without moving opens the task's menu there, as a right-click would; moved,
   * it was a drag. Letting go is kept from also clicking what the menu opens over.
   */
  function handleTouchEnd(event: TouchEvent<HTMLLIElement>) {
    const start = touchedAt.current
    const end = event.changedTouches[0]
    touchedAt.current = null
    if (!isDragging || start === null || end === undefined || touchStrayed.current) return

    const at = { x: end.clientX, y: end.clientY }
    if (!isHeldInPlace(start, at)) return

    event.preventDefault()
    setMenuAt({ ...at, fromKeyboard: false })
  }

  /** The title opens as a box, caret where it was clicked; from the keyboard, at the end. */
  function startEdit(event: MouseEvent<HTMLButtonElement>) {
    caret.current =
      event.detail === 0 ? null : textOffsetAtPoint(event.currentTarget, event.clientX, event.clientY)
    setEditedTitle(task.title)
  }

  /**
   * Keyboard focus wakes the row, so its controls can be tabbed to at all; a
   * mouse click is left to the row's own pointer handler, which ignores the
   * completion box.
   */
  function handleFocus(event: FocusEvent<HTMLElement>) {
    // On a phone the controls live in the sheet; focusing the box must not open it.
    if (!phone && event.target.matches(':focus-visible')) wake()
  }

  /** Tabbing out rests the row; moving between its own controls does not. */
  function handleBlur(event: FocusEvent<HTMLLIElement>) {
    if (phone) return
    if (event.relatedTarget !== null && !event.currentTarget.contains(event.relatedTarget)) {
      rest()
    }
  }

  /**
   * A right-click opens the task's menu where it was clicked, and leaves the row
   * as it was: the menu is about the task as a whole, not working on it. Text
   * being typed in keeps the browser's own menu, which is there for the text.
   */
  function handleContextMenu(event: MouseEvent<HTMLLIElement>) {
    if (isInTextEntry(event.target) || isDragging) return

    event.preventDefault()
    // The phone's own long press. On a row a finger can pick up, letting go is
    // what opens the menu (UI-44): a hold that drifted too far to pick the row up,
    // but not so far that the phone stopped counting it, was a drag going wrong.
    if (touchedAt.current !== null && listeners !== undefined) return
    // The context-menu key presses no button, so there is no pointer to open at:
    // it opens under the task's line instead.
    if (event.button !== 2 && event.buttons === 0) {
      const box = line.current?.getBoundingClientRect()
      setMenuAt({ x: box?.left ?? 0, y: box?.bottom ?? 0, fromKeyboard: true })
      return
    }
    setMenuAt({ x: event.clientX, y: event.clientY, fromKeyboard: false })
  }

  /**
   * A day picked for the task, or taken away: the task is due on it, a
   * repeating task's rule carrying on after it (DUE-18). The rule is left as it
   * is, so the draft is too.
   */
  function changeDay(day: LocalDay | null) {
    actions.changeDay(task.id, day)
  }

  /**
   * An hour picked for the task, or taken away: it is due at that hour on the
   * day it already falls on (DUE-19), and the app says so when it comes round
   * (REM-1). The day and the rule are left as they are.
   */
  function changeTime(time: LocalTime | null) {
    actions.changeTime(task.id, time)
  }

  function handleRepeatChange(next: RepeatDraft) {
    setDraft(next)
    actions.changeRepeat(task.id, toRepeat(next))
  }

  /** Keeping the edit. An empty box is an abandoned edit, not a nameless task. */
  function commitEdit() {
    const trimmed = editedTitle?.trim() ?? ''
    if (trimmed.length > 0) {
      actions.rename(task.id, trimmed)
    }
    setEditedTitle(null)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      commitEdit()
      return
    }

    if (event.key === 'Escape') {
      // Dropping the edit unmounts the box, so the blur that follows cannot save it.
      event.stopPropagation()
      setEditedTitle(null)
    }
  }

  const titleClass = done
    ? `${titleBox} cursor-text pr-[13px] break-words text-neutral-400 line-through dark:text-neutral-600`
    : `${titleBox} cursor-text pr-[13px] break-words text-neutral-900 dark:text-neutral-100`
  const titleEditor =
    editedTitle === null ? (
      <button
        type="button"
        onClick={startEdit}
        aria-label={t({ en: `Edit "${task.title}"`, uk: `Редагувати «${task.title}»` })}
        className={`${titleClass} ${phone ? 'text-lg' : 'text-sm'}`}
      >
        {task.title}
      </button>
    ) : (
      <input
        ref={input}
        type="text"
        name="task-title"
        value={editedTitle}
        onChange={(event) => { setEditedTitle(event.target.value) }}
        onKeyDown={handleKeyDown}
        onBlur={commitEdit}
        aria-label={t({ en: `Title of "${task.title}"`, uk: `Назва «${task.title}»` })}
        autoComplete="off"
        enterKeyHint="done"
        className={`${titleBox} ${phone ? 'text-lg' : 'text-sm'} flex-1 bg-transparent text-neutral-900 focus:outline-none dark:text-neutral-100`}
      />
    )

  // Procrastination mode's fade is the deeper one; a task set aside is half
  // there, so it reads as kept but not in play (TASK-78).
  const fade = dimmed ? ' opacity-25' : task.inactive ? ' opacity-50' : ''
  // The card surface: dashed and faded while dragged; marked while its menu or
  // sheet is open. On a phone the same classes ride the sliding face so a swipe
  // can reveal postpone and delete underneath.
  const surface = isDragging
    ? 'rounded-xl border border-dashed border-neutral-300 bg-white opacity-50 dark:border-neutral-700 dark:bg-neutral-900'
    : menuAt !== null || tagsAt !== null || dateAt !== null || (phone && (isActive || postponing))
      ? `rounded-xl border border-neutral-400 bg-white dark:border-neutral-600 dark:bg-neutral-900${pressing ? ' shadow-[inset_3px_0_0_rgb(217_119_6_/_0.55)] dark:shadow-[inset_3px_0_0_rgb(251_191_36_/_0.45)]' : ''}${fade}`
      : `rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900${pressing ? ' shadow-[inset_3px_0_0_rgb(217_119_6_/_0.55)] dark:shadow-[inset_3px_0_0_rgb(251_191_36_/_0.45)]' : ''}${fade}`

  return (
    <li
      ref={(element) => {
        row.current = element
        setNodeRef(element)
      }}
      hidden={hidden}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      // A mouse or a finger can pick the row up anywhere; the keyboard only from
      // its grip, which is where these listeners check a key press came from.
      {...listeners}
      // On the click rather than the press: waking the row moves the buttons
      // along, and a press that moves what is under it never becomes a click.
      onClick={handleClick}
      onClickCapture={swipe.onClickCapture}
      onPointerDown={(event) => { pointer.current = event.pointerType }}
      onTouchStart={(event) => {
        listeners?.onTouchStart?.(event)
        swipe.onTouchStart(event)
        const touch = event.touches[0]
        touchedAt.current = touch === undefined ? null : { x: touch.clientX, y: touch.clientY }
        touchStrayed.current = false
      }}
      onTouchMove={handleTouchMove}
      onTouchEnd={(event) => {
        swipe.onTouchEnd(event)
        handleTouchEnd(event)
      }}
      onTouchCancel={() => {
        swipe.onTouchCancel()
        touchedAt.current = null
      }}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onContextMenu={handleContextMenu}
      onKeyDown={(event) => {
        listeners?.onKeyDown?.(event)
        // Panels and edit boxes stop Escape before it reaches here, so this only
        // ever rests a row that has nothing of its own open — or cancels a drag,
        // which should leave the row as it was.
        if (event.key === 'Escape' && !isDragging) rest()
      }}
      className={[
        phone
          ? `group relative touch-manipulation overflow-hidden rounded-xl${emphasized ? ' my-3' : ''}`
          : `group relative touch-manipulation ${surface}${emphasized ? ' my-3' : ''}`,
        // The whole row shakes, box and title together: it is the task that would
        // not be ticked off, not the box that failed to take a click (CHK-11).
        (refused || restRefusal.refused) && 'refusal-shake',
      ]
        .filter(Boolean)
        .join(' ')}
      title={pressing ? describePriority(task.priority) : undefined}
    >
      {/* In the gutter left of the row, so it takes nothing from the row itself.
          Shown on hover and on the woken row, where the keyboard reaches it. A
          row with the done work has none: its place is when it was finished
          (TASK-70), so there is nothing for a drag to change. */}
      {!(sunk ?? done) && (
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          aria-label={t({ en: `Move "${task.title}"`, uk: `Перемістити «${task.title}»` })}
          title={TASK_WORDS.dragToMove}
          className={
            isActive || isDragging
              ? `${grip} opacity-100`
              : `${grip} opacity-0 group-hover:opacity-100 focus-visible:opacity-100`
          }
        >
          <GripIcon className="size-3.5" />
        </button>
      )}

      {/* Under the sliding face on a phone: orange to the right (postpone), red to
          the left (delete). Covered at rest; a swipe peels the face back. */}
      {phone && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div
            className={`absolute inset-0 flex items-center bg-orange-500 pl-5 text-white dark:bg-orange-600 ${
              swipe.offset > 0 ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <CalendarIcon className="size-5" />
          </div>
          <div
            className={`absolute inset-0 flex items-center justify-end bg-red-600 pr-5 text-lg text-white dark:bg-red-700 ${
              swipe.offset < 0 ? 'opacity-100' : 'opacity-0'
            }`}
          >
            ×
          </div>
        </div>
      )}

      <div
        // A phone's row answers a touch by darkening while pressed (UI-61).
        className={phone ? `relative ${surface} active:bg-neutral-100 dark:active:bg-neutral-800` : undefined}
        style={
          phone
            ? {
                transform: swipe.offset === 0 ? undefined : `translate3d(${swipe.offset}px, 0, 0)`,
                transition: swipe.dragging ? 'none' : 'transform 150ms ease-out',
              }
            : undefined
        }
      >
      {/* Two lines sharing columns: the task's own, then what its controls hold, each
          detail under the column it belongs to. */}
      {/* The line's gap is the one between the controls; the title adds to it, so it
          stands apart from them. The box adds only what keeps the title at the indent. */}
      <div
        ref={line}
        className={
          phone
            ? 'flex items-center gap-3 px-3 py-2'
            : `grid ${lineColumns} items-center gap-x-2 px-2 py-1.5 md:px-2.5 md:py-1`
        }
      >
        <CompletionBox
          title={task.title}
          done={done}
          ready={ready ? 'time' : subtasksReady ? 'subtasks' : undefined}
          skipped={!done && isSkippedToday(task, now)}
          blocked={blocked}
          onBlocked={refuse}
          onComplete={() => { actions.complete(task.id) }}
          onUncomplete={() => { actions.uncomplete(task.id) }}
          inert={phone && isActive}
          className="md:mr-0.5"
        />

        {/* On a phone the title is part of the tap that opens the sheet, not an
            edit. The words plus a little past them are the edit on a wide screen. */}
        <div className={phone ? 'flex min-w-0 flex-1 items-center pr-1.5' : 'flex min-w-0 items-center pr-1.5'}>
          {phone ? (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation()
                wake()
              }}
              aria-haspopup="dialog"
              aria-expanded={isActive}
              aria-hidden={isActive ? true : undefined}
              tabIndex={isActive ? -1 : undefined}
              className={
                done
                  ? `${titleBox} text-base break-words text-neutral-400 line-through dark:text-neutral-600`
                  : `${titleBox} text-base break-words text-neutral-900 dark:text-neutral-100`
              }
            >
              {task.title}
            </button>
          ) : (
            titleEditor
          )}
          {/* The words are for the tooltip and a screen reader; a phone's sheet says them too. */}
          {putOff !== null && (
            <span
              title={putOff.detail}
              aria-hidden={phone && isActive ? true : undefined}
              className={putOffChip}
            >
              <span aria-hidden>{putOff.label}</span>
              <span className="sr-only">{putOff.detail}</span>
            </span>
          )}
        </div>

        {/* On a phone: tinted marks for what is set, not controls — a tap still
            opens the sheet. Empty ones stay off, so a bare task stays one title. */}
        {marks !== null && (
          <div
            role="group"
            aria-label={marks.label}
            aria-hidden={phone && isActive ? true : undefined}
            className="flex shrink-0 items-center gap-0.5"
          >
            {scheduled && (
              <span className={marks.overdue ? controlMarkerOverdue : controlMarker}>
                {task.repeat === null ? <CalendarIcon /> : <RepeatIcon />}
              </span>
            )}
            {checklisted && (
              <span className={controlMarker}>
                <ChecklistIcon />
              </span>
            )}
            {timed && (
              <span
                className={
                  timerRunning
                    ? controlMarkerRunning
                    : ready
                      ? `${controlMarker} ${detailReached}`
                      : controlMarker
                }
              >
                <ClockIcon />
              </span>
            )}
            {rewarded && (
              <span className={controlMarker}>
                <StarIcon />
              </span>
            )}
            {prioritized && (
              <span className={task.priority === 'high' ? controlMarkerHigh : controlMarkerLow}>
                <FlagIcon />
              </span>
            )}
            {described && (
              <span className={controlMarker}>
                <NoteIcon />
              </span>
            )}
          </div>
        )}

        {!phone && (
          <>
            {/* A resting row shows only the controls holding something, so the list reads as
                what its tasks carry rather than as rows of empty buttons; waking it brings the
                rest out, the row being worked on having every control one click away (UI-18).
                The clock is the exception, out on every row (TIME-10). The slots stay either way, so an icon keeps its column down the list (UI-27). */}
            {/* On every row: the date and the repeat rule are one control, since a rule is
                what gives a repeating task its days. Its name carries the occurrence in play,
                and a day picked there is the task's date, or the day its rule starts on. */}
            <div className={slot}>
              {(isActive || scheduled) && (
                <SchedulePicker
                  dueDate={dueDay(task, now)}
                  pickable={pickable}
                  noDay={noDayNote(task, pickable, now)}
                  draft={draft}
                  now={now}
                  overdue={overdue}
                  onChangeDay={changeDay}
                  dueTime={task.dueTime}
                  onChangeTime={changeTime}
                  onChangeRepeat={handleRepeatChange}
                  skip={skip}
                  unskip={unskip}
                  label={forTask(TASK_WORDS.schedule, task.title)}
                />
              )}
            </div>

            <div className={slot}>
              {(isActive || checklisted) && (
                <button
                  type="button"
                  onClick={() => { setIsChecklistOpen(!isChecklistOpen) }}
                  aria-expanded={isChecklistOpen}
                  aria-label={
                    hasSubtasks(task)
                      ? t({
                          en: `Checklist for "${task.title}": ${String(checklist.done)} of ${String(checklist.total)} done`,
                          uk: `Чекліст «${task.title}»: ${describeChecklistDone(checklist.done, checklist.total)}`,
                        })
                      : t({ en: `Add a checklist to "${task.title}"`, uk: `Додати чекліст до «${task.title}»` })
                  }
                  title={hasSubtasks(task) ? t({ en: `${String(checklist.done)}/${String(checklist.total)} done`, uk: `виконано ${String(checklist.done)}/${String(checklist.total)}` }) : TASK_WORDS.addChecklist}
                  className={hasSubtasks(task) ? `${rowButton} ${controlOn}` : `${rowButton} ${controlOff}`}
                >
                  <ChecklistIcon />
                </button>
              )}
            </div>

            {/* The clock is the exception: out on every row, set or not, so logging time is a
                click on it and one in its panel, without waking the row first (TIME-10). */}
            <div className={slot}>
              <TimePicker {...timePicker} />
            </div>

            {/* No slot at all without rewards: a column that is empty on every row is a gap (FEAT-3). */}
            {rewardsOn && (
              <div className={slot}>
                {(isActive || rewarded) && (
                  <RewardPicker
                    reward={task.reward}
                    startAt={defaultReward(task.repeat)}
                    hint={describeRewardHint(task.repeat)}
                    onChange={(reward) => { actions.changeReward(task.id, reward) }}
                    label={forTask(TASK_WORDS.reward, task.title)}
                  />
                )}
              </div>
            )}

            <div className={slot}>
              {(isActive || prioritized) && (
                <PriorityPicker
                  priority={task.priority}
                  onChange={(next) => { actions.changePriority(task.id, next) }}
                  label={forTask(TASK_WORDS.priority, task.title)}
                />
              )}
            </div>

            {/* In a slot of its own like the rest, so the delete beside it keeps its place
                whether or not there is a description to show. */}
            <div className={slot}>
              {(isActive || described) && (
                <button
                  type="button"
                  onClick={() => { setIsDescriptionOpen(!isDescriptionOpen) }}
                  aria-expanded={isDescriptionOpen}
                  aria-label={
                    hasDescription(task)
                      ? t({ en: `Description of "${task.title}"`, uk: `Опис «${task.title}»` })
                      : t({ en: `Add a description to "${task.title}"`, uk: `Додати опис до «${task.title}»` })
                  }
                  title={hasDescription(task) ? TASK_WORDS.description : TASK_WORDS.addDescription}
                  className={hasDescription(task) ? `${rowButton} ${controlOn}` : `${rowButton} ${controlOff}`}
                >
                  <NoteIcon />
                </button>
              )}
            </div>

            {/* Always on show, and last, so it keeps its place as the row wakes and rests. */}
            <button
              type="button"
              onClick={(event) => {
                // Deleting is not engaging with the task either: the row is on its way out.
                event.stopPropagation()
                actions.remove(task.id)
              }}
              aria-label={t({ en: `Delete "${task.title}"`, uk: `Видалити «${task.title}»` })}
              className={`flex h-6 shrink-0 items-center rounded-lg px-1 text-base leading-none ${deleteControl}`}
            >
              ×
            </button>
          </>
        )}

        {!phone && (
          <>
            {/* The second line is part of the task's line too, so a click on it rests a woken
                row as the line does. Each detail is centred under its control and free to run
                wider than it. Whether the task is done is the box's to say. */}
            {/* The tags are under the title, from where it starts. A long rule centred on its
                button would run into the details beside it, so the schedule's detail ends under
                its button instead and runs left over the title's column, sharing that with the
                tags, which give up room to it. An overdue date is red; a rule is no day, so not. */}
            {(tags !== null || inactiveLabel !== null || schedule !== null) && (
              <div className={`${detail} col-start-2 col-end-4 flex min-w-0 gap-2`}>
                {tags}
                {inactiveLabel !== null && <p className="shrink-0">{inactiveLabel}</p>}
                {schedule !== null && (
                  <p
                    className={
                      task.repeat === null && overdue
                        ? 'ml-auto min-w-6 shrink-0 text-center text-red-600 dark:text-red-400'
                        : 'ml-auto min-w-6 shrink-0 text-center'
                    }
                  >
                    {schedule}
                  </p>
                )}
              </div>
            )}

            {count !== null && <p className={`${detail} col-start-4 justify-self-center`}>{count}</p>}

            {time !== null && (
              <p
                className={
                  ready
                    ? `${detail} col-start-5 justify-self-center ${detailReached}`
                    : `${detail} col-start-5 justify-self-center`
                }
              >
                {time}
              </p>
            )}

            {points !== null && <p className={`${detail} col-start-6 justify-self-center`}>{points}</p>}

            {/* A word wider than its button runs right, under the description, which spells nothing
                out, rather than both ways into the reward. Without rewards there is no reward
                slot, and the flag is a column sooner. */}
            {priorityName !== null && (
              <p className={`${detail} ${rewardsOn ? 'col-start-7' : 'col-start-6'} min-w-6 justify-self-start text-center`}>
                {priorityName}
              </p>
            )}
          </>
        )}
      </div>

      {/* Where the title starts, under the box that turned the tick down, so the
          words answer the click that was just made rather than the row at large. */}
      {refused && <CompletionRefusal className={`pb-1.5 ${indent}`} />}
      {restRefusal.refused && noRest !== undefined && <RestRefusal note={noRest} className={`pb-1.5 ${indent}`} />}

      {/* A phone's line of details (UI-42): the tags and inactive, which have no mark, then
          the words for the marks beside the title. The marks already name those to a
          screen reader, so the words are for the eye alone. The priority's flag says it
          all, so it has no words here (TASK-62). */}
      {phone && detailed && (tags !== null || inactiveLabel !== null || schedule !== null || count !== null || time !== null || points !== null) && (
        <div
          aria-hidden={isActive ? true : undefined}
          className={`${phoneDetail} -mt-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 pr-3 pb-2 pl-11`}
        >
          {tags}
          {inactiveLabel !== null && <p>{inactiveLabel}</p>}
          {schedule !== null && (
            <p aria-hidden className={task.repeat === null && overdue ? 'text-red-600 dark:text-red-400' : undefined}>
              {schedule}
            </p>
          )}
          {count !== null && <p aria-hidden>{count}</p>}
          {time !== null && <p aria-hidden className={ready ? detailReached : undefined}>{time}</p>}
          {points !== null && <p aria-hidden>{points}</p>}
        </div>
      )}

      {/* The menu's actions, once the row is open — the list, tags, inactive,
          duplicate — so a wide screen need not right-click for what a phone's sheet
          already has. The day is not among them: the row's own schedule control
          (UI-18) opens the date panel, which holds every day there is to pick. */}
      {!phone && isActive && (
        <div
          className={`flex flex-wrap items-center gap-1 border-t border-neutral-200 py-1 pr-2 md:pr-2.5 ${indent} dark:border-neutral-800`}
        >
          {listsOn && lists.length > 0 && (
            <ListPicker
              listId={task.listId}
              lists={lists}
              onChange={(listId) => { actions.changeList(task.id, listId) }}
              label={forTask(TASK_WORDS.list, task.title)}
              align="left"
            />
          )}
          {goalsOn && goals.length > 0 && (
            <GoalPicker
              goalId={task.goalId}
              goals={goals}
              onChange={(goalId) => { actions.changeGoal(task.id, goalId) }}
              label={forTask(TASK_WORDS.goal, task.title)}
              align="left"
            />
          )}
          {tagsOn && (
            <TagPicker
              tags={task.tags}
              known={knownTags}
              onAdd={(name) => { actions.addTag(task.id, name) }}
              onRemove={(name) => { actions.removeTag(task.id, name) }}
              label={forTask(TASK_WORDS.tags, task.title)}
              align="left"
            />
          )}
          <InactiveToggle
            inactive={task.inactive}
            onChange={(next) => { actions.changeInactive(task.id, next) }}
            label={t({ en: `Inactive: "${task.title}"`, uk: `Неактивне: «${task.title}»` })}
          />
          <button
            type="button"
            onClick={() => { actions.duplicate(task.id) }}
            aria-label={t({ en: `Duplicate "${task.title}"`, uk: `Дублювати «${task.title}»` })}
            title={TASK_WORDS.duplicate}
            className={`${rowControlIcon} ${controlOff}`}
          >
            <DuplicateIcon />
          </button>
        </div>
      )}

      {/* Indented to start where the title does, so it reads as part of the same row. */}
      {!phone && isChecklistOpen && (
        <div className={`border-t border-neutral-200 py-1 pr-2 md:pr-2.5 ${indent} dark:border-neutral-800`}>
          <SubtaskList
            subtasks={task.subtasks}
            repeat={task.repeat}
            now={now}
            taskTitle={task.title}
            onAdd={(index, title) => { actions.addSubtask(task.id, index, title) }}
            onSetDone={(subtaskId, done) => { actions.setSubtaskDone(task.id, subtaskId, done) }}
            onSetOptional={(subtaskId, optional) => { actions.setSubtaskOptional(task.id, subtaskId, optional) }}
            onRename={(subtaskId, title) => { actions.renameSubtask(task.id, subtaskId, title) }}
            onRemove={(subtaskId) => { actions.removeSubtask(task.id, subtaskId) }}
            onMove={(subtaskId, targetId, placement) => { actions.moveSubtask(task.id, subtaskId, targetId, placement) }}
          />
        </div>
      )}

      {!phone && isDescriptionOpen && (
        <div className={`border-t border-neutral-200 py-1.5 pr-2 md:pr-2.5 ${indent} dark:border-neutral-800`}>
          <TaskDescription
            description={task.description}
            title={task.title}
            tags={task.tags}
            knownTags={knownTags}
            onChange={(description) => { actions.changeDescription(task.id, description) }}
            onAddTag={(name) => { actions.addTag(task.id, name) }}
          />
        </div>
      )}
      </div>

      {phone && isActive && (
        <TaskSheet
          task={task}
          now={now}
          knownTags={knownTags}
          lists={lists}
          draft={draft}
          title={titleEditor}
          onClose={rest}
          actions={actions}
          onChangeDay={changeDay}
          onChangeTime={changeTime}
          onChangeRepeat={handleRepeatChange}
          timer={timer}
          openTime={sheetOnTime}
        />
      )}

      {menuAt !== null && (
        <ContextMenu
          place={{ at: 'point', x: menuAt.x, y: menuAt.y }}
          label={forTask(TASK_WORDS.actions, task.title)}
          fromKeyboard={menuAt.fromKeyboard}
          items={menuItems}
          onClose={() => { setMenuAt(null) }}
        />
      )}

      {/* A swipe right's day choices (UI-60): what the menu's date panel holds, as a sheet. */}
      {phone && postponing && (
        <BottomSheet label={forTask(TASK_WORDS.date, task.title)} onClose={() => { setPostponing(false) }}>
          <div className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overscroll-contain p-1.5 px-2">
            <DueChoices
              dueDate={day}
              scheduled={task.dueDate}
              now={now}
              rule={task.repeat}
              pickable={pickable}
              noDay={noDayNote(task, pickable, now)}
              skip={skip}
              unskip={unskip}
              onChange={changeDay}
              onDone={() => { setPostponing(false) }}
            />
            <div className="border-t border-neutral-200 dark:border-neutral-800">
              <DueTimeChoices
                dueTime={task.dueTime}
                now={now}
                hasDay={task.repeat !== null || dueDay(task, now) !== null}
                onChange={changeTime}
              />
            </div>
          </div>
        </BottomSheet>
      )}

      {dateAt !== null && (
        <FloatingPanel
          x={dateAt.x}
          y={dateAt.y}
          role="dialog"
          label={forTask(TASK_WORDS.date, task.title)}
          // Opening it is asking to pick a day, so the calendar has the focus, on the day it opens on.
          focusFirst='[role="grid"] [tabindex="0"]'
          onClose={() => { setDateAt(null) }}
          className="w-64"
        >
          <DueChoices
            dueDate={day}
            scheduled={task.dueDate}
            now={now}
            rule={task.repeat}
            pickable={pickable}
            noDay={noDayNote(task, pickable, now)}
            skip={skip}
            unskip={unskip}
            onChange={changeDay}
            onDone={() => { setDateAt(null) }}
          />
          {/* The hour hangs on the day, so it is under it here as well — spelled out
              rather than a line to open, this panel being the day's alone (DUE-14). */}
          <div className="border-t border-neutral-200 dark:border-neutral-800">
            <DueTimeChoices
              dueTime={task.dueTime}
              now={now}
              hasDay={task.repeat !== null || dueDay(task, now) !== null}
              onChange={changeTime}
            />
          </div>
        </FloatingPanel>
      )}

      {tagsAt !== null && (
        <FloatingPanel
          x={tagsAt.x}
          y={tagsAt.y}
          role="dialog"
          label={forTask(TASK_WORDS.tags, task.title)}
          // Opening it is asking to type a tag, so the caret is put there.
          focusFirst="input"
          onClose={() => { setTagsAt(null) }}
          className="w-56"
        >
          <TagPanel
            tags={task.tags}
            known={knownTags}
            onAdd={(name) => { actions.addTag(task.id, name) }}
            onRemove={(name) => { actions.removeTag(task.id, name) }}
          />
        </FloatingPanel>
      )}
    </li>
  )
}
