/**
 * What the assistant may do to the tasks (AI-15): change one — its title,
 * description, day, hour, urgency, tags, whether it is done — add one, or put
 * one in the trash. It asks by calling a tool (`ASSISTANT_TOOLS`) with a task
 * named by the id it was shown in the brief (`assistantTaskRefs`); the call is
 * read and made here, over plain tasks, so what it can do and what it is
 * refused is decided in one place and read in a test.
 *
 * What an answer changed is kept with it (`AssistantEdits`): each task as it
 * was before and as the answer left it, so **Undo** puts back exactly what was
 * there (AI-16) — and is offered only while nothing has touched those tasks
 * since, so it never takes back a change made after.
 */

import { isLocalDay, isLocalTime, type LocalDay, type LocalTime } from './day'
import { appendTask } from './order'
import { setReward } from './reward'
import { addTag, removeTag, sameTag } from './tag'
import {
  completeTask,
  createTask,
  deleteTask,
  isComplete,
  renameTask,
  scheduleOn,
  setDescription,
  setDueTime,
  uncompleteTask,
  type Task,
  type TaskId,
} from './task'
import { setInactive } from './inactive'
import { liveTasks } from './trash'
import { isPriority, PRIORITIES, setPriority } from './priority'

/** A tool the model may call: its name, what it is for, and its arguments as an OpenAPI schema. */
export interface AssistantTool {
  readonly name: string
  readonly description: string
  readonly parameters: Readonly<Record<string, unknown>>
}

/** A call the model made: a tool's name and the arguments it gave. */
export interface AssistantCall {
  readonly name: string
  readonly args: Readonly<Record<string, unknown>>
}

/** What a call came to, told back to the model. */
export type AssistantCallResult = Readonly<Record<string, unknown>>

/** What one edit was, for the card under the answer (AI-16). */
export type AssistantEditKind =
  | 'created'
  | 'title'
  | 'description'
  | 'day'
  | 'time'
  | 'priority'
  /** Only in answers from before there were priorities, when a task was urgent or not. */
  | 'urgent'
  | 'inactive'
  | 'tagged'
  | 'untagged'
  | 'completed'
  | 'reopened'
  | 'deleted'

export interface AssistantEdit {
  readonly kind: AssistantEditKind
  readonly taskId: TaskId
  /** The task's title once the edit is made: as it was, for one deleted. */
  readonly title: string
  /**
   * What it was set to: the day, the hour, the tag, the new title, the
   * priority, `'yes'` or `'no'` for urgent and inactive; null for a day or an hour taken away, and for the rest.
   */
  readonly value: string | null
}

/** Everything one answer changed (AI-16). */
export interface AssistantEdits {
  readonly edits: readonly AssistantEdit[]
  /** Each task changed, as it was before the answer's first edit to it; none for one it created. */
  readonly before: readonly Task[]
  /** Each task changed or created, as the answer left it. */
  readonly after: readonly Task[]
  /** ISO 8601: when **Undo** was pressed, or null while it was not. */
  readonly undoneAt: string | null
}

/** What a run of calls came to: the tasks after, what to tell the model, and the edits made. */
export interface AssistantRun {
  readonly tasks: Task[]
  readonly results: AssistantCallResult[]
  readonly edits: AssistantEdit[]
}

export interface AssistantRunOptions {
  readonly now?: Date
  /** Every tag there is, so one the model names keeps the spelling it has (TAG-4). */
  readonly tags?: readonly string[]
  /** What a task the model adds is worth, as one added by hand is (RWD-45). */
  readonly reward?: number | null
}

/** The shortest a task's id is shown as: long enough never to be mistaken for another. */
const REF_LENGTH = 8

const TASK_ID = { type: 'string', description: 'The id shown in [brackets] before the task in the data.' } as const
const DAY = {
  type: 'string',
  description: 'A day as YYYY-MM-DD, or an empty string to take the day away.',
} as const
const TIME = {
  type: 'string',
  description: 'A time of day as HH:MM, 24-hour, or an empty string to take it away. The task needs a day for it.',
} as const
const PRIORITY = { type: 'string', enum: PRIORITIES } as const
const TAGS = { type: 'array', items: { type: 'string' } } as const

/**
 * The tools the model is given (AI-15): one to change a task, one to add one,
 * one to delete one. Each change to a task is a field of `update_task`, so one
 * call can move a task and change its priority at once.
 */
export const ASSISTANT_TOOLS: readonly AssistantTool[] = [
  {
    name: 'update_task',
    description:
      "Changes one of the owner's tasks. Give only the fields to change; leave the rest out. Answers with what changed and anything refused.",
    parameters: {
      type: 'object',
      properties: {
        task_id: TASK_ID,
        title: { type: 'string', description: 'A new title.' },
        description: { type: 'string', description: 'A new description, replacing the old one; an empty string clears it.' },
        day: { ...DAY, description: `The day the task is due. ${DAY.description}` },
        time: { ...TIME, description: `The hour the task is due. ${TIME.description}` },
        priority: { ...PRIORITY, description: 'How much the task matters.' },
        inactive: { type: 'boolean', description: 'true sets the task aside as inactive, kept but asking nothing of any day; false makes it active again.' },
        add_tags: { ...TAGS, description: 'Tags to put on the task, without #.' },
        remove_tags: { ...TAGS, description: 'Tags to take off the task.' },
        done: { type: 'boolean', description: 'true ticks the task off, false reopens it.' },
      },
      required: ['task_id'],
    },
  },
  {
    name: 'create_task',
    description: 'Adds a new task to the Inbox. Answers with the new task id.',
    parameters: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'The title.' },
        description: { type: 'string', description: 'A description, if any.' },
        day: { ...DAY, description: 'The day it is due as YYYY-MM-DD, if any.' },
        time: { ...TIME, description: 'The hour it is due as HH:MM, if any. Needs a day.' },
        priority: { ...PRIORITY, description: 'How much it matters; normal when left out.' },
        tags: { ...TAGS, description: 'Tags to put on it, without #.' },
      },
      required: ['title'],
    },
  },
  {
    name: 'delete_task',
    description: "Moves one of the owner's tasks to the trash, where it can be restored for a while.",
    parameters: { type: 'object', properties: { task_id: TASK_ID }, required: ['task_id'] },
  },
]

/** What the model is told about changing tasks, after what it is for (AI-15). */
export const ASSISTANT_EDIT_INSTRUCTIONS = [
  "You can change the owner's tasks with the tools update_task, create_task and delete_task.",
  'Change tasks only when the owner asks you to or agrees to a change you offered; never on your own initiative. When unsure what they mean, ask first.',
  'Name a task by the id in [brackets] before it in the data. A day is YYYY-MM-DD, a time HH:MM.',
  'The ids are for the tools only: never write them in your answer; name a task by its title.',
  'After changing tasks, say in a sentence or two what you did; the app shows the changes, with a way to undo them, under your answer.',
  'If a change is refused, say why in plain words.',
].join('\n')

/**
 * The id each task is shown by in the brief: its first eight characters, more
 * where another task's id starts the same, so a ref names one task only.
 */
export function assistantTaskRefs(tasks: readonly Task[]): Map<TaskId, string> {
  const ids = [...new Set(tasks.map((task) => task.id))].sort()
  const refs = new Map<TaskId, string>()
  ids.forEach((id, index) => {
    const shared = Math.max(sharedLength(id, ids[index - 1]), sharedLength(id, ids[index + 1]))
    refs.set(id, id.slice(0, Math.max(REF_LENGTH, shared + 1)))
  })
  return refs
}

function sharedLength(a: string, b: string | undefined): number {
  if (b === undefined) return 0
  let length = 0
  while (length < a.length && a[length] === b[length]) length += 1
  return length
}

/** The task out of the trash a ref names: its whole id, or the start of only one. */
function findTask(live: readonly Task[], ref: unknown): Task | string {
  if (typeof ref !== 'string' || ref.trim() === '') return 'No task_id given.'
  const bare = ref.trim().replace(/^\[|\]$/gu, '')
  const exact = live.find((task) => task.id === bare)
  if (exact !== undefined) return exact
  const matches = bare.length >= REF_LENGTH ? live.filter((task) => task.id.startsWith(bare)) : []
  if (matches.length === 1 && matches[0] !== undefined) return matches[0]
  return matches.length > 1 ? `More than one task has an id starting ${bare}.` : `No task has the id ${bare}.`
}

/**
 * Makes the model's calls over `tasks`, one after another, each on the tasks
 * the one before left. A call that names no task, or a field that cannot be
 * set, is refused, and the model told why; the rest of the call still goes.
 */
export function runAssistantCalls(
  tasks: readonly Task[],
  calls: readonly AssistantCall[],
  options: AssistantRunOptions = {},
): AssistantRun {
  let current: Task[] = [...tasks]
  const results: AssistantCallResult[] = []
  const edits: AssistantEdit[] = []

  for (const call of calls) {
    const outcome = runCall(current, call, options)
    current = outcome.tasks
    results.push(outcome.result)
    edits.push(...outcome.edits)
  }

  return { tasks: current, results, edits }
}

interface CallOutcome {
  readonly tasks: Task[]
  readonly result: AssistantCallResult
  readonly edits: AssistantEdit[]
}

function runCall(tasks: Task[], call: AssistantCall, options: AssistantRunOptions): CallOutcome {
  switch (call.name) {
    case 'update_task':
      return updateTask(tasks, call.args, options)
    case 'create_task':
      return addTask(tasks, call.args, options)
    case 'delete_task':
      return removeTask(tasks, call.args, options)
    default:
      return { tasks, result: { error: `There is no tool named ${call.name}.` }, edits: [] }
  }
}

/** One field's change: the task after it, or why it was refused. */
type Step = Task | { readonly refused: string }

function isRefusal(step: Step): step is { readonly refused: string } {
  return 'refused' in step
}

/** A field put through `change`, an error thrown being a refusal with its message. */
function attempt(change: () => Step): Step {
  try {
    return change()
  } catch (error) {
    return { refused: error instanceof Error ? error.message : String(error) }
  }
}

/** A day or an hour as given: a value, null to take it away, or undefined when it reads as neither. */
function clearable(value: unknown): string | null | undefined {
  if (value === null) return null
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed === '' || trimmed.toLowerCase() === 'none' ? null : trimmed
}

function stringList(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

function scheduleStep(task: Task, value: unknown, now: Date): Step {
  const day = clearable(value)
  if (day === undefined || (day !== null && !isLocalDay(day))) return { refused: `day: ${String(value)} is not a day as YYYY-MM-DD.` }
  const next = scheduleOn(task, day as LocalDay | null, now)
  if (next === task && task.repeat !== null && day !== null && task.startDay !== day) {
    return { refused: `day: a repeating task cannot be moved to ${day} now.` }
  }
  return next
}

function timeStep(task: Task, value: unknown): Step {
  const time = clearable(value)
  if (time === undefined || (time !== null && !isLocalTime(time))) return { refused: `time: ${String(value)} is not a time as HH:MM.` }
  return attempt(() => setDueTime(task, time as LocalTime | null))
}

function doneStep(task: Task, done: boolean, now: Date): Step {
  if (done === isComplete(task, now)) return task
  const next = done ? completeTask(task, now) : uncompleteTask(task, now)
  if (next === task) return { refused: 'done: the task has checklist steps still open; tick them off first.' }
  return next
}

const PRIORITY_REFUSED = 'priority: not high, normal or low.'

function updateTask(tasks: Task[], args: AssistantCall['args'], options: AssistantRunOptions): CallOutcome {
  const now = options.now ?? new Date()
  const found = findTask(liveTasks(tasks), args.task_id)
  if (typeof found === 'string') return { tasks, result: { error: found }, edits: [] }

  let task = found
  const edits: AssistantEdit[] = []
  const changed: string[] = []
  const refused: string[] = []

  /** Takes a field's step: a change goes on the card, a refusal is told back. */
  const take = (step: Step, kind: AssistantEditKind, value: (after: Task) => string | null, said: string) => {
    if (isRefusal(step)) {
      refused.push(step.refused)
      return
    }
    if (step === task) return
    task = step
    edits.push({ kind, taskId: task.id, title: task.title, value: value(task) })
    changed.push(said)
  }

  if (args.title !== undefined) {
    const title = args.title
    take(
      typeof title === 'string' ? attempt(() => renameTask(task, title)) : { refused: 'title: not text.' },
      'title',
      (after) => after.title,
      'title',
    )
  }
  if (args.description !== undefined) {
    const description = args.description
    take(
      typeof description === 'string' ? setDescription(task, description) : { refused: 'description: not text.' },
      'description',
      () => null,
      'description',
    )
  }
  if (args.day !== undefined) {
    take(scheduleStep(task, args.day, now), 'day', () => clearable(args.day) ?? null, 'day')
  }
  if (args.time !== undefined) {
    take(timeStep(task, args.time), 'time', (after) => after.dueTime, 'time')
  }
  if (args.priority !== undefined) {
    const { priority } = args
    take(
      isPriority(priority) ? setPriority(task, priority) : { refused: PRIORITY_REFUSED },
      'priority',
      (after) => after.priority,
      'priority',
    )
  }
  if (args.inactive !== undefined) {
    const inactive = args.inactive
    take(
      typeof inactive === 'boolean' ? setInactive(task, inactive) : { refused: 'inactive: not true or false.' },
      'inactive',
      (after) => (after.inactive ? 'yes' : 'no'),
      'inactive',
    )
  }
  for (const name of stringList(args.add_tags)) {
    take(attempt(() => addTag(task, name, options.tags ?? [])), 'tagged', (after) => after.tags.find((tag) => sameTag(tag, name.replace(/^#+/u, '').trim())) ?? name, `tag ${name}`)
  }
  for (const name of stringList(args.remove_tags)) {
    take(removeTag(task, name.replace(/^#+/u, '').trim()), 'untagged', () => name.replace(/^#+/u, '').trim(), `untag ${name}`)
  }
  if (args.done !== undefined) {
    const done = args.done
    take(
      typeof done === 'boolean' ? doneStep(task, done, now) : { refused: 'done: not true or false.' },
      done === true ? 'completed' : 'reopened',
      () => null,
      done === true ? 'done' : 'reopened',
    )
  }

  const next = task
  return {
    tasks: tasks.map((candidate) => (candidate.id === next.id ? next : candidate)),
    result: { task_id: args.task_id, title: next.title, changed, ...(refused.length > 0 ? { refused } : {}) },
    edits,
  }
}

function addTask(tasks: Task[], args: AssistantCall['args'], options: AssistantRunOptions): CallOutcome {
  const now = options.now ?? new Date()
  const { title } = args
  if (typeof title !== 'string') return { tasks, result: { error: 'No title given.' }, edits: [] }

  const made = attempt(() => createTask(title, null, now))
  if (isRefusal(made)) return { tasks, result: { error: made.refused }, edits: [] }

  let task = made
  const refused: string[] = []
  const step = (next: Step) => {
    if (isRefusal(next)) refused.push(next.refused)
    else task = next
  }
  if (options.reward !== undefined) step(attempt(() => setReward(task, options.reward ?? null)))
  if (typeof args.description === 'string') step(setDescription(task, args.description))
  if (args.day !== undefined) step(scheduleStep(task, args.day, now))
  if (args.time !== undefined) step(timeStep(task, args.time))
  if (args.priority !== undefined) step(isPriority(args.priority) ? setPriority(task, args.priority) : { refused: PRIORITY_REFUSED })
  for (const name of stringList(args.tags)) step(attempt(() => addTag(task, name, options.tags ?? [])))

  const created = task
  const ref = assistantTaskRefs([...tasks, created]).get(created.id) ?? created.id
  return {
    tasks: appendTask(tasks, created),
    result: { task_id: ref, title: created.title, ...(refused.length > 0 ? { refused } : {}) },
    edits: [{ kind: 'created', taskId: created.id, title: created.title, value: null }],
  }
}

function removeTask(tasks: Task[], args: AssistantCall['args'], options: AssistantRunOptions): CallOutcome {
  const found = findTask(liveTasks(tasks), args.task_id)
  if (typeof found === 'string') return { tasks, result: { error: found }, edits: [] }

  const deleted = deleteTask(found, options.now ?? new Date())
  return {
    tasks: tasks.map((task) => (task.id === deleted.id ? deleted : task)),
    result: { task_id: args.task_id, title: found.title, deleted: true },
    edits: [{ kind: 'deleted', taskId: found.id, title: found.title, value: null }],
  }
}

/**
 * The record of an answer's edits with one more round of them added: a task
 * keeps the first `before` it had, and takes the latest `after`.
 */
export function recordAssistantEdits(
  record: AssistantEdits | null,
  before: readonly Task[],
  after: readonly Task[],
  edits: readonly AssistantEdit[],
): AssistantEdits | null {
  if (edits.length === 0) return record

  const touched = new Set(edits.map((edit) => edit.taskId))
  const kept = record ?? { edits: [], before: [], after: [], undoneAt: null }
  const known = new Set([...kept.before, ...kept.after].map((task) => task.id))
  const newlyBefore = before.filter((task) => touched.has(task.id) && !known.has(task.id))
  const nextAfter = after.filter((task) => touched.has(task.id))
  const updated = new Set(nextAfter.map((task) => task.id))

  return {
    edits: [...kept.edits, ...edits],
    before: [...kept.before, ...newlyBefore],
    after: [...kept.after.filter((task) => !updated.has(task.id)), ...nextAfter],
    undoneAt: null,
  }
}

/**
 * Whether **Undo** can still take an answer's edits back (AI-16): it has not
 * been pressed, and every task the answer changed is still as it left it —
 * nothing else has changed it since, here or on another device. Where it is
 * placed in its list does not count.
 */
export function canUndoAssistantEdits(record: AssistantEdits, tasks: readonly Task[]): boolean {
  if (record.undoneAt !== null || record.after.length === 0) return false
  return record.after.every((left) => {
    const now = tasks.find((task) => task.id === left.id)
    return now !== undefined && samePlainData({ ...now, order: 0 }, { ...left, order: 0 })
  })
}

/**
 * The tasks with an answer's edits taken back: each task changed put back as
 * it was, where it now stands in its list, and each it added taken away.
 */
export function undoAssistantEdits(tasks: readonly Task[], record: AssistantEdits): Task[] {
  const before = new Map(record.before.map((task) => [task.id, task]))
  const added = new Set(record.after.filter((task) => !before.has(task.id)).map((task) => task.id))
  return tasks
    .filter((task) => !added.has(task.id))
    .map((task) => {
      const was = before.get(task.id)
      return was === undefined ? task : { ...was, order: task.order }
    })
}

/** The record with **Undo** pressed at `now`. */
export function markAssistantEditsUndone(record: AssistantEdits, now: Date = new Date()): AssistantEdits {
  return { ...record, undoneAt: now.toISOString() }
}

/**
 * Whether two records of plain data hold the same: key order does not count,
 * and neither does a key that holds `undefined`, as storage drops it.
 */
function samePlainData(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((item, index) => samePlainData(item, b[index]))
  }
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false
  const left = a as Record<string, unknown>
  const right = b as Record<string, unknown>
  const keys = new Set([...Object.keys(left), ...Object.keys(right)])
  return [...keys].every((key) => samePlainData(left[key], right[key]))
}

/**
 * What the model is reminded of in a turn of its own that changed tasks, so a
 * follow-up — *move it back* — knows what was done, and whether it was undone.
 */
export function describeAssistantEditsForModel(record: AssistantEdits): string {
  const lines = record.edits.map((edit) => `- ${edit.kind} [${edit.taskId.slice(0, REF_LENGTH)}] ${edit.title}${edit.value === null ? '' : `: ${edit.value}`}`)
  const undone = record.undoneAt === null ? '' : '\nThe owner pressed Undo: all of these were taken back.'
  return `[Tasks changed in this turn:\n${lines.join('\n')}${undone}]`
}
