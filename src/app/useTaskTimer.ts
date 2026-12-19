import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  elapsedSeconds,
  isGoalExceeded,
  MAX_SESSION_SECONDS,
  type CategoryId,
  type TaskId,
} from '../core'
import {
  TASK_TIMER_IDLE,
  type TaskTimerRepository,
  type TaskTimerState,
  type TimerTarget,
} from '../storage/taskTimerRepository'
import { askToNotify, notifyBrowser } from './browserNotification'
import { describeGoalReached } from './notificationLabels'
import { t } from './language'

export type TaskTimerInfo = {
  readonly title: string
  /** Minutes, or null for no goal. */
  readonly goal: number | null
  /** Seconds already logged that count for the occurrence in play. */
  readonly spentSeconds: number
}

export type GoalNotice = {
  /** The task whose goal was reached, for the Notifications page to open it (NOTIF-4). */
  readonly taskId: TaskId
  readonly title: string
}

export type TaskTimer = {
  readonly state: TaskTimerState
  /** Wall clock for live elapsed while a timer is running. */
  readonly clock: Date
  readonly start: (taskId: TaskId) => void
  /** Starts the timer on a Balance category, with no task behind it (BAL-21). */
  readonly startCategory: (categoryId: CategoryId) => void
  /** Stops the run and logs it, with what it went on or null for nothing said (TIME-23). */
  readonly stop: (comment: string | null) => void
  readonly isRunningFor: (taskId: TaskId) => boolean
  readonly goalNotice: GoalNotice | null
  readonly dismissGoalNotice: () => void
}

/** A task with a goal is one that will want to say so; ask before it does. */
function requestNotificationIfNeeded(goal: number | null): void {
  if (goal === null) return
  void askToNotify()
}

/** Where a finished run goes: onto the task, or straight to the category. */
export interface TimerLogs {
  readonly task: (taskId: TaskId, seconds: number, comment: string | null) => void
  readonly category: (categoryId: CategoryId, seconds: number, comment: string | null) => void
}

function finishRun(
  running: Extract<TaskTimerState, { status: 'running' }>,
  now: Date,
  logs: TimerLogs,
  comment: string | null,
): void {
  const seconds = Math.min(elapsedSeconds(running.startedAt, now), MAX_SESSION_SECONDS)
  if (seconds < 1) return
  if (running.kind === 'task') logs.task(running.taskId, seconds, comment)
  else logs.category(running.categoryId, seconds, comment)
}

/** Whether the timer is running on just this. */
function isOn(state: TaskTimerState, target: TimerTarget): boolean {
  if (state.status !== 'running') return false
  return target.kind === 'task'
    ? state.kind === 'task' && state.taskId === target.taskId
    : state.kind === 'category' && state.categoryId === target.categoryId
}

/**
 * One running timer on this device: start/stop against a task or a Balance
 * category, persist across refresh, log the run to the second on stop, and
 * notice once when a task's run reaches its time goal. Starting on anything
 * else stops and logs the run before it (TIME-16).
 */
export function useTaskTimer(
  repository: TaskTimerRepository,
  describe: (taskId: TaskId) => TaskTimerInfo | null,
  logs: TimerLogs,
): TaskTimer {
  const [state, setState] = useState<TaskTimerState>(() => repository.load())
  const [clock, setClock] = useState(() => new Date())
  const [goalNotice, setGoalNotice] = useState<GoalNotice | null>(null)
  // The timer as the last start or stop left it, so two in one go — stopping one
  // task's run by starting another's — each see the one before.
  const stateRef = useRef(state)
  // The latest of what the screen passed, for start and stop to call: they are
  // handed out once, and must not see the tasks as they were when they were.
  const describeRef = useRef(describe)
  const logsRef = useRef(logs)
  useLayoutEffect(() => {
    describeRef.current = describe
    logsRef.current = logs
  })

  useEffect(() => {
    if (state.status !== 'running') return
    const id = window.setInterval(() => { setClock(new Date()) }, 1000)
    return () => { window.clearInterval(id) }
  }, [state.status])

  const persist = useCallback(
    (next: TaskTimerState) => {
      stateRef.current = next
      setState(next)
      repository.save(next)
    },
    [repository],
  )

  // A tick that has reached the goal fires the notice once for this run.
  useEffect(() => {
    if (state.status !== 'running' || state.kind !== 'task' || state.goalNotified) return
    const info = describeRef.current(state.taskId)
    if (info === null || info.goal === null) return
    const seconds = elapsedSeconds(state.startedAt, clock)
    if (!isGoalExceeded({ spentSeconds: info.spentSeconds, elapsedSeconds: seconds, goal: info.goal })) return

    const next: TaskTimerState = { ...state, goalNotified: true }
    persist(next)
    setGoalNotice({ taskId: state.taskId, title: info.title })
    notifyBrowser(t({ en: 'Time goal reached', uk: 'Ціль за часом досягнуто' }), describeGoalReached(info.title))
  }, [state, clock, persist])

  const stop = useCallback((comment: string | null) => {
    const current = stateRef.current
    if (current.status !== 'running') return
    finishRun(current, new Date(), logsRef.current, comment)
    persist(TASK_TIMER_IDLE)
  }, [persist])

  /** Puts the timer on something else, logging the run it was on. */
  const begin = useCallback(
    (target: TimerTarget, goalNotified: boolean) => {
      const now = new Date()
      const current = stateRef.current
      if (current.status === 'running') finishRun(current, now, logsRef.current, null)
      persist({ status: 'running', ...target, startedAt: now.toISOString(), goalNotified })
      setClock(now)
    },
    [persist],
  )

  const start = useCallback(
    (taskId: TaskId) => {
      if (isOn(stateRef.current, { kind: 'task', taskId })) return
      const info = describeRef.current(taskId)
      requestNotificationIfNeeded(info?.goal ?? null)
      const alreadyExceeded =
        info !== null &&
        isGoalExceeded({ spentSeconds: info.spentSeconds, elapsedSeconds: 0, goal: info.goal })
      begin({ kind: 'task', taskId }, alreadyExceeded)
      if (alreadyExceeded && info !== null) {
        setGoalNotice({ taskId, title: info.title })
        notifyBrowser(t({ en: 'Time goal reached', uk: 'Ціль за часом досягнуто' }), describeGoalReached(info.title))
      }
    },
    [begin],
  )

  const startCategory = useCallback(
    (categoryId: CategoryId) => {
      const target: TimerTarget = { kind: 'category', categoryId }
      if (!isOn(stateRef.current, target)) begin(target, false)
    },
    [begin],
  )

  const isRunningFor = useCallback((taskId: TaskId) => isOn(state, { kind: 'task', taskId }), [state])

  const dismissGoalNotice = useCallback(() => { setGoalNotice(null) }, [])

  return {
    state,
    clock: state.status === 'running' ? clock : new Date(0),
    start,
    startCategory,
    stop,
    isRunningFor,
    goalNotice,
    dismissGoalNotice,
  }
}
