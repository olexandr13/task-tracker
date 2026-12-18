import { describe, expect, it } from 'vitest'
import {
  assistantTaskRefs,
  canUndoAssistantEdits,
  describeAssistantEditsForModel,
  markAssistantEditsUndone,
  recordAssistantEdits,
  runAssistantCalls,
  undoAssistantEdits,
  type AssistantCall,
  type AssistantEdits,
} from './assistantEdits'
import { completeTask, createTask, insertSubtask, isComplete, isDeleted, type Task } from './task'

/* AI-15 and AI-16 in wiki/assistant.md. */

// Tuesday 3 November 2026, ten in the morning.
const NOW = new Date(2026, 10, 3, 10, 0)

function task(title: string, id: string, changes: Partial<Task> = {}): Task {
  return { ...createTask(title, null, NOW), id, ...changes }
}

const BANK = task('Call the bank', 'aaaaaaaa-1111-4000-8000-000000000001')
const TAXES = task('File taxes', 'bbbbbbbb-2222-4000-8000-000000000002', { tags: ['Home'] })

function run(tasks: readonly Task[], ...calls: AssistantCall[]) {
  return runAssistantCalls(tasks, calls, { now: NOW, tags: ['Home', 'Work'], reward: 5 })
}

function update(args: Record<string, unknown>): AssistantCall {
  return { name: 'update_task', args }
}

function find(tasks: readonly Task[], id: string): Task {
  const found = tasks.find((candidate) => candidate.id === id)
  if (found === undefined) throw new Error(`No task ${id}`)
  return found
}

describe('the ids tasks are named by (AI-15)', () => {
  it('shows each task by the first eight characters of its id', () => {
    expect(assistantTaskRefs([BANK, TAXES])).toEqual(
      new Map([
        [BANK.id, 'aaaaaaaa'],
        [TAXES.id, 'bbbbbbbb'],
      ]),
    )
  })

  it('shows more of an id where another starts the same, so a ref names one task', () => {
    const twin = task('Twin', 'aaaaaaaa-1199-4000-8000-000000000003')
    const refs = assistantTaskRefs([BANK, twin])
    expect(refs.get(BANK.id)).toBe('aaaaaaaa-111')
    expect(refs.get(twin.id)).toBe('aaaaaaaa-119')
  })

  it('finds a task by its ref, in brackets or not, or by its whole id', () => {
    const outcome = run([BANK, TAXES], update({ task_id: '[aaaaaaaa]', priority: 'high' }), update({ task_id: TAXES.id, priority: 'high' }))
    expect(outcome.tasks.every((candidate) => candidate.priority === 'high')).toBe(true)
  })

  it('tells the model when no task has the id, or the trash holds it, and changes nothing', () => {
    const trashed = { ...TAXES, deletedAt: NOW.toISOString() }
    const outcome = run([BANK, trashed], update({ task_id: 'cccccccc', priority: 'high' }), update({ task_id: 'bbbbbbbb', priority: 'high' }))
    expect(outcome.results).toEqual([{ error: 'No task has the id cccccccc.' }, { error: 'No task has the id bbbbbbbb.' }])
    expect(outcome.edits).toEqual([])
    expect(outcome.tasks).toEqual([BANK, trashed])
  })
})

describe('changing a task (AI-15)', () => {
  it('moves it to a day and an hour, gives it a priority and renames it, an edit apiece', () => {
    const outcome = run([BANK], update({ task_id: 'aaaaaaaa', title: 'Call the bank back', day: '2026-11-05', time: '09:30', priority: 'high' }))
    const after = find(outcome.tasks, BANK.id)

    expect(after).toMatchObject({ title: 'Call the bank back', dueDate: '2026-11-05', dueTime: '09:30', priority: 'high' })
    expect(outcome.edits.map(({ kind, value }) => [kind, value])).toEqual([
      ['title', 'Call the bank back'],
      ['day', '2026-11-05'],
      ['time', '09:30'],
      ['priority', 'high'],
    ])
    expect(outcome.results).toEqual([{ task_id: 'aaaaaaaa', title: 'Call the bank back', changed: ['title', 'day', 'time', 'priority'] }])
  })

  it('takes a day away with an empty string, and the hour with it', () => {
    const dated = { ...BANK, dueDate: '2026-11-05', dueTime: '09:30' }
    const after = find(run([dated], update({ task_id: 'aaaaaaaa', day: '' })).tasks, BANK.id)
    expect(after).toMatchObject({ dueDate: null, dueTime: null })
  })

  it('refuses an hour for a task with no day, and a day it cannot read, saying why', () => {
    const outcome = run([BANK], update({ task_id: 'aaaaaaaa', day: 'Friday', time: '09:00', priority: 'high' }))

    expect(outcome.results[0]).toMatchObject({ changed: ['priority'] })
    expect(outcome.results[0]?.refused).toEqual([
      'day: Friday is not a day as YYYY-MM-DD.',
      'A time of day needs a day to fall on: give the task a date or a repeat rule first.',
    ])
    expect(outcome.edits.map((edit) => edit.kind)).toEqual(['priority'])
  })

  it('sets a task aside as inactive and makes it active again (TASK-76)', () => {
    const aside = run([BANK], update({ task_id: 'aaaaaaaa', inactive: true }))
    expect(find(aside.tasks, BANK.id).inactive).toBe(true)
    expect(aside.edits.map(({ kind, value }) => [kind, value])).toEqual([['inactive', 'yes']])
    expect(find(run(aside.tasks, update({ task_id: 'aaaaaaaa', inactive: false })).tasks, BANK.id).inactive).toBe(false)
  })

  it('puts tags on in the spelling they already have, and takes them off', () => {
    const outcome = run([TAXES], update({ task_id: 'bbbbbbbb', add_tags: ['#work'], remove_tags: ['home'] }))
    expect(find(outcome.tasks, TAXES.id).tags).toEqual(['Work'])
    expect(outcome.edits.map(({ kind, value }) => [kind, value])).toEqual([
      ['tagged', 'Work'],
      ['untagged', 'home'],
    ])
  })

  it('ticks a task off and reopens it, but not past an open checklist step (CHK-11)', () => {
    const done = run([BANK], update({ task_id: 'aaaaaaaa', done: true }))
    expect(isComplete(find(done.tasks, BANK.id), NOW)).toBe(true)
    expect(done.edits.map((edit) => edit.kind)).toEqual(['completed'])

    const reopened = run(done.tasks, update({ task_id: 'aaaaaaaa', done: false }))
    expect(isComplete(find(reopened.tasks, BANK.id), NOW)).toBe(false)
    expect(reopened.edits.map((edit) => edit.kind)).toEqual(['reopened'])

    const stepped = insertSubtask(BANK, 0, 'Find the card')
    const refused = run([stepped], update({ task_id: 'aaaaaaaa', done: true }))
    expect(refused.results[0]?.refused).toEqual(['done: the task has checklist steps still open; tick them off first.'])
    expect(refused.edits).toEqual([])
  })

  it('makes no edit of a change to what the task already is', () => {
    const outcome = run([TAXES], update({ task_id: 'bbbbbbbb', title: 'File taxes', priority: 'normal', add_tags: ['home'] }))
    expect(outcome.edits).toEqual([])
    expect(outcome.tasks).toEqual([TAXES])
  })
})

describe('adding and deleting (AI-15)', () => {
  it('adds a task to the end, worth what a new task is, and tells the model its id', () => {
    const outcome = run([BANK], { name: 'create_task', args: { title: 'Draft the email', day: '2026-11-04', tags: ['work'], priority: 'high' } })
    const added = outcome.tasks[1]

    expect(outcome.tasks).toHaveLength(2)
    expect(added).toMatchObject({ title: 'Draft the email', dueDate: '2026-11-04', tags: ['Work'], priority: 'high', reward: 5, listId: null })
    expect(outcome.results).toEqual([{ task_id: added?.id.slice(0, 8), title: 'Draft the email' }])
    expect(outcome.edits).toEqual([{ kind: 'created', taskId: added?.id, title: 'Draft the email', value: null }])
  })

  it('moves a task to the trash', () => {
    const outcome = run([BANK], { name: 'delete_task', args: { task_id: 'aaaaaaaa' } })
    expect(isDeleted(find(outcome.tasks, BANK.id))).toBe(true)
    expect(outcome.edits).toEqual([{ kind: 'deleted', taskId: BANK.id, title: 'Call the bank', value: null }])
  })

  it('tells the model of a tool there is not', () => {
    expect(run([BANK], { name: 'launch', args: {} }).results).toEqual([{ error: 'There is no tool named launch.' }])
  })
})

describe('undoing an answer’s edits (AI-16)', () => {
  /** What one answer did over two rounds of calls: moved the bank, ticked off taxes, then added a task. */
  function answer(): { start: Task[]; end: Task[]; record: AssistantEdits } {
    const start = [BANK, TAXES]
    const first = run(start, update({ task_id: 'aaaaaaaa', day: '2026-11-05' }), update({ task_id: 'bbbbbbbb', done: true }))
    const second = run(first.tasks, update({ task_id: 'aaaaaaaa', priority: 'high' }), { name: 'create_task', args: { title: 'Draft' } })
    const record = recordAssistantEdits(recordAssistantEdits(null, start, first.tasks, first.edits), first.tasks, second.tasks, second.edits)
    if (record === null) throw new Error('No record')
    return { start, end: second.tasks, record }
  }

  it('keeps each task as it was before the answer’s first edit and as it left it', () => {
    const { end, record } = answer()
    expect(record.edits.map((edit) => edit.kind)).toEqual(['day', 'completed', 'priority', 'created'])
    expect(record.before).toEqual([BANK, TAXES])
    expect(record.after.map((left) => left.id).sort()).toEqual(end.map((left) => left.id).sort())
  })

  it('puts the tasks back as they were and takes away the ones it added', () => {
    const { start, end, record } = answer()
    expect(canUndoAssistantEdits(record, end)).toBe(true)
    expect(undoAssistantEdits(end, record)).toEqual(start)
  })

  it('is not offered once one of the tasks has changed since, or once pressed', () => {
    const { end, record } = answer()
    const touched = end.map((candidate) => (candidate.id === BANK.id ? { ...candidate, title: 'Changed by hand' } : candidate))
    expect(canUndoAssistantEdits(record, touched)).toBe(false)
    expect(canUndoAssistantEdits(markAssistantEditsUndone(record, NOW), end)).toBe(false)
  })

  it('does not count where a task stands in its list, nor key order, nor a key holding nothing', () => {
    const { end, record } = answer()
    const moved = end.map((candidate) => ({ ...Object.fromEntries(Object.entries(candidate).reverse()), order: 99, extra: undefined }) as unknown as Task)
    expect(canUndoAssistantEdits(record, moved)).toBe(true)
    expect(undoAssistantEdits(moved, record).map((candidate) => candidate.order)).toEqual([99, 99])
  })

  it('is not offered once a task it changed is gone', () => {
    const { end, record } = answer()
    expect(canUndoAssistantEdits(record, end.filter((candidate) => candidate.id !== TAXES.id))).toBe(false)
  })

  it('tells the model what a turn changed, and that it was undone', () => {
    const done = completeTask(BANK, NOW)
    const record = recordAssistantEdits(null, [BANK], [done], [{ kind: 'completed', taskId: BANK.id, title: BANK.title, value: null }])
    if (record === null) throw new Error('No record')
    expect(describeAssistantEditsForModel(record)).toBe('[Tasks changed in this turn:\n- completed [aaaaaaaa] Call the bank]')
    expect(describeAssistantEditsForModel(markAssistantEditsUndone(record, NOW))).toContain('The owner pressed Undo')
  })
})
