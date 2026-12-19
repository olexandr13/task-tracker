import type { ReactNode } from 'react'
import {
  DEFAULT_PRIORITY,
  canSkipOccurrence,
  currentEntries,
  defaultReward,
  dueDay,
  hasOpenSubtasks,
  isChecklistThrough,
  isComplete,
  isHabit,
  isOverdue,
  isSkippedToday,
  isTimeGoalReached,
  pickableDays,
  restsOf,
  restsToSpend,
  sessionSeconds,
  skipOccurrence,
  skipCost as costOfSkip,
  wholeMinutes,
  type List,
  type LocalDay,
  type LocalTime,
  type Task,
} from '../../core'
import { describeSkipEffect, describeSkipHint, noDayNote, restsToday, type SkipChoice } from '../dateChoices'
import type { RepeatDraft } from '../repeatDraft'
import { useRefusal } from '../useRefusal'
import { describeTimeProgress } from '../durationLabels'
import { describeDueDate, describePutOff, describeTimeOfDay } from '../dueLabels'
import { describeRepeatBriefly } from '../repeatLabels'
import { useFeatureOn } from '../features'
import { useKnownGoals } from '../goals'
import { describeNoRest } from '../habitLabels'
import { useRestLimit } from '../habitRests'
import { describeReward, describeRewardHint, describeSkipCost } from '../rewardLabels'
import {
  controlOff,
  deleteAction,
  rowControlLabel,
} from '../rowControls'
import { BottomSheet } from './BottomSheet'
import { CompletionBox } from './CompletionBox'
import { CompletionRefusal } from './CompletionRefusal'
import { DuplicateIcon } from './DuplicateIcon'
import { GoalPicker } from './GoalPicker'
import { ListPicker } from './ListPicker'
import { RestRefusal } from './RestRefusal'
import { RewardPicker } from './RewardPicker'
import { SchedulePicker } from './SchedulePicker'
import { SheetActions } from './SheetActions'
import { SkipIcon } from './SkipIcon'
import { SubtaskList } from './SubtaskList'
import { TagPicker } from './TagPicker'
import { TaskDescription } from './TaskDescription'
import { TimePicker } from './TimePicker'
import { TrashIcon } from './TrashIcon'
import { PriorityPicker } from './PriorityPicker'
import { InactiveToggle } from './InactiveToggle'
import type { TaskActions } from '../taskActions'
import type { TaskTimer } from '../useTaskTimer'
import { t } from '../language'
import { forTask, PRIORITY_WORDS, TASK_WORDS } from '../taskLabels'

/**
 * The sheet's Skip while today is skipped: pressed, in the same soft yellow as
 * the box beside it at the head of the sheet (HAB-31), so the button and the box
 * say the same thing.
 */
const skippedAction =
  'bg-yellow-500/10 text-yellow-700 transition-colors hover:bg-yellow-500/15 active:bg-yellow-500/15 dark:bg-yellow-400/10 dark:text-yellow-300 dark:hover:bg-yellow-400/15 dark:active:bg-yellow-400/15'

interface TaskSheetProps {
  task: Task
  now: Date
  knownTags: readonly string[]
  lists: readonly List[]
  draft: RepeatDraft
  /** The title, already the box or the words that open it. */
  title: ReactNode
  onClose: () => void
  /** What can be done to the task; a day and a rule go through the two below, which keep the row's draft in step. */
  actions: TaskActions
  onChangeDay: (day: LocalDay | null) => void
  /** The hour picked, or taken away: the task is due at it on the day it falls on (DUE-19). */
  onChangeTime: (time: LocalTime | null) => void
  onChangeRepeat: (draft: RepeatDraft) => void
  /** The screen's timer, when one is offered for logging time by running a clock. */
  timer?: Pick<TaskTimer, 'clock' | 'start' | 'stop' | 'isRunningFor' | 'state'>
  /** The time panel opens over the sheet: gone to from the running timer's chip (TIME-20). */
  openTime?: boolean
}

/**
 * A phone's look at a task: the title to edit, what the task holds, and the
 * buttons that act on it, in a sheet over the bar.
 */
export function TaskSheet({
  task,
  now,
  knownTags,
  lists,
  draft,
  title,
  onClose,
  actions,
  onChangeDay,
  onChangeTime,
  onChangeRepeat,
  timer,
  openTime = false,
}: TaskSheetProps) {
  // No row for a list, a goal, the tags or a reward while its feature is switched off on Settings (FEAT-3).
  const listsOn = useFeatureOn('lists')
  const goalsOn = useFeatureOn('goals')
  const goals = useKnownGoals()
  const tagsOn = useFeatureOn('tags')
  const rewardsOn = useFeatureOn('rewards')
  const done = isComplete(task, now)
  const timeReady = !done && isTimeGoalReached(task, now)
  // Every part ticked, task still not: the box offers the same green invitation
  // a reached time goal does (CHK-32), just for a different reason.
  const subtasksReady = !done && isChecklistThrough(task, now)
  const ready = timeReady ? 'time' : subtasksReady ? 'subtasks' : undefined
  const overdue = isOverdue(task, now)
  const putOff = describePutOff(task, now)
  const sessions = currentEntries(task.timeLog, task.repeat, now)
  const timerRunning = timer?.isRunningFor(task.id) ?? false
  const timerStartedAt =
    timerRunning && timer !== undefined && timer.state.status === 'running'
      ? timer.state.startedAt
      : null
  // Which days can be picked for it now (DUE-27): none once done, and a habit only before its first day.
  const pickable = pickableDays(task, now)
  const skipTo = canSkipOccurrence(task, now) ? dueDay(skipOccurrence(task, now), now) : null
  // What skipping a habit costs, said on its Skip before it is pressed (HAB-34) —
  // nothing while a rest pays for it (HAB-36), and nothing said while Rewards is
  // off, which shows no points anywhere (FEAT-3) — or the rest it would spend.
  const rests = useRestLimit()
  const skipCost = rewardsOn ? costOfSkip(task, rests, now) : 0
  const restsLeft = restsToSpend(task, rests, now) ?? undefined
  // What a skip turned down says (HAB-38): only a habit, and only while rests are limited.
  const noRest =
    skipTo !== null && rests !== null && isHabit(task) ? describeNoRest(restsOf(task, rests, now).nextIn) : undefined
  const skip: SkipChoice | undefined =
    skipTo === null
      ? undefined
      : { to: skipTo, cost: skipCost, rests: restsLeft, noRest, onSkip: () => actions.skip(task.id) }
  const skipEffect = skip === undefined ? null : describeSkipEffect(skip)
  // The foot's Skip turned down: it shakes, and the words go over the row it is in.
  const restRefusal = useRefusal()
  // Today passed over and not done after all: the foot's Skip reads as pressed and takes it back (HAB-31).
  const skippedToday = !done && isSkippedToday(task, now)
  // The sheet holds the checklist itself, so a refused tick and the parts it is
  // waiting on are on screen together (CHK-11).
  const { refused, refuse } = useRefusal()
  const blocked = !done && hasOpenSubtasks(task, now)

  // What the icons hold, spelled out under them (UI-63). A repeating task's days
  // come from its rule, so the rule is what is said, and the hour rides with
  // whichever of the two that is (DUE-19) — under the icon it sits on a line of
  // its own, which says "at" without the word. The list and the tags are spelled
  // out nowhere here (UI-63): their icons and panels say it in the width they have.
  const due = dueDay(task, now)
  const scheduleWords =
    task.repeat !== null ? describeRepeatBriefly(task.repeat) : due === null ? null : describeDueDate(due, now)
  const scheduleLabel =
    scheduleWords === null
      ? null
      : task.dueTime === null
        ? scheduleWords
        : `${scheduleWords} ${describeTimeOfDay(task.dueTime)}`
  const spent = wholeMinutes(sessionSeconds(sessions))
  const timeLabel = task.timeGoal === null && spent === 0 ? null : describeTimeProgress(spent, task.timeGoal)

  return (
    <BottomSheet label={t({ en: `Details of "${task.title}"`, uk: `Деталі «${task.title}»` })} onClose={onClose}>
      {/* The head alone shakes, not the sheet around it: a sheet that moved would
          read as being dismissed rather than as a tick turned down (CHK-11). */}
      <div
        className={`flex shrink-0 items-start gap-3 px-4 pb-3${refused ? ' refusal-shake' : ''}`}
      >
        <CompletionBox
          title={task.title}
          done={done}
          ready={ready}
          skipped={skippedToday}
          blocked={blocked}
          onBlocked={refuse}
          onComplete={() => { actions.complete(task.id) }}
          onUncomplete={() => { actions.uncomplete(task.id) }}
          // Level with the title's first line, however many lines it runs to.
          className="mt-1.5"
        />
        <div className="flex min-h-8 min-w-0 flex-1 items-start py-0.5">{title}</div>
      </div>

      {/* Under the title, where the box's own column ends, as it is on a row. */}
      {refused && <CompletionRefusal className="shrink-0 px-4 pb-3 pl-12" />}
      {/* The row's mark in words (DUE-29): a phone has no tooltip to say them. */}
      {putOff !== null && (
        <p className="shrink-0 px-4 pb-3 pl-12 text-sm text-orange-700 dark:text-orange-300">{putOff.detail}</p>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <SheetActions
          label={t({ en: `What "${task.title}" has`, uk: `Що є в «${task.title}»` })}
          actions={[
            {
              name: TASK_WORDS.date,
              detail: scheduleLabel,
              control: (
                <SchedulePicker
                  dueDate={due}
                  pickable={pickable}
                  noDay={noDayNote(task, pickable, now)}
                  draft={draft}
                  now={now}
                  overdue={overdue}
                  onChangeDay={onChangeDay}
                  dueTime={task.dueTime}
                  onChangeTime={onChangeTime}
                  onChangeRepeat={onChangeRepeat}
                  skip={skip}
                  unskip={restsToday(task, now) ? () => { actions.unskip(task.id) } : undefined}
                  label={forTask(TASK_WORDS.schedule, task.title)}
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
                        listId={task.listId}
                        lists={lists}
                        onChange={(listId) => { actions.changeList(task.id, listId) }}
                        label={forTask(TASK_WORDS.list, task.title)}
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
                        goalId={task.goalId}
                        goals={goals}
                        onChange={(goalId) => { actions.changeGoal(task.id, goalId) }}
                        label={forTask(TASK_WORDS.goal, task.title)}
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
                  goal={task.timeGoal}
                  sessions={sessions}
                  now={now}
                  onLog={(minutes, comment) => { actions.logTime(task.id, minutes, comment) }}
                  onRemove={(entryId) => { actions.removeTimeEntry(task.id, entryId) }}
                  onChangeSession={(entryId, change) => { actions.changeTimeEntry(task.id, entryId, change) }}
                  onChangeGoal={(minutes) => { actions.changeTimeGoal(task.id, minutes) }}
                  label={forTask(TASK_WORDS.time, task.title)}
                  align="left"
                  startOpen={openTime}
                  timer={
                    timer === undefined
                      ? undefined
                      : {
                          running: timerRunning,
                          startedAt: timerStartedAt,
                          clock: timer.clock,
                          onStart: () => { timer.start(task.id) },
                          onStop: (comment) => { timer.stop(comment) },
                        }
                  }
                />
              ),
            },
            ...(tagsOn
              ? [
                  {
                    name: TASK_WORDS.tags,
                    control: (
                      <TagPicker
                        tags={task.tags}
                        known={knownTags}
                        onAdd={(name) => { actions.addTag(task.id, name) }}
                        onRemove={(name) => { actions.removeTag(task.id, name) }}
                        label={forTask(TASK_WORDS.tags, task.title)}
                        align="right"
                      />
                    ),
                  },
                ]
              : []),
            {
              name: TASK_WORDS.priority,
              detail: task.priority === DEFAULT_PRIORITY ? null : PRIORITY_WORDS[task.priority],
              control: (
                <PriorityPicker
                  priority={task.priority}
                  onChange={(next) => { actions.changePriority(task.id, next) }}
                  label={forTask(TASK_WORDS.priority, task.title)}
                />
              ),
            },
            {
              name: TASK_WORDS.inactive,
              detail: task.inactive ? TASK_WORDS.inactive : null,
              control: (
                <InactiveToggle
                  inactive={task.inactive}
                  onChange={(next) => { actions.changeInactive(task.id, next) }}
                  label={forTask(TASK_WORDS.inactive, task.title)}
                />
              ),
            },
            ...(rewardsOn
              ? [
                  {
                    name: TASK_WORDS.reward,
                    detail: task.reward === null ? null : describeReward(task.reward),
                    control: (
                      <RewardPicker
                        reward={task.reward}
                        startAt={defaultReward(task.repeat)}
                        hint={describeRewardHint(task.repeat)}
                        onChange={(reward) => { actions.changeReward(task.id, reward) }}
                        label={forTask(TASK_WORDS.reward, task.title)}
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
            subtasks={task.subtasks}
            repeat={task.repeat}
            now={now}
            taskTitle={task.title}
            onAdd={(index, next) => { actions.addSubtask(task.id, index, next) }}
            onSetDone={(subtaskId, next) => { actions.setSubtaskDone(task.id, subtaskId, next) }}
            onSetOptional={(subtaskId, optional) => { actions.setSubtaskOptional(task.id, subtaskId, optional) }}
            onRename={(subtaskId, next) => { actions.renameSubtask(task.id, subtaskId, next) }}
            onRemove={(subtaskId) => { actions.removeSubtask(task.id, subtaskId) }}
            onMove={(subtaskId, targetId, placement) => { actions.moveSubtask(task.id, subtaskId, targetId, placement) }}
          />
        </div>

        <div className="border-t border-neutral-200 px-4 py-1.5 dark:border-neutral-800">
          <TaskDescription
            description={task.description}
            title={task.title}
            tags={task.tags}
            knownTags={knownTags}
            onChange={(description) => { actions.changeDescription(task.id, description) }}
            onAddTag={(name) => { actions.addTag(task.id, name) }}
          />
        </div>

        <div className="border-t border-neutral-200 dark:border-neutral-800">
          {/* Over the row rather than under it, so the words stay on screen with the button
              when the row is at the very bottom of the sheet (HAB-38). */}
          {restRefusal.refused && noRest !== undefined && <RestRefusal note={noRest} className="px-4 pt-2 text-center" />}
          <div className="flex items-center justify-between gap-2 px-4 py-2">
            <button
              type="button"
              onClick={() => { actions.duplicate(task.id) }}
              className={`${rowControlLabel} min-h-12 md:min-h-11 ${controlOff}`}
            >
              <DuplicateIcon />
              {TASK_WORDS.duplicate}
            </button>

            {/* The occurrence passed over (RPT-34), or today's skip taken back — where a habit
                rests for the day (HAB-31). Nothing while there is no occurrence to skip. */}
            {skippedToday ? (
              <button
                type="button"
                onClick={() => { actions.unskip(task.id) }}
                aria-pressed
                aria-label={t({ en: `Skipped "${task.title}" today`, uk: `«${task.title}» пропущено сьогодні` })}
                title={t({ en: 'Skipped today · press to take it back', uk: 'Пропущено сьогодні · натисніть, щоб скасувати' })}
                className={`${rowControlLabel} min-h-12 md:min-h-11 ${skippedAction}`}
              >
                <SkipIcon />
                {TASK_WORDS.skipped}
              </button>
            ) : skipTo !== null ? (
              <button
                type="button"
                onClick={() => {
                  if (actions.skip(task.id) === 'noRest') restRefusal.refuse()
                }}
                aria-pressed={false}
                aria-label={
                  skipEffect === null
                    ? t({ en: `Skip "${task.title}"`, uk: `Пропустити «${task.title}»` })
                    : t({ en: `Skip "${task.title}". ${skipEffect}`, uk: `Пропустити «${task.title}». ${skipEffect}` })
                }
                title={skip === undefined ? undefined : describeSkipHint(skip, now)}
                className={`${rowControlLabel} min-h-12 md:min-h-11 ${controlOff}${restRefusal.refused ? ' refusal-shake' : ''}`}
              >
                <SkipIcon />
                {TASK_WORDS.skip}
                {skipCost > 0 && (
                  <span aria-hidden className="text-rose-600/80 tabular-nums dark:text-rose-400/80">
                    {describeSkipCost(skipCost)}
                  </span>
                )}
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => { actions.remove(task.id) }}
              aria-label={t({ en: `Delete "${task.title}"`, uk: `Видалити «${task.title}»` })}
              className={`${rowControlLabel} min-h-12 md:min-h-11 ${deleteAction}`}
            >
              <TrashIcon />
              {TASK_WORDS.delete}
            </button>
          </div>
        </div>
      </div>
    </BottomSheet>
  )
}
