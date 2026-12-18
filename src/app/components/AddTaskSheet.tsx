import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import {
  changedEntry,
  createSubtask,
  DEFAULT_PRIORITY,
  defaultReward,
  isPickable,
  pickableDaysFor,
  reorderSubtasks,
  sameTag,
  sessionSeconds,
  wholeMinutes,
  type List,
  type GoalId,
  type ListId,
  type LocalDay,
  type LocalTime,
  type Priority,
  type Repeat,
  type Subtask,
  type TimeEntry,
} from '../../core'
import { describeTimeProgress } from '../durationLabels'
import { describeDueDate, describeTimeOfDay } from '../dueLabels'
import { emptyDraft, toDraft, toRepeat, type RepeatDraft } from '../repeatDraft'
import { describeRepeatBriefly } from '../repeatLabels'
import { useFeatureOn } from '../features'
import { useKnownGoals } from '../goals'
import { describeReward, describeRewardHint } from '../rewardLabels'
import { BottomSheet } from './BottomSheet'
import { GoalPicker } from './GoalPicker'
import { ListPicker } from './ListPicker'
import { RewardPicker } from './RewardPicker'
import { SchedulePicker } from './SchedulePicker'
import { SheetActions } from './SheetActions'
import { SubtaskList } from './SubtaskList'
import { TagPicker } from './TagPicker'
import { TaskDescription } from './TaskDescription'
import { TimePicker } from './TimePicker'
import { PriorityPicker } from './PriorityPicker'
import { t } from '../language'
import { forTask, PRIORITY_WORDS, TASK_WORDS } from '../taskLabels'

/** Everything the detailed add sheet can set before the task is created. */
export interface NewTaskDetails {
  readonly description: string
  readonly reward: number | null
  readonly priority: Priority
  readonly timeGoal: number | null
  /** Sessions already logged, oldest first, each with what it went on (TIME-23). */
  readonly timeLog: readonly { minutes: number; comment: string | null }[]
  /** Checklist items in order; `done` is whether each starts ticked. */
  readonly subtasks: readonly { title: string; done: boolean; optional: boolean }[]
  /** The goal it serves, or null for none (GOAL-11). */
  readonly goalId: GoalId | null
}

interface AddTaskSheetProps {
  now: Date
  /** Placeholder and accessible name — "Add habit" on the Habits page. */
  label?: string
  defaultDueDate: LocalDay | null
  defaultRepeat?: Repeat | null
  defaultTags?: readonly string[]
  defaultListId?: ListId | null
  /** The goal the task starts serving: the goal whose view it is added on (GOAL-11). */
  defaultGoalId?: GoalId | null
  /** The reward the task starts with, set on Rules (RWD-45), or null for none. */
  newTaskReward?: number | null
  knownTags: readonly string[]
  lists: readonly List[]
  onClose: () => void
  onAdd: (
    title: string,
    repeat: Repeat | null,
    /** The day picked: the task is due on it, or its rule starts there (DUE-6). */
    day: LocalDay | null,
    /** The hour on that day, where one was picked (DUE-19). */
    time: LocalTime | null,
    tags: readonly string[],
    listId: ListId | null,
    details: NewTaskDetails,
  ) => void
}

const titleBox =
  'min-w-0 flex-1 bg-transparent text-lg text-neutral-900 placeholder:text-neutral-400 focus:outline-none dark:text-neutral-100 dark:placeholder:text-neutral-500'

/**
 * A sheet for adding a task with every field the edit sheet has, before it is
 * saved. The one-line box still adds a title in a hurry (TASK-4); this is for
 * when more than a title is known up front (TASK-66, UI-54).
 */
export function AddTaskSheet({
  now,
  label = t({ en: 'Add task', uk: 'Додати завдання' }),
  defaultDueDate,
  defaultRepeat,
  defaultTags = [],
  defaultListId = null,
  defaultGoalId = null,
  newTaskReward = null,
  knownTags,
  lists,
  onClose,
  onAdd,
}: AddTaskSheetProps) {
  // No row for a list, a goal, the tags or a reward while its feature is switched off on Settings (FEAT-3).
  const listsOn = useFeatureOn('lists')
  const goalsOn = useFeatureOn('goals')
  const goals = useKnownGoals()
  const tagsOn = useFeatureOn('tags')
  const rewardsOn = useFeatureOn('rewards')
  const titleInput = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [draft, setDraft] = useState<RepeatDraft>(() =>
    defaultRepeat !== undefined ? toDraft(defaultRepeat ?? null, now) : emptyDraft(now),
  )
  // The day picked here, or undefined while none has been: the view's own day is
  // then read afresh each render, so a box left open past midnight on Today adds
  // to the new today rather than to the day it was opened on (DUE-3).
  const [picked, setDay] = useState<LocalDay | null | undefined>(undefined)
  const day = picked === undefined ? defaultDueDate : picked
  const [time, setTime] = useState<LocalTime | null>(null)
  const [listId, setListId] = useState<ListId | null>(defaultListId)
  const [goalId, setGoalId] = useState<GoalId | null>(defaultGoalId)
  const [tags, setTags] = useState<string[]>(() => [...defaultTags])
  const [reward, setReward] = useState<number | null>(newTaskReward)
  const [priority, setPriority] = useState<Priority>(DEFAULT_PRIORITY)
  const [timeGoal, setTimeGoal] = useState<number | null>(null)
  const [sessions, setSessions] = useState<TimeEntry[]>([])
  const [subtasks, setSubtasks] = useState<Subtask[]>([])
  const repeat = toRepeat(draft)
  const trimmed = title.trim()
  const canAdd = trimmed.length > 0
  const namedFor = trimmed.length > 0 ? trimmed : label

  // What the icons hold, spelled out under them (UI-63), read the same way as on
  // a saved task: a repeating task's days come from its rule, so the rule is what
  // is said, and the hour rides with whichever of the two that is (DUE-19), on a
  // line of its own under the day. The list and the tags are spelled out nowhere
  // here (UI-63): their icons and panels say it in the width they have.
  const scheduleWords =
    repeat !== null ? describeRepeatBriefly(repeat) : day === null ? null : describeDueDate(day, now)
  const scheduleLabel =
    scheduleWords === null ? null : time === null ? scheduleWords : `${scheduleWords} ${describeTimeOfDay(time)}`
  const spent = wholeMinutes(sessionSeconds(sessions))
  const timeLabel = timeGoal === null && spent === 0 ? null : describeTimeProgress(spent, timeGoal)

  useLayoutEffect(() => {
    titleInput.current?.focus()
  }, [])

  function commit() {
    if (!canAdd) return
    onAdd(trimmed, repeat, day, time, tags, listId, {
      description,
      reward,
      priority,
      timeGoal,
      timeLog: sessions.map((entry) => ({ minutes: entry.seconds / 60, comment: entry.comment })),
      subtasks: subtasks.map((subtask) => ({
        title: subtask.title,
        done: subtask.completedAt !== null,
        optional: subtask.optional,
      })),
      goalId,
    })
  }

  function handleTitleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // Enter (and the phone keyboard's Done/Return with enterKeyHint="done")
    // adds when the title is ready, same as the one-line box (TASK-4). The Add
    // button remains for when more fields were filled first.
    if (event.key !== 'Enter') return
    event.preventDefault()
    commit()
  }

  /**
   * The day goes with the shape it was picked for, as it does on a task
   * (`setRepeat`): a date belongs to a one-off, a start to a rule, so turning
   * one into the other starts again with no day. A rule swapped for another
   * keeps its day while the new rule can still take it (DUE-27).
   */
  function handleRepeatChange(next: RepeatDraft) {
    setDraft(next)
    const rule = toRepeat(next)
    const keeps = day === null || isPickable(pickableDaysFor(rule, now), day)
    if ((rule === null) !== (repeat === null) || !keeps) setDay(null)
  }

  /**
   * An hour hangs on a day (`setDueTime`), so a day taken away here takes the
   * hour with it rather than leaving it to be inherited by the next day picked.
   * A repeating task keeps its hour: its rule is still giving it days.
   */
  function handleDayChange(next: LocalDay | null) {
    setDay(next)
    if (next === null && repeat === null) setTime(null)
  }

  return (
    <BottomSheet label={label} onClose={onClose}>
      <div className="flex shrink-0 items-start gap-3 px-4 pb-3">
        <input
          ref={titleInput}
          type="text"
          name="task-title"
          value={title}
          onChange={(event) => { setTitle(event.target.value) }}
          onKeyDown={handleTitleKeyDown}
          placeholder={label}
          aria-label={label}
          autoComplete="off"
          enterKeyHint="done"
          className={titleBox}
        />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <SheetActions
          label={t({ en: `What "${namedFor}" has`, uk: `Що є в «${namedFor}»` })}
          actions={[
            {
              name: TASK_WORDS.date,
              detail: scheduleLabel,
              control: (
                <SchedulePicker
                  dueDate={day}
                  draft={draft}
                  now={now}
                  onChangeDay={handleDayChange}
                  dueTime={time}
                  onChangeTime={setTime}
                  onChangeRepeat={handleRepeatChange}
                  label={forTask(TASK_WORDS.schedule, namedFor)}
                  align="left"
                />
              ),
            },
            ...(listsOn
              ? [
                  {
                    name: TASK_WORDS.list,
                    control: (
                      <ListPicker
                        listId={listId}
                        lists={lists}
                        onChange={setListId}
                        label={forTask(TASK_WORDS.list, namedFor)}
                        align="left"
                      />
                    ),
                  },
                ]
              : []),
            ...(goalsOn
              ? [
                  {
                    name: TASK_WORDS.goal,
                    control: (
                      <GoalPicker
                        goalId={goalId}
                        goals={goals}
                        onChange={setGoalId}
                        label={forTask(TASK_WORDS.goal, namedFor)}
                        align="left"
                      />
                    ),
                  },
                ]
              : []),
            {
              name: TASK_WORDS.time,
              detail: timeLabel,
              control: (
                <TimePicker
                  goal={timeGoal}
                  sessions={sessions}
                  now={now}
                  onLog={(minutes, comment) => {
                    setSessions((current) => [
                      ...current,
                      {
                        id: crypto.randomUUID(),
                        seconds: minutes * 60,
                        loggedAt: now.toISOString(),
                        comment,
                      },
                    ])
                  }}
                  onRemove={(entryId) => {
                    setSessions((current) => current.filter((entry) => entry.id !== entryId))
                  }}
                  onChangeSession={(entryId, change) => {
                    setSessions((current) =>
                      current.map((entry) => (entry.id === entryId ? changedEntry(entry, change) : entry)),
                    )
                  }}
                  onChangeGoal={setTimeGoal}
                  label={forTask(TASK_WORDS.time, namedFor)}
                  align="left"
                />
              ),
            },
            ...(tagsOn
              ? [
                  {
                    name: TASK_WORDS.tags,
                    control: (
                      <TagPicker
                        tags={tags}
                        known={knownTags}
                        onAdd={(name) => {
                          if (tags.some((tag) => sameTag(tag, name))) return
                          setTags((current) => [...current, name])
                        }}
                        onRemove={(name) => {
                          setTags((current) => current.filter((tag) => !sameTag(tag, name)))
                        }}
                        label={forTask(TASK_WORDS.tags, namedFor)}
                        align="right"
                      />
                    ),
                  },
                ]
              : []),
            {
              name: TASK_WORDS.priority,
              detail: priority === DEFAULT_PRIORITY ? null : PRIORITY_WORDS[priority],
              control: (
                <PriorityPicker
                  priority={priority}
                  onChange={setPriority}
                  label={forTask(TASK_WORDS.priority, namedFor)}
                />
              ),
            },
            ...(rewardsOn
              ? [
                  {
                    name: TASK_WORDS.reward,
                    detail: reward === null ? null : describeReward(reward),
                    control: (
                      <RewardPicker
                        reward={reward}
                        startAt={defaultReward(repeat)}
                        hint={describeRewardHint(repeat)}
                        onChange={setReward}
                        label={forTask(TASK_WORDS.reward, namedFor)}
                        align="right"
                      />
                    ),
                  },
                ]
              : []),
          ]}
        />

        <div className="border-t border-neutral-200 px-4 py-1 dark:border-neutral-800">
          <SubtaskList
            subtasks={subtasks}
            repeat={repeat}
            now={now}
            taskTitle={namedFor}
            onAdd={(index, next) => {
              setSubtasks((current) => {
                const item = createSubtask(next, now)
                return [...current.slice(0, index), item, ...current.slice(index)]
              })
            }}
            onSetDone={(subtaskId, done) => {
              const at = now.toISOString()
              setSubtasks((current) =>
                current.map((subtask) =>
                  subtask.id === subtaskId
                    ? { ...subtask, completedAt: done ? at : null }
                    : subtask,
                ),
              )
            }}
            onSetOptional={(subtaskId, optional) => {
              setSubtasks((current) =>
                current.map((subtask) => (subtask.id === subtaskId ? { ...subtask, optional } : subtask)),
              )
            }}
            onRename={(subtaskId, next) => {
              setSubtasks((current) =>
                current.map((subtask) =>
                  subtask.id === subtaskId ? { ...subtask, title: next } : subtask,
                ),
              )
            }}
            onRemove={(subtaskId) => {
              setSubtasks((current) => current.filter((subtask) => subtask.id !== subtaskId))
            }}
            onMove={(subtaskId, targetId, placement) => {
              setSubtasks((current) => [...reorderSubtasks(current, subtaskId, targetId, placement)])
            }}
          />
        </div>

        <div className="border-t border-neutral-200 px-4 py-1.5 dark:border-neutral-800">
          <TaskDescription
            description={description}
            title={namedFor}
            tags={tags}
            knownTags={knownTags}
            onChange={setDescription}
            onAddTag={(name) => {
              if (tags.some((tag) => sameTag(tag, name))) return
              setTags((current) => [...current, name])
            }}
          />
        </div>

        <div className="border-t border-neutral-200 px-4 py-3 dark:border-neutral-800">
          <button
            type="button"
            onClick={commit}
            disabled={!canAdd}
            className="flex min-h-11 w-full items-center justify-center rounded-xl bg-blue-600 px-4 text-base font-medium text-white transition-colors hover:bg-blue-700 disabled:pointer-events-none disabled:opacity-40 dark:bg-blue-500 dark:hover:bg-blue-400"
          >
            {label}
          </button>
        </div>
      </div>
    </BottomSheet>
  )
}
