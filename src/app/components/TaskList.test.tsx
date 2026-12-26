// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  completeTask,
  createTask,
  DEFAULT_TODAY_RULES,
  ROLLING_SPANS,
  setDueDate,
  setDueTime,
  sortForDisplay,
  toLocalDay,
  type CompletionSpans,
  type Task,
  type TodayBlock,
  type TodayPlan,
} from '../../core'
import { NO_TASK_ACTIONS } from '../../test/taskActions'
import type { TaskActions } from '../taskActions'
import { PHONE_QUERY } from '../usePhoneLayout'
import { MUST_CLEARED } from '../todayLabels'
import { TaskList, type ListHistory } from './TaskList'

/* What a list says around its tasks. TASK ids refer to wiki/tasks.md, DUE ids to wiki/due-dates.md. */

const NOW = new Date(2026, 8, 17, 9, 0)
const EMPTY = 'Add a task above.'
const ALL_DONE = 'Great work!'

afterEach(cleanup)

function setup(tasks: Task[], doneSpans: CompletionSpans | null = null, focusId: string | null = null, dimAll = false, allDoneMessage: string | null = ALL_DONE) {
  render(
    <TaskList
      actions={NO_TASK_ACTIONS}
      tasks={tasks}
      now={NOW}
      doneSpans={doneSpans}
      focusId={focusId}
      dimAll={dimAll}
      knownTags={[]}
      lists={[]}
      emptyMessage={EMPTY}
      allDoneMessage={allDoneMessage}
    />,
  )
}

describe('TaskList', () => {
  it('points at the box above when there are no tasks (TASK-19)', () => {
    setup([])

    expect(screen.getByText(EMPTY)).toBeTruthy()
    expect(screen.queryByText(ALL_DONE)).toBeNull()
  })

  it('praises the work once every task is done (TASK-50)', () => {
    setup([completeTask(createTask('read', null, NOW), NOW), completeTask(createTask('write', null, NOW), NOW)])

    const praise = screen.getByRole('status')
    expect(within(praise).getByText(ALL_DONE)).toBeTruthy()
    expect(screen.queryByText(EMPTY)).toBeNull()
  })

  it('does not praise done tasks while a filter hides others (BAL-23)', () => {
    setup([completeTask(createTask('read', null, NOW), NOW)], null, null, false, null)

    expect(screen.getByText('read')).toBeTruthy()
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('says nothing while a task is still open (TASK-50)', () => {
    setup([completeTask(createTask('read', null, NOW), NOW), createTask('write', null, NOW)])

    expect(screen.queryByText(ALL_DONE)).toBeNull()
    expect(screen.queryByText(EMPTY)).toBeNull()
  })

  it('divides done tasks by when they were finished, most recent first (TASK-56)', () => {
    const open = createTask('plan', null, NOW)
    const today = completeTask(createTask('read', null, NOW), NOW)
    const yesterday = completeTask(createTask('write', null, NOW), new Date(2026, 8, 16, 18, 0))
    const lastMonth = completeTask(createTask('file', null, NOW), new Date(2026, 7, 25, 12, 0))
    setup([open, today, yesterday, lastMonth], ROLLING_SPANS)

    const headings = screen.getAllByRole('heading').map((heading) => heading.textContent)
    expect(headings).toEqual(['Done today1', 'Done yesterday1', 'Done in the last 30 days1'])
    expect(within(screen.getByRole('region', { name: 'Done yesterday' })).getByText('write')).toBeTruthy()
    expect(within(screen.getByRole('region', { name: 'Done in the last 30 days' })).getByText('file')).toBeTruthy()
  })

  it('fades older done spans further back (TASK-65)', () => {
    const today = completeTask(createTask('read', null, NOW), NOW)
    const yesterday = completeTask(createTask('write', null, NOW), new Date(2026, 8, 16, 18, 0))
    const lastWeek = completeTask(createTask('call', null, NOW), new Date(2026, 8, 12, 12, 0))
    const lastMonth = completeTask(createTask('file', null, NOW), new Date(2026, 7, 25, 12, 0))
    setup([today, yesterday, lastWeek, lastMonth], ROLLING_SPANS)

    expect(screen.getByRole('region', { name: 'Done today' }).className).not.toMatch(/opacity-/)
    expect(screen.getByRole('region', { name: 'Done yesterday' }).className).toMatch(/opacity-80/)
    expect(screen.getByRole('region', { name: 'Done in the last 7 days' }).className).toMatch(/opacity-60/)
    expect(screen.getByRole('region', { name: 'Done in the last 30 days' }).className).toMatch(/opacity-40/)
  })

  it('keeps one run of done tasks where the view does not divide them (TASK-56)', () => {
    const yesterday = completeTask(createTask('read', null, NOW), new Date(2026, 8, 16, 18, 0))
    const today = completeTask(createTask('call', null, NOW), NOW)
    setup([createTask('write', null, NOW), today, yesterday])

    const done = screen.getByRole('region', { name: 'Done' })
    expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual(['Done2'])
    expect(within(done).getByText('read')).toBeTruthy()
    expect(within(done).getByText('call')).toBeTruthy()
    expect(within(done).queryByText('write')).toBeNull()
  })

  it('heads the done tasks apart from the ones still to do (TASK-69)', () => {
    setup([completeTask(createTask('read', null, NOW), NOW), createTask('write', null, NOW)])

    const done = screen.getByRole('region', { name: 'Done' })
    expect(screen.getByRole('heading').textContent).toBe('Done1')
    expect(within(done).getByText('read')).toBeTruthy()
    expect(within(done).queryByText('write')).toBeNull()
  })

  it('says nothing about done tasks when none is (TASK-69)', () => {
    setup([createTask('write', null, NOW), createTask('plan', null, NOW)])

    expect(screen.queryAllByRole('heading')).toEqual([])
  })

  it('heads the overdue above the done run (TASK-68, TASK-69)', () => {
    const late = setDueDate(createTask('late', null, NOW), '2026-09-15')
    const done = completeTask(createTask('read', null, NOW), NOW)
    setup([late, done])

    expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual(['Overdue1', 'Done1'])
  })

  it('keeps the praise banner above the done run once every task is done (TASK-50, TASK-69)', () => {
    setup([completeTask(createTask('read', null, NOW), NOW)])

    expect(screen.getByRole('status').textContent).toBe(ALL_DONE)
    expect(screen.getByRole('heading').textContent).toBe('Done1')
  })

  it('heads the overdue tasks with a run of their own, in the one list with the rest (TASK-68)', () => {
    const late = setDueDate(createTask('late', null, NOW), '2026-09-15')
    const open = createTask('plan', null, NOW)
    setup([late, open])

    const heading = screen.getByRole('heading')
    const lateRow = screen.getByText('late').closest('li')
    const planRow = screen.getByText('plan').closest('li')
    expect(heading.textContent).toBe('Overdue1')
    // The heading, then the overdue, then the rest — all items of one list.
    expect(heading.compareDocumentPosition(lateRow as Node) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect((lateRow as Node).compareDocumentPosition(planRow as Node) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(heading.closest('ul')).toBe(planRow?.closest('ul'))
    // The heading is not a task: two items are heard, not three or four.
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })

  it('heads the overdue above the done spans too (TASK-68)', () => {
    const late = setDueDate(createTask('late', null, NOW), '2026-09-15')
    const done = completeTask(createTask('read', null, NOW), NOW)
    setup([late, done], ROLLING_SPANS)

    expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual(['Overdue1', 'Done today1'])
  })

  it('says nothing about overdue when none is (TASK-68)', () => {
    setup([createTask('plan', null, NOW), setDueDate(createTask('later', null, NOW), '2026-09-20')])

    expect(screen.queryAllByRole('heading')).toEqual([])
  })

  it('draws one run while Procrastination mode is on, so the chosen task leads (TASK-68, TASK-69, JUST-5)', () => {
    const late = setDueDate(createTask('late', null, NOW), '2026-09-15')
    const done = completeTask(createTask('read', null, NOW), NOW)
    const focus = createTask('focus', null, NOW)
    setup([focus, late, done], null, focus.id)

    expect(screen.queryAllByRole('heading')).toEqual([])
  })

  it('dims every row but the focused one (JUST-5)', () => {
    const focus = createTask('focus', null, NOW)
    const other = createTask('other', null, NOW)
    setup([focus, other], null, focus.id)

    const focused = screen.getByText('focus').closest('li')
    const dimmed = screen.getByText('other').closest('li')
    expect(focused?.className).not.toMatch(/opacity-25/)
    expect(focused?.className).toMatch(/my-3/)
    expect(dimmed?.className).toMatch(/opacity-25/)
  })

  it('dims every row while Procrastination mode is idle after Rest (JUST-5)', () => {
    const open = createTask('open', null, NOW)
    setup([open], null, null, true)

    expect(screen.getByText('open').closest('li')?.className).toMatch(/opacity-25/)
  })
})

describe('done spans folded away behind their headings (TASK-72)', () => {
  // As the Inbox has them: today's work open, everything done before it folded.
  const SPANS: CompletionSpans = ['today', 'last7Days', 'last30Days']
  const FOLDED = ['last7Days', 'last30Days', 'earlier'] as const

  const today = () => completeTask(createTask('read', null, NOW), NOW)
  const yesterday = () => completeTask(createTask('write', null, NOW), new Date(2026, 8, 16, 18, 0))
  const lastMonth = () => completeTask(createTask('file', null, NOW), new Date(2026, 7, 25, 12, 0))
  const longAgo = () => completeTask(createTask('archive', null, NOW), new Date(2026, 5, 1, 12, 0))

  function list(tasks: Task[], revealId: string | null = null) {
    return (
      <TaskList
        actions={NO_TASK_ACTIONS}
        tasks={tasks}
        now={NOW}
        doneSpans={SPANS}
        foldedSpans={FOLDED}
        knownTags={[]}
        lists={[]}
        emptyMessage={EMPTY}
        allDoneMessage={ALL_DONE}
        reveal={revealId === null ? null : { taskId: revealId, part: 'task' }}
      />
    )
  }

  const fold = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}`) })

  afterEach(() => { Reflect.deleteProperty(Element.prototype, 'scrollIntoView') })

  it('shows today’s done work and folds the rest, each heading saying how much it holds', () => {
    render(list([createTask('plan', null, NOW), today(), yesterday(), lastMonth(), longAgo()]))

    expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual([
      'Done today1',
      'Done in the last 7 days1',
      'Done in the last 30 days1',
      'Done earlier1',
    ])
    expect(screen.getByText('plan')).toBeTruthy()
    expect(screen.getByText('read')).toBeTruthy()
    for (const title of ['write', 'file', 'archive']) expect(screen.queryByText(title)).toBeNull()
    for (const name of ['Done in the last 7 days', 'Done in the last 30 days', 'Done earlier']) {
      expect(fold(name).getAttribute('aria-expanded')).toBe('false')
    }
  })

  it('counts yesterday’s work in the week rather than a span of its own', () => {
    render(list([yesterday(), completeTask(createTask('call', null, NOW), new Date(2026, 8, 12, 12, 0))]))

    expect(fold('Done in the last 7 days').textContent).toBe('Done in the last 7 days2')
    expect(screen.queryByRole('heading', { name: /yesterday/ })).toBeNull()
  })

  it('opens a span from its heading and folds it again, leaving the others as they are', async () => {
    const user = userEvent.setup()
    render(list([today(), yesterday(), lastMonth()]))

    await user.click(fold('Done in the last 7 days'))

    expect(fold('Done in the last 7 days').getAttribute('aria-expanded')).toBe('true')
    expect(within(screen.getByRole('region', { name: 'Done in the last 7 days' })).getByText('write')).toBeTruthy()
    expect(screen.queryByText('file')).toBeNull()

    await user.click(fold('Done in the last 7 days'))

    expect(fold('Done in the last 7 days').getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByText('write')).toBeNull()
  })

  it('fades an opened span\'s rows but never its heading, which is what opens it (TASK-65)', async () => {
    const user = userEvent.setup()
    render(list([yesterday(), lastMonth()]))

    await user.click(fold('Done in the last 30 days'))

    expect(screen.getByRole('region', { name: 'Done in the last 7 days' }).className).not.toMatch(/opacity-/)
    expect(screen.getByRole('region', { name: 'Done in the last 30 days' }).className).not.toMatch(/opacity-/)
    expect(screen.getByText('file').closest('ul')?.className).toMatch(/opacity-40/)
  })

  it('opens the span holding the task being gone to, and keeps it open once it is there (TIME-20)', () => {
    Object.defineProperty(Element.prototype, 'scrollIntoView', { configurable: true, value: () => {} })
    const task = lastMonth()
    const { rerender } = render(list([today(), task], task.id))

    expect(fold('Done in the last 30 days').getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByText('file')).toBeTruthy()

    rerender(list([today(), task]))

    expect(screen.getByText('file')).toBeTruthy()
  })
})

describe('done spans still to load (TASK-74)', () => {
  // As a list has them on Thursday 17 September: held from the 1st, the last 7
  // days from the 11th, the last 30 from 19 August.
  const SPANS: CompletionSpans = ['today', 'last7Days', 'last30Days']
  const FOLDED = ['last7Days', 'last30Days', 'earlier'] as const

  const today = () => completeTask(createTask('read', null, NOW), NOW)
  const thisMonth = () => completeTask(createTask('file', null, NOW), new Date(2026, 8, 5, 12, 0))
  const lastMonth = () => completeTask(createTask('archive', null, NOW), new Date(2026, 7, 25, 12, 0))

  function list(tasks: Task[], history: ListHistory | null) {
    return (
      <TaskList
        actions={NO_TASK_ACTIONS}
        tasks={tasks}
        now={NOW}
        doneSpans={SPANS}
        foldedSpans={FOLDED}
        history={history}
        knownTags={[]}
        lists={[]}
        emptyMessage={EMPTY}
        allDoneMessage={ALL_DONE}
      />
    )
  }

  const fold = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}`) })
  const headings = () => screen.getAllByRole('heading').map((heading) => heading.textContent)

  it('heads a span still to load without a count, in a list known to have more (TASK-74)', () => {
    render(list([today(), thisMonth()], { heldSince: '2026-09-01', unheld: 'some', onReachBack: () => {} }))

    expect(headings()).toEqual(['Done today1', 'Done in the last 30 days', 'Done earlier'])
  })

  it('asks for a span\'s tasks from its first day as it opens, and says it is loading (TASK-74)', async () => {
    const user = userEvent.setup()
    const onReachBack = vi.fn()
    render(list([thisMonth()], { heldSince: '2026-09-01', unheld: 'some', onReachBack }))

    await user.click(fold('Done in the last 30 days'))

    expect(onReachBack).toHaveBeenCalledWith('2026-08-19')
    expect(screen.getByText('Loading…')).toBeTruthy()
    // What is held already is shown meanwhile.
    expect(screen.getByText('file')).toBeTruthy()
  })

  it('asks for everything as `earlier` opens (TASK-74)', async () => {
    const user = userEvent.setup()
    const onReachBack = vi.fn()
    render(list([], { heldSince: '2026-09-01', unheld: 'some', onReachBack }))

    await user.click(fold('Done earlier'))

    expect(onReachBack).toHaveBeenCalledWith(null)
  })

  it('counts and shows an opened span once its tasks are held (TASK-74)', async () => {
    const user = userEvent.setup()
    const { rerender } = render(list([thisMonth()], { heldSince: '2026-09-01', unheld: 'some', onReachBack: () => {} }))
    await user.click(fold('Done in the last 30 days'))

    rerender(list([thisMonth(), lastMonth()], { heldSince: '2026-08-19', unheld: 'some', onReachBack: () => {} }))

    expect(fold('Done in the last 30 days').textContent).toBe('Done in the last 30 days2')
    expect(screen.getByText('archive')).toBeTruthy()
    expect(screen.queryByText('Loading…')).toBeNull()
  })

  it('keeps an opened span that turns out empty, and says so (TASK-74)', async () => {
    const user = userEvent.setup()
    const { rerender } = render(list([today()], { heldSince: '2026-09-01', unheld: 'some', onReachBack: () => {} }))
    await user.click(fold('Done earlier'))

    rerender(list([today()], null))

    expect(fold('Done earlier').textContent).toBe('Done earlier0')
    expect(screen.getByText('Nothing was finished in this time.')).toBeTruthy()
  })

  it('draws no span still to load that holds nothing while it is not known there is more (TASK-74)', () => {
    render(list([today()], { heldSince: '2026-09-01', unheld: 'unknown', onReachBack: () => {} }))

    expect(headings()).toEqual(['Done today1'])
  })

  it('is not empty while work may be left to load, showing where it would be (TASK-74, TASK-19)', () => {
    render(list([], { heldSince: '2026-09-01', unheld: 'some', onReachBack: () => {} }))

    expect(screen.queryByText(EMPTY)).toBeNull()
    expect(headings()).toEqual(['Done in the last 30 days', 'Done earlier'])
  })
})

describe('a task moving between the runs while its row is open', () => {
  const originalMatchMedia = window.matchMedia

  beforeEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: (query: string) => ({
        matches: query === PHONE_QUERY,
        media: query,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
        dispatchEvent() { return false },
        onchange: null,
      }),
    })
  })

  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    })
  })

  /** The list as it is used: the hour picked for a task is the hour its row then shows. */
  function Holder() {
    const [tasks, setTasks] = useState(() => [setDueDate(createTask('plan', null, NOW), toLocalDay(NOW))])
    const actions: TaskActions = {
      ...NO_TASK_ACTIONS,
      changeTime: (id, time) => {
        setTasks((prev) => prev.map((task) => (task.id === id ? setDueTime(task, time) : task)))
      },
    }
    return (
      <TaskList
        actions={actions}
        tasks={tasks}
        now={NOW}
        knownTags={[]}
        lists={[]}
        emptyMessage={EMPTY}
        allDoneMessage={ALL_DONE}
      />
    )
  }

  const sheet = () => screen.getByRole('dialog', { name: 'Details of "plan"' })

  it('keeps a phone’s sheet and the schedule panel open as an hour before now turns the task overdue (DUE-10, DUE-20)', async () => {
    const user = userEvent.setup()
    render(<Holder />)

    await user.click(screen.getByRole('listitem'))
    await user.click(within(sheet()).getByRole('button', { name: /^Schedule for/ }))
    await user.click(screen.getByRole('button', { name: /^Time:/ }))
    // Eight o'clock, an hour gone by: the task is overdue the moment it is set (DUE-10).
    await user.click(screen.getByRole('button', { name: '08' }))
    expect(screen.queryByRole('heading')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Set' }))

    expect(screen.getByRole('heading').textContent).toBe('Overdue1')
    expect(sheet()).toBeDefined()
    expect(screen.getByRole('button', { name: 'Time: 08:00' })).toBeDefined()
  })
})

describe('days a repeating task was done on before (TASK-75)', () => {
  // As Tasks has them: today's work open, everything done before it folded.
  const FOLDED = ['yesterday', 'last7Days', 'last30Days', 'earlier'] as const

  /** A daily habit ticked off at each moment in turn. */
  function habit(title: string, ...moments: Date[]): Task {
    return moments.reduce((task, at) => completeTask(task, at), createTask(title, { kind: 'daily' }, new Date(2026, 8, 1)))
  }

  function list(tasks: Task[], doneSpans: CompletionSpans | null = ROLLING_SPANS, actions: TaskActions = NO_TASK_ACTIONS) {
    return (
      <TaskList
        actions={actions}
        tasks={tasks}
        now={NOW}
        doneSpans={doneSpans}
        foldedSpans={doneSpans === null ? [] : FOLDED}
        knownTags={[]}
        lists={[]}
        emptyMessage={EMPTY}
        allDoneMessage={ALL_DONE}
      />
    )
  }

  const fold = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}`) })
  const pastRow = (name: RegExp) => screen.getByRole('button', { name })

  it('lists each day under the span it falls in, while the habit is to do again today', async () => {
    const user = userEvent.setup()
    render(list([habit('teeth', new Date(2026, 8, 14, 9, 0), new Date(2026, 8, 16, 21, 0))]))

    expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual([
      'Done yesterday1',
      'Done in the last 7 days1',
    ])

    await user.click(fold('Done yesterday'))
    await user.click(fold('Done in the last 7 days'))

    const yesterday = within(screen.getByRole('region', { name: 'Done yesterday' }))
    expect(yesterday.getByRole('button', { name: '"teeth", done yesterday. Open the task' }).textContent).toBe('teethYesterday')
    const week = within(screen.getByRole('region', { name: 'Done in the last 7 days' }))
    expect(week.getByRole('button', { name: '"teeth", done on Sep 14. Open the task' }).textContent).toBe('teethSep 14')
  })

  it('keeps the habit’s own row for today, and its days before under their spans', async () => {
    const user = userEvent.setup()
    render(list([habit('teeth', new Date(2026, 8, 16, 9, 0), new Date(2026, 8, 17, 8, 0))]))

    expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual([
      'Done today1',
      'Done yesterday1',
    ])
    expect(within(screen.getByRole('region', { name: 'Done today' })).queryByRole('button', { name: /Open the task/ })).toBeNull()

    await user.click(fold('Done yesterday'))

    expect(pastRow(/"teeth", done yesterday/)).toBeTruthy()
  })

  it('puts a day after the work finished later that same day (TASK-70)', async () => {
    const user = userEvent.setup()
    const late = completeTask(createTask('call', null, NOW), new Date(2026, 8, 16, 20, 0))
    render(list([late, habit('teeth', new Date(2026, 8, 16, 9, 0))]))

    await user.click(fold('Done yesterday'))

    const rows = within(screen.getByRole('region', { name: 'Done yesterday' })).getAllByRole('listitem')
    expect(rows.map((row) => row.textContent?.includes('call') ? 'call' : row.textContent)).toEqual(['call', 'teethYesterday'])
  })

  it('goes to the habit’s own row from a day it was done on', async () => {
    const user = userEvent.setup()
    const goTo = vi.fn()
    const task = habit('teeth', new Date(2026, 8, 16, 9, 0))
    render(list([task], ROLLING_SPANS, { ...NO_TASK_ACTIONS, goTo }))

    await user.click(fold('Done yesterday'))
    await user.click(pastRow(/"teeth", done yesterday/))

    expect(goTo).toHaveBeenCalledWith(task.id)
  })

  it('lists no days before where the view keeps one run of done work (TASK-69)', () => {
    render(list([habit('teeth', new Date(2026, 8, 16, 9, 0))], null))

    expect(screen.queryByRole('button', { name: /Open the task/ })).toBeNull()
    expect(screen.queryByRole('heading')).toBeNull()
  })
})

describe('done repeating tasks kept in their place (TASK-80)', () => {
  it('leaves them among the tasks to do, ticked and with a grip, and the rest under Done today', () => {
    const daily = completeTask(createTask('teeth', { kind: 'daily' }, NOW), NOW)
    const open = createTask('plan', null, NOW)
    const once = completeTask(createTask('read', null, NOW), NOW)
    render(
      <TaskList
        actions={NO_TASK_ACTIONS}
        tasks={[daily, open, once]}
        now={NOW}
        doneSpans={ROLLING_SPANS}
        repeatsStay
        knownTags={[]}
        lists={[]}
        emptyMessage={EMPTY}
        allDoneMessage={ALL_DONE}
      />,
    )

    expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual(['Done today1'])
    expect(within(screen.getByRole('region', { name: 'Done today' })).queryByText('teeth')).toBeNull()
    expect(screen.getByText('teeth').closest('ul')).toBe(screen.getByText('plan').closest('ul'))
    expect(screen.getByRole('button', { name: 'Mark "teeth" as not done' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Move "teeth"' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Move "read"' })).toBeNull()
  })
})

describe('Today in blocks', () => {
  const TODAY = toLocalDay(NOW)
  const due = (title: string, over: Partial<Task> = {}): Task => ({
    ...setDueDate(createTask(title, null, NOW), TODAY),
    ...over,
  })

  /** Today with its tasks and what is folded held above it, as the screen holds them. */
  function Today({
    from,
    actions = {},
    focusId = null,
    filtered = false,
  }: {
    from: readonly Task[]
    actions?: Partial<TaskActions>
    focusId?: string | null
    filtered?: boolean
  }) {
    const [tasks, setTasks] = useState(from)
    const [folded, setFolded] = useState<readonly TodayBlock[]>(['spare'])
    const plan: TodayPlan = { rules: DEFAULT_TODAY_RULES, lists: [] }
    return (
      <TaskList
        actions={{
          ...NO_TASK_ACTIONS,
          changePriority: (id, priority) => {
            setTasks((current) => current.map((task) => (task.id === id ? { ...task, priority } : task)))
          },
          ...actions,
        }}
        tasks={sortForDisplay(tasks, NOW, plan)}
        now={NOW}
        focusId={focusId}
        blocks={{
          plan,
          folded,
          filtered,
          onFoldChange: (block, fold) => {
            setFolded((current) => (fold ? [...current, block] : current.filter((other) => other !== block)))
          },
        }}
        knownTags={[]}
        lists={[]}
        emptyMessage={EMPTY}
        allDoneMessage={ALL_DONE}
      />
    )
  }

  const headings = () => screen.getAllByRole('heading').map((heading) => heading.textContent)
  const rowsShown = () => screen.getAllByRole('listitem')

  it('heads what must be done, what is nice to do, and what is left for spare energy (LIST-28)', () => {
    render(<Today from={[due('write'), due('call', { priority: 'high' }), due('tidy', { priority: 'low' })]} />)

    expect(headings()).toEqual(['Must do1', 'Nice to do1', 'If there’s energy left1'])
    // One list, so a task moving between blocks keeps its row.
    expect(screen.getAllByRole('list')).toHaveLength(1)
  })

  it('heads no block that holds nothing, and puts the overdue with what must be done (LIST-28)', () => {
    render(<Today from={[setDueDate(createTask('taxes', null, NOW), '2026-09-15')]} />)

    expect(headings()).toEqual(['Must do1'])
    expect(screen.queryByText('Overdue')).toBeNull()
  })

  it('starts with the spare folded, and opens and folds it from its heading (LIST-29)', async () => {
    const user = userEvent.setup()
    render(<Today from={[due('write'), due('tidy', { priority: 'low' })]} />)
    const spare = screen.getByRole('button', { name: /If there’s energy left/ })

    expect(spare.getAttribute('aria-expanded')).toBe('false')
    expect(rowsShown()).toHaveLength(1)

    await user.click(spare)
    expect(spare.getAttribute('aria-expanded')).toBe('true')
    expect(rowsShown()).toHaveLength(2)

    await user.click(screen.getByRole('button', { name: /Nice to do/ }))
    expect(rowsShown()).toHaveLength(1)
  })

  it('never folds what must be done (LIST-29)', () => {
    render(<Today from={[due('call', { priority: 'high' })]} />)

    expect(screen.queryByRole('button', { name: /Must do/ })).toBeNull()
  })

  it('praises what must be done once it is, and all of it once nothing is open (LIST-32, TASK-50)', () => {
    const call = completeTask(due('call', { priority: 'high' }), NOW)
    render(<Today from={[call, due('write')]} />)
    expect(screen.getByRole('status').textContent).toBe(MUST_CLEARED)
    cleanup()

    render(<Today from={[call, completeTask(due('write'), NOW)]} />)
    expect(screen.getByRole('status').textContent).toBe(ALL_DONE)
  })

  it('says nothing with something that must be done open, or nothing done yet (LIST-32)', () => {
    render(<Today from={[completeTask(due('write'), NOW), due('call', { priority: 'high' })]} />)
    expect(screen.queryByRole('status')).toBeNull()
    cleanup()

    render(<Today from={[due('write')]} />)
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('does not praise what must be done while a filter hides some of Today (LIST-32, BAL-23)', () => {
    render(<Today from={[completeTask(due('call', { priority: 'high' }), NOW), due('write')]} filtered />)
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('keeps the praise for what must be done out of Procrastination mode (LIST-32, JUST-5)', () => {
    const write = due('write')
    render(<Today from={[completeTask(due('call', { priority: 'high' }), NOW), write]} focusId={write.id} />)

    expect(screen.queryByRole('status')).toBeNull()
  })

  it('shows every task with no headings while Procrastination mode is on (JUST-5)', () => {
    const call = due('call', { priority: 'high' })
    render(<Today from={[call, due('tidy', { priority: 'low' })]} focusId={call.id} />)

    expect(screen.queryByRole('heading')).toBeNull()
    expect(rowsShown()).toHaveLength(2)
  })

  describe('on a phone', () => {
    beforeEach(() => {
      vi.stubGlobal('matchMedia', (query: string) => ({
        matches: query === PHONE_QUERY,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }))
    })

    afterEach(() => {
      vi.unstubAllGlobals()
    })

    it('keeps a task’s sheet open as a low priority puts it in the folded block (LIST-29)', async () => {
      const user = userEvent.setup()
      render(<Today from={[due('write')]} />)

      await user.click(screen.getByText('write'))
      const sheet = within(screen.getByRole('dialog', { name: /write/ }))
      await user.click(sheet.getByRole('button', { name: 'Priority for "write": Normal' }))
      await user.click(screen.getByRole('button', { name: 'Low' }))

      expect(screen.getByRole('dialog', { name: /write/ })).toBeTruthy()
      expect(sheet.getByRole('button', { name: 'Priority for "write": Low' })).toBeTruthy()
    })
  })
})
