import { ORDER_STEP, toLocalDay, type Subtask, type Task, type TimeEntry } from '../core'
import { isRecord } from './plainData'

/**
 * The saved shape of a task, wherever it is saved. Bump this whenever that shape
 * changes, and add a step below: storing the version means old saved data can be
 * upgraded rather than silently breaking.
 */
export const SCHEMA_VERSION = 24

/** Version 23 had a single urgent mark: a task was urgent, or it was like any other. */
type TaskV23 = Omit<Task, 'priority'> & { readonly urgent: boolean }

/** Version 22 had no optional checklist items: every item had to be ticked. */
type SubtaskV22 = Omit<Subtask, 'optional'>
type TaskV22 = Omit<TaskV23, 'subtasks'> & { readonly subtasks: readonly SubtaskV22[] }

/** Version 21 could not set a task aside: every task not done or deleted was in play. */
type TaskV21 = Omit<TaskV22, 'inactive'>

/** Version 20 kept no put-off days: a task moved past the day it was due left no trace of it. */
type TaskV20 = Omit<TaskV21, 'putOffDays'>

/** Version 19 had no goals: a task served nothing beyond itself. */
type TaskV19 = Omit<TaskV20, 'goalId'>

/**
 * Version 18 had no comment on a session: time logged said how long and when,
 * never what it went on.
 */
type TimeEntryV18 = Omit<TimeEntry, 'comment'>
type TaskV18 = Omit<TaskV19, 'timeLog'> & { readonly timeLog: readonly TimeEntryV18[] }

/**
 * Version 17 had no hour to a task: it was due on a day and no time of day, so
 * nothing could come round at a moment and say so.
 */
type TaskV17 = Omit<TaskV18, 'dueTime'>

/**
 * Version 16 had no day for a rule to start on: a repeating task's occurrences
 * ran from the day it was written, and picking a date ended the rule instead.
 */
type TaskV16 = Omit<TaskV17, 'startDay'>

/**
 * Version 15 kept a session in whole minutes, so a timer run under a minute was
 * lost. Today's shape keeps it to the second: a minute is sixty of them.
 */
type TimeEntryV15 = Omit<TimeEntryV18, 'seconds'> & { readonly minutes: number }
type TaskV15 = Omit<TaskV16, 'timeLog'> & { readonly timeLog: readonly TimeEntryV15[] }

/**
 * Version 14 ranked urgency as low, medium or high (or none). Version 15 has a
 * single urgent mark: high becomes urgent, everything else does not.
 */
type TaskV14 = Omit<TaskV15, 'urgent'> & { readonly priority: 'low' | 'medium' | 'high' | null }

/** Version 13 had no priority and no urgent mark: a task was no more urgent than any other. */
type TaskV13 = Omit<TaskV14, 'priority'>

/** Version 12 had no skipping: an occurrence was done or missed, nothing between. */
type TaskV12 = Omit<TaskV13, 'skippedDays'>

/** Version 11 had no time goals: a task was done or not, however long it took. */
type TaskV11 = Omit<TaskV12, 'timeGoal' | 'timeLog'>

/** Version 10 had no lists: a task was filed nowhere, so every task was in the Inbox. */
type TaskV10 = Omit<TaskV11, 'listId'>

/** Version 9 had no rewards: finishing a task earned nothing. */
type TaskV9 = Omit<TaskV10, 'reward'>

/** Version 8 had no tags: a task belonged with no others. */
type TaskV8 = Omit<TaskV9, 'tags'>

/** Version 7 kept no history: a repeating task knew only the last time it was done. */
type TaskV7 = Omit<TaskV8, 'doneDays'>

/** Version 6 had no due dates: a one-off belonged to no day in particular. */
type TaskV6 = Omit<TaskV7, 'dueDate'>

/** Version 5 had no order of its own: a task's place was its place in the saved array. */
type TaskV5 = Omit<TaskV6, 'order'>

/** Version 4 had no checklists: a task was one thing, done or not. */
type TaskV4 = Omit<TaskV5, 'subtasks'>

/** Version 3 held only a title: there was nothing else to write about a task. */
type TaskV3 = Omit<TaskV4, 'description'>

/** Version 2 knew nothing about the trash: deleting a task dropped it outright. */
type TaskV2 = Omit<TaskV3, 'deletedAt'>

/** Version 1 knew nothing about repeating either: every task happened once. */
type TaskV1 = Omit<TaskV2, 'repeat'>

/** Urgent becomes high priority and everything else normal: nothing was ever marked low. */
function fromV23(task: TaskV23): Task {
  const { urgent, ...rest } = task
  return { ...rest, priority: urgent ? 'high' : 'normal' }
}

/** Every item had to be ticked before version 23, so none starts optional. */
function fromV22(task: TaskV22): Task {
  return fromV23({ ...task, subtasks: task.subtasks.map((subtask) => ({ ...subtask, optional: false })) })
}

/** Every task was in play before version 22, so none starts set aside. */
function fromV21(task: TaskV21): Task {
  return fromV22({ ...task, inactive: false })
}

/** Nothing remembers a task being put off before version 21, so none starts put off. */
function fromV20(task: TaskV20): Task {
  return fromV21({ ...task, putOffDays: [] })
}

function fromV19(task: TaskV19): Task {
  return fromV20({ ...task, goalId: null })
}

function fromV18(task: TaskV18): Task {
  return fromV19({ ...task, timeLog: task.timeLog.map((entry) => ({ ...entry, comment: null })) })
}

function fromV17(task: TaskV17): Task {
  return fromV18({ ...task, dueTime: null })
}

function fromV16(task: TaskV16): Task {
  return fromV17({ ...task, startDay: null })
}

function fromV15(task: TaskV15): Task {
  return fromV16({
    ...task,
    timeLog: task.timeLog.map(({ minutes, ...entry }) => ({ ...entry, seconds: minutes * 60 })),
  })
}

function fromV14(task: TaskV14): Task {
  const { priority, ...rest } = task
  return fromV15({ ...rest, urgent: priority === 'high' })
}

function fromV13(task: TaskV13): Task {
  return fromV14({ ...task, priority: null })
}

function fromV12(task: TaskV12): Task {
  return fromV13({ ...task, skippedDays: [] })
}

function fromV11(task: TaskV11): Task {
  return fromV12({ ...task, timeGoal: null, timeLog: [] })
}

function fromV10(task: TaskV10): Task {
  return fromV11({ ...task, listId: null })
}

function fromV9(task: TaskV9): Task {
  return fromV10({ ...task, reward: null })
}

function fromV8(task: TaskV8): Task {
  return fromV9({ ...task, tags: [] })
}

/**
 * The last completion is the one day of a repeating task's history anything
 * remembers, so its history starts there. A one-off has none to start.
 */
function fromV7(task: TaskV7): Task {
  const last = task.repeat === null ? null : task.completedAt
  return fromV8({ ...task, doneDays: last === null ? [] : [toLocalDay(new Date(last))] })
}

function fromV6(task: TaskV6): Task {
  return fromV7({ ...task, dueDate: null })
}

/** The saved array was already in list order, so each task keeps the place it had. */
function fromV5(task: TaskV5, index: number): Task {
  return fromV6({ ...task, order: index * ORDER_STEP })
}

/**
 * Upgrades chain, so each step only has to know about the one shape it adds.
 * The index rides along for the one step that needs it.
 */
function fromV4(task: TaskV4, index: number): Task {
  return fromV5({ ...task, subtasks: [] }, index)
}

function fromV3(task: TaskV3, index: number): Task {
  return fromV4({ ...task, description: '' }, index)
}

function fromV2(task: TaskV2, index: number): Task {
  return fromV3({ ...task, deletedAt: null }, index)
}

function fromV1(task: TaskV1, index: number): Task {
  return fromV2({ ...task, repeat: null }, index)
}

/**
 * Returns tasks saved at `version` in today's shape, or null if the data can't be
 * trusted. They are passed in list order: shapes older than version 6 took a
 * task's place from where it sat.
 */
export function migrateTasks(version: unknown, tasks: unknown): Task[] | null {
  if (!Array.isArray(tasks)) {
    return null
  }

  switch (version) {
    case 1:
      return (tasks as TaskV1[]).map(fromV1)
    case 2:
      return (tasks as TaskV2[]).map(fromV2)
    case 3:
      return (tasks as TaskV3[]).map(fromV3)
    case 4:
      return (tasks as TaskV4[]).map(fromV4)
    case 5:
      return (tasks as TaskV5[]).map(fromV5)
    case 6:
      return (tasks as TaskV6[]).map(fromV6)
    case 7:
      return (tasks as TaskV7[]).map(fromV7)
    case 8:
      return (tasks as TaskV8[]).map(fromV8)
    case 9:
      return (tasks as TaskV9[]).map(fromV9)
    case 10:
      return (tasks as TaskV10[]).map(fromV10)
    case 11:
      return (tasks as TaskV11[]).map(fromV11)
    case 12:
      return (tasks as TaskV12[]).map(fromV12)
    case 13:
      return (tasks as TaskV13[]).map(fromV13)
    case 14:
      return (tasks as TaskV14[]).map(fromV14)
    case 15:
      return (tasks as TaskV15[]).map(fromV15)
    case 16:
      return (tasks as TaskV16[]).map(fromV16)
    case 17:
      return (tasks as TaskV17[]).map(fromV17)
    case 18:
      return (tasks as TaskV18[]).map(fromV18)
    case 19:
      return (tasks as TaskV19[]).map(fromV19)
    case 20:
      return (tasks as TaskV20[]).map(fromV20)
    case 21:
      return (tasks as TaskV21[]).map(fromV21)
    case 22:
      return (tasks as TaskV22[]).map(fromV22)
    case 23:
      return (tasks as TaskV23[]).map(fromV23)
    case SCHEMA_VERSION:
      return tasks as Task[]
    default:
      return null
  }
}

/** One task, under the version of the shape it was saved in: a record in the account, or in a backup. */
export interface StoredTask {
  version: number
  task: Task
}

export function toStoredTask(task: Task): StoredTask {
  return { version: SCHEMA_VERSION, task }
}

/**
 * A saved task in today's shape, or null when it can't be trusted — an unknown
 * version, or no task with an id to file it under. Anything past the id is
 * trusted to be what its version says, as the app wrote it.
 */
export function readStoredTask(data: unknown): Task | null {
  if (!isRecord(data) || !isRecord(data.task) || typeof data.task.id !== 'string' || data.task.id === '') return null

  return migrateTasks(data.version, [data.task])?.[0] ?? null
}
