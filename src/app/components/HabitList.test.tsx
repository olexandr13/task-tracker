// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import {
  completeTask,
  createSubtask,
  createTask,
  isSkipRefused,
  logTime,
  setReward,
  setTimeGoal,
  skipOccurrence,
  type HabitRests,
  type Task,
} from '../../core'
import { NO_TASK_ACTIONS } from '../../test/taskActions'
import { HabitRestsContext } from '../habitRests'
import type { SkipOutcome } from '../taskActions'
import { HabitList } from './HabitList'

/* What the habits page shows and does. HAB ids refer to wiki/habits.md. */

const WED_16 = new Date(2026, 8, 16, 9, 0)

afterEach(cleanup)

/**
 * jsdom lays nothing out, so the title is given a layout of its own: one line,
 * each character 10px wide and 20px high, starting at the left edge.
 */
function layOutTitle() {
  Object.defineProperty(Range.prototype, 'getBoundingClientRect', {
    configurable: true,
    value(this: Range) {
      const left = this.startOffset * 10
      const width = (this.endOffset - this.startOffset) * 10
      return { left, right: left + width, width, top: 0, bottom: 20, height: 20, x: left, y: 0 }
    },
  })
}

afterEach(() => {
  Reflect.deleteProperty(Range.prototype, 'getBoundingClientRect')
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
})

function setup(habits: Task[], showDetails = false) {
  const user = userEvent.setup()
  const onComplete = vi.fn()
  const onUncomplete = vi.fn()
  const onSetDay = vi.fn()
  const onLogTime = vi.fn()
  const onRename = vi.fn()
  const onRemove = vi.fn()
  const onSkip = vi.fn()
  const onUnskip = vi.fn()
  const view = render(
    <HabitList
      actions={{ ...NO_TASK_ACTIONS, complete: onComplete, uncomplete: onUncomplete, rename: onRename, logTime: onLogTime, remove: onRemove, skip: onSkip, unskip: onUnskip }}
      habits={habits}
      now={WED_16}
      showDetails={showDetails}
      knownTags={[]}
      lists={[]}
      onSetDay={onSetDay}
    />,
  )
  return { user, onComplete, onUncomplete, onSetDay, onLogTime, onRename, onRemove, onSkip, onUnskip, rerender: view.rerender }
}

/** Props shared when a test re-renders the list after the default changes. */
function listProps(habits: Task[]) {
  return {
    habits,
    now: WED_16,
    knownTags: [] as const,
    lists: [] as const,
    actions: NO_TASK_ACTIONS,
    onSetDay: vi.fn(),
  }
}

/** A daily habit done on Mon 14 and Tue 15, and still to do today, Wed 16. */
function stretch(): Task {
  return { ...createTask('stretch', { kind: 'daily' }, WED_16), doneDays: ['2026-09-14', '2026-09-15'] }
}

describe("a habit's box against its checklist (CHK-11, CHK-16)", () => {
  it('turns the tick down and says so, the card shaking with it', async () => {
    const habit: Task = { ...stretch(), subtasks: [createSubtask('hamstrings', WED_16)] }
    const { user, onComplete } = setup([habit])

    await user.click(screen.getByRole('button', { name: 'Mark "stretch" as done today' }))

    expect(screen.getByRole('alert')).toHaveProperty('textContent', 'Complete subtasks first')
    expect(screen.getByRole('listitem').className).toContain('refusal-shake')
    expect(onComplete).not.toHaveBeenCalled()
  })

  it("asks again today for a list ticked yesterday, the occurrence's being what counts", async () => {
    // Ticked on Tue 15: done for that day's occurrence, open again for today's.
    const yesterday = new Date(2026, 8, 15, 9, 0)
    const habit: Task = {
      ...stretch(),
      subtasks: [{ ...createSubtask('hamstrings', yesterday), completedAt: yesterday.toISOString() }],
    }
    const { user, onComplete } = setup([habit])

    await user.click(screen.getByRole('button', { name: 'Mark "stretch" as done today' }))

    expect(screen.getByRole('alert')).toHaveProperty('textContent', 'Complete subtasks first')
    expect(onComplete).not.toHaveBeenCalled()
  })

  it('ticks the day off as it always did once the list is done for today, inviting the click first (CHK-32)', async () => {
    const habit: Task = {
      ...stretch(),
      subtasks: [{ ...createSubtask('hamstrings', WED_16), completedAt: WED_16.toISOString() }],
    }
    const { user, onComplete } = setup([habit])

    const ready = screen.getByRole('button', { name: 'Mark "stretch" as done today: its checklist is done' })
    expect(ready.className).toContain('border-green-600')

    await user.click(ready)

    expect(screen.queryByRole('alert')).toBeNull()
    await waitFor(() => { expect(onComplete).toHaveBeenCalledWith(habit.id) })
  })
})

describe('skipping today (HAB-31)', () => {
  it('passes today over from the foot of the sheet while today is still to do', async () => {
    const habit = stretch()
    const { user, onSkip } = setup([habit])

    // The card itself carries no skip: it is the sheet's, between Duplicate and Delete.
    expect(screen.queryByRole('button', { name: /^Skip/ })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Edit "stretch"' }))
    const skip = screen.getByRole('button', { name: 'Skip "stretch"' })
    expect(skip.getAttribute('aria-pressed')).toBe('false')
    await user.click(skip)

    expect(onSkip).toHaveBeenCalledWith(habit.id)
  })

  it('says what the skip costs before it is pressed, on the button and in the schedule (HAB-34)', async () => {
    const habit = { ...stretch(), reward: 3 }
    const { user, onSkip } = setup([habit])

    await user.click(screen.getByRole('button', { name: 'Edit "stretch"' }))
    const skip = screen.getByRole('button', { name: 'Skip "stretch". It costs 6 points' })
    expect(skip.textContent).toBe('Skip−6')
    expect(skip.title).toBe('Skip to Sep 17 · It costs 6 points')

    await user.click(screen.getByRole('button', { name: /^Schedule for/ }))
    expect(screen.getByRole('button', { name: 'Skip occurrence' }).title).toBe('Skip to Sep 17 · It costs 6 points')

    await user.click(screen.getByRole('button', { name: 'Skip occurrence' }))
    expect(onSkip).toHaveBeenCalledWith(habit.id)
  })

  it('reads today as skipped, the sheet’s button pressed and taking the skip back', async () => {
    const habit = { ...stretch(), skippedDays: ['2026-09-16'] }
    const { user, onUnskip } = setup([habit], true)

    // In the grid the day is a rest, not a miss and not still to do (HAB-10), and the box says so too.
    expect(screen.getByRole('button', { name: 'Wed, Sep 16 · Skipped' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Mark "stretch" as done today: skipped today' })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Edit "stretch"' }))
    const skipped = screen.getByRole('button', { name: 'Skipped "stretch" today' })
    expect(skipped.getAttribute('aria-pressed')).toBe('true')
    await user.click(skipped)

    expect(onUnskip).toHaveBeenCalledWith(habit.id)
  })

  it('offers no second skip anywhere, so no day arrives already a rest (HAB-32, RPT-35)', async () => {
    const { user } = setup([{ ...stretch(), skippedDays: ['2026-09-16'] }], true)

    await user.click(screen.getByRole('button', { name: 'Edit "stretch"' }))
    await user.click(screen.getByRole('button', { name: /^Schedule for/ }))

    // The rest moved the habit on to tomorrow; passing that over would store a
    // rest for a day nobody has reached. Picking today again is the way back (DUE-26).
    expect(screen.queryByRole('button', { name: 'Skip occurrence' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Tomorrow' })).toHaveProperty('ariaPressed', 'true')
  })

  it('offers no skip once today is done', async () => {
    const { user } = setup([completeTask(stretch(), WED_16)])

    await user.click(screen.getByRole('button', { name: 'Edit "stretch"' }))

    expect(screen.queryByRole('button', { name: /^Skip/ })).toBeNull()
  })
})

describe('a long press on a card (HAB-25, HAB-29)', () => {
  const sheet = () => screen.queryByRole('button', { name: 'Delete "stretch"' })

  it('from a mouse, a right-click, opens its sheet', () => {
    setup([stretch()])

    fireEvent.contextMenu(screen.getByRole('listitem'), { button: 2, buttons: 2 })

    expect(sheet()).not.toBeNull()
  })

  it('from a finger, the phone\'s own, opens nothing: holding a card picks it up', () => {
    setup([stretch()])
    const card = screen.getByRole('listitem')

    fireEvent.touchStart(card, { touches: [{ clientX: 40, clientY: 10 }] })
    const allowed = fireEvent.contextMenu(card)

    expect(sheet()).toBeNull()
    expect(allowed).toBe(false)
  })
})

describe('limited rests (HAB-36 to HAB-40)', () => {
  const LIMITED: HabitRests = { since: '2026-09-01' }

  /** Started Mon 14, done that day, and Tue 15 skipped: the one rest it starts with is spent. */
  function spent(): Task {
    return {
      ...createTask('stretch', { kind: 'daily' }, new Date(2026, 8, 14, 8, 0)),
      doneDays: ['2026-09-14'],
      skippedDays: ['2026-09-15'],
    }
  }

  /**
   * The page as the screen draws it: the limit provided above it, and the
   * habits held in state, a skip changing them only where the rule lets it —
   * the same question useTasks asks (HAB-38).
   */
  function Page({ initial, rests, onSkip }: { initial: Task[]; rests: HabitRests; onSkip: (id: string) => void }) {
    const [habits, setHabits] = useState(initial)
    function skip(id: string): SkipOutcome {
      onSkip(id)
      const habit = habits.find((candidate) => candidate.id === id)
      if (habit !== undefined && isSkipRefused(habit, rests, WED_16)) return 'noRest'
      setHabits((latest) => latest.map((candidate) => (candidate.id === id ? skipOccurrence(candidate, WED_16) : candidate)))
      return 'skipped'
    }
    return (
      <HabitRestsContext value={rests}>
        <HabitList
          actions={{ ...NO_TASK_ACTIONS, skip }}
          habits={habits}
          now={WED_16}
          showDetails={false}
          knownTags={[]}
          lists={[]}
          onSetDay={vi.fn()}
        />
      </HabitRestsContext>
    )
  }

  function setUpPage(initial: Task[], rests: HabitRests = LIMITED) {
    const onSkip = vi.fn()
    render(<Page initial={initial} rests={rests} onSkip={onSkip} />)
    return { user: userEvent.setup(), onSkip }
  }

  const NO_REST = 'No rests left, and this habit has no reward to pay for a skip with. It earns a rest for every 7 days in a row — 6 more to go.'

  it('turns the sheet\u2019s Skip down with no rest left, saying why and changing nothing (HAB-38)', async () => {
    const { user, onSkip } = setUpPage([spent()])

    await user.click(screen.getByRole('button', { name: 'Edit "stretch"' }))
    await user.click(screen.getByRole('button', { name: 'Skip "stretch"' }))

    expect(onSkip).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('alert').textContent).toBe(NO_REST)
    // Today is still to do: the button still offers the skip, and the box no rest.
    expect(screen.getByRole('button', { name: 'Skip "stretch"' }).getAttribute('aria-pressed')).toBe('false')
    expect(screen.queryByRole('button', { name: 'Skipped "stretch" today' })).toBeNull()
  })

  it('turns the schedule\u2019s Skip occurrence down in place, the panel staying open (HAB-38)', async () => {
    const { user } = setUpPage([spent()])

    await user.click(screen.getByRole('button', { name: 'Edit "stretch"' }))
    await user.click(screen.getByRole('button', { name: /^Schedule for/ }))
    await user.click(screen.getByRole('button', { name: 'Skip occurrence' }))

    expect(screen.getByRole('alert').textContent).toBe(NO_REST)
    expect(screen.getByRole('button', { name: 'Skip occurrence' })).toBeTruthy()
  })

  it('skips a habit that has a rest to spend, saying so and costing nothing (HAB-35)', async () => {
    const habit = setReward({ ...spent(), skippedDays: [] }, 3)
    const { user } = setUpPage([habit])

    await user.click(screen.getByRole('button', { name: 'Edit "stretch"' }))
    const button = screen.getByRole('button', { name: 'Skip "stretch". It uses the last rest' })
    expect(button.textContent).toBe('Skip')
    await user.click(button)

    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByRole('button', { name: 'Skipped "stretch" today' })).toBeTruthy()
  })

  it('says how many rests a folded card has, and the way to the next on an open one (HAB-39)', async () => {
    const { user } = setUpPage([spent()])

    expect(screen.getByText('No rests')).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Record of "stretch"' }))
    const rests = screen.getByText('Rests').parentElement as HTMLElement
    expect(within(rests).getByRole('definition').textContent).toBe('0next in 6 days')
  })

  it('skips a habit with no rest left for twice its reward, saying so on the Skip (HAB-40)', async () => {
    const { user } = setUpPage([setReward(spent(), 3)])

    await user.click(screen.getByRole('button', { name: 'Edit "stretch"' }))
    const button = screen.getByRole('button', { name: 'Skip "stretch". It costs 6 points' })
    expect(button.textContent).toBe('Skip−6')
    await user.click(button)

    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByRole('button', { name: 'Skipped "stretch" today' })).toBeTruthy()
  })

  it('reads a skip no rest paid for as skipped all the same (HAB-40)', async () => {
    // Started Sat 12: Sun 13 spends the one rest, Tue 15 has none to spend.
    const habit = {
      ...createTask('stretch', { kind: 'daily' }, new Date(2026, 8, 12, 8, 0)),
      doneDays: ['2026-09-12', '2026-09-14'],
      skippedDays: ['2026-09-13', '2026-09-15'],
    }
    const { user } = setUpPage([habit])

    await user.click(screen.getByRole('button', { name: 'Record of "stretch"' }))

    // By title: the grid is a year of buttons, which a search by role would read one by one.
    expect(screen.getByTitle('Sun, Sep 13 · Skipped')).toBeTruthy()
    expect(screen.getByTitle('Tue, Sep 15 · Skipped')).toBeTruthy()
  })

  it('says nothing of rests while the limit is off, every skip a rest as before', async () => {
    const { user } = setUpPage([spent()], null)

    expect(screen.queryByText('No rests')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Edit "stretch"' }))
    await user.click(screen.getByRole('button', { name: 'Skip "stretch"' }))

    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByRole('button', { name: 'Skipped "stretch" today' })).toBeTruthy()
  })
})

describe('HabitList', () => {
  it('says how to make a habit when there are none (HAB-3)', () => {
    setup([])

    expect(screen.getByText(/Give a task a daily repeat/)).toBeTruthy()
  })

  it('says under the cards that they are the daily tasks (HAB-2)', () => {
    setup([stretch()])

    const caption = screen.getByText('Tasks that repeat every day.')
    const card = screen.getByRole('heading', { name: 'stretch' })
    expect(card.compareDocumentPosition(caption) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('says at its head how many habits are done today, out of those due (HAB-41)', () => {
    const read = createTask('read', { kind: 'daily' }, WED_16)
    const walk = createTask('walk', { kind: 'daily' }, WED_16)
    const resting = skipOccurrence(createTask('rest', { kind: 'daily' }, WED_16), WED_16)
    setup([completeTask(read, WED_16), walk, resting])

    const count = screen.getByText('1 of 2 habits done today')
    const card = screen.getByRole('heading', { name: 'read' })
    expect(count.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.getByText('1/2')).toBeTruthy()
  })

  it('counts nothing while today asks nothing of any habit (HAB-41)', () => {
    setup([skipOccurrence(createTask('rest', { kind: 'daily' }, WED_16), WED_16)])

    expect(screen.queryByText(/done today/)).toBeNull()
  })

  it('ticks today off, and takes it back (HAB-4)', async () => {
    const habit = createTask('stretch', { kind: 'daily' }, WED_16)
    const { user, onComplete } = setup([habit])

    const box = screen.getByRole('button', { name: 'Mark "stretch" as done today' })
    expect(box.getAttribute('aria-pressed')).toBe('false')
    await user.click(box)
    // The tick is shown where it was clicked and lands a moment later (UI-65).
    expect(box.getAttribute('aria-pressed')).toBe('true')
    await waitFor(() => { expect(onComplete).toHaveBeenCalledWith(habit.id) })

    cleanup()
    const second = setup([completeTask(habit, WED_16)])
    await second.user.click(screen.getByRole('button', { name: 'Mark "stretch" as not done today' }))
    expect(second.onUncomplete).toHaveBeenCalledWith(habit.id)
  })

  it('reads the streak and the record out as text (HAB-11)', () => {
    setup([stretch()])

    expect(screen.getByRole('heading', { name: 'stretch' })).toBeTruthy()
    // The folded line's streak, the current streak and the best one.
    expect(screen.getAllByText('2 days')).toHaveLength(3)
    // The last 7 days, the last 30 and the last year are all Mon and Tue, today still to do.
    expect(screen.getAllByText('100%')).toHaveLength(3)
    expect(screen.getByText('Last year')).toBeTruthy()
    expect(screen.getByRole('group', { name: 'Last 52 weeks: done on 2 days' })).toBeTruthy()
  })

  it('marks an earlier day done, and takes a done one back (HAB-16)', async () => {
    const habit = stretch()
    const { user, onSetDay } = setup([habit])

    await user.click(screen.getByRole('button', { name: 'Sun, Sep 13 · Not tracked' }))
    expect(onSetDay).toHaveBeenLastCalledWith(habit.id, '2026-09-13', true)

    const monday = screen.getByRole('button', { name: 'Mon, Sep 14 · Done' })
    expect(monday.getAttribute('aria-pressed')).toBe('true')
    await user.click(monday)
    expect(onSetDay).toHaveBeenLastCalledWith(habit.id, '2026-09-14', false)
  })

  it('folds a card to its streak and last week, and unfolds its record on a tap (HAB-21, HAB-22)', async () => {
    const { user, onComplete } = setup([stretch()])
    const toggle = screen.getByRole('button', { name: 'Record of "stretch"' })
    const title = screen.getByRole('heading', { name: 'stretch' })

    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    // The title is never cut off to make room: the streak and the week are on a line under it.
    expect(title.className).not.toContain('truncate')
    // The ⋮ and chevron sit with the title, not centred in the header, so they
    // do not jump when the glance line goes (HAB-21).
    expect(toggle.parentElement?.className).not.toContain('self-center')
    expect(toggle.parentElement?.className).toContain('self-start')
    expect(screen.getByText('Current streak:').parentElement?.textContent).toBe('Current streak: 2 days')
    const week = screen.getByRole('img', { name: 'Last 7 days: done on 2 days' })
    expect(week.children).toHaveLength(7)
    expect(title.compareDocumentPosition(week) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.queryByRole('list', { name: 'Legend' })).toBeNull()
    const record = document.getElementById(toggle.getAttribute('aria-controls') ?? '')
    expect(record?.className).toContain('hidden')
    expect(record?.contains(screen.getByRole('group', { name: /Last 52 weeks/ }))).toBe(true)

    // Ticking off is not asking for the record.
    await user.click(screen.getByRole('button', { name: 'Mark "stretch" as done today' }))
    await waitFor(() => { expect(onComplete).toHaveBeenCalled() })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')

    await user.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(record?.className).toContain('flex')
    // The streak and the days are in the record now, so the line no longer repeats them.
    expect(screen.queryByText('Current streak:')).toBeNull()
    expect(screen.queryByRole('img', { name: /Last 7 days/ })).toBeNull()
    // The legend names the grid's shades once a card is open (HAB-10).
    const legend = screen.getByRole('list', { name: 'Legend' })
    expect(legend.textContent).toBe('DoneMissedSkippedNot tracked')
    expect(record).toBeTruthy()
    expect(record!.compareDocumentPosition(legend) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    await user.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    expect(record?.className).toContain('hidden')
    expect(screen.queryByRole('list', { name: 'Legend' })).toBeNull()
  })

  it('starts each card open when Show habit details by default is on (HAB-23)', () => {
    setup([stretch()], true)

    expect(screen.getByRole('button', { name: 'Record of "stretch"' }).getAttribute('aria-expanded')).toBe('true')
    expect(screen.queryByText('Current streak:')).toBeNull()
    expect(screen.getByRole('list', { name: 'Legend' })).toBeTruthy()
  })

  it('resets the cards when the default changes (HAB-23)', async () => {
    const habit = stretch()
    const { user, rerender } = setup([habit])
    const props = listProps([habit])

    await user.click(screen.getByRole('button', { name: 'Record of "stretch"' }))
    expect(screen.getByRole('button', { name: 'Record of "stretch"' }).getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('list', { name: 'Legend' })).toBeTruthy()

    rerender(<HabitList {...props} showDetails={true} />)
    expect(screen.getByRole('button', { name: 'Record of "stretch"' }).getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('list', { name: 'Legend' })).toBeTruthy()

    rerender(<HabitList {...props} showDetails={false} />)
    expect(screen.getByRole('button', { name: 'Record of "stretch"' }).getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('list', { name: 'Legend' })).toBeNull()
  })

  it('offers a grip on every card to put the habits in a new order (HAB-27)', async () => {
    const other = { ...createTask('read', { kind: 'daily' }, WED_16), id: 'read-id' }
    const { user } = setup([stretch(), other])

    expect(screen.getAllByRole('button', { name: /^Move "/ }).map((grip) => grip.getAttribute('aria-label')))
      .toEqual(['Move "stretch"', 'Move "read"'])

    // The grip is for carrying the card, not for opening it: it sits outside the line that folds.
    await user.click(screen.getByRole('button', { name: 'Move "stretch"' }))
    expect(screen.getByRole('button', { name: 'Record of "stretch"' }).getAttribute('aria-expanded')).toBe('false')

    // And the card still unfolds on a tap, with the drag listeners on it.
    await user.click(screen.getByRole('button', { name: 'Record of "stretch"' }))
    expect(screen.getByRole('button', { name: 'Record of "stretch"' }).getAttribute('aria-expanded')).toBe('true')
  })

  it('offers no day after today (HAB-18)', () => {
    setup([stretch()])

    expect(screen.queryByRole('button', { name: /Sep 17/ })).toBeNull()
  })

  it('is one stop for Tab, on today, and walks by arrow key (HAB-19)', async () => {
    const habit = stretch()
    const { user, onSetDay } = setup([habit])
    const days = screen.getByRole('group', { name: /Last 52 weeks/ })

    expect(Array.from(days.querySelectorAll('button[tabindex="0"]')).map((button) => button.getAttribute('aria-label')))
      .toEqual(['Wed, Sep 16 · Not done yet'])

    screen.getByRole('button', { name: 'Wed, Sep 16 · Not done yet' }).focus()
    await user.keyboard('{ArrowUp}')
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Tue, Sep 15 · Done')

    await user.keyboard('{ArrowLeft}')
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Tue, Sep 8 · Not tracked')

    // Down to the Tuesday of this week, then no further: tomorrow is not a day yet.
    await user.keyboard('{ArrowRight}{ArrowDown}{ArrowDown}')
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Wed, Sep 16 · Not done yet')

    await user.keyboard('{Enter}')
    expect(onSetDay).toHaveBeenLastCalledWith(habit.id, '2026-09-16', true)
  })

  it('keeps the clock of a timed habit in its sheet, and invites a tick once the goal is reached (TIME-13)', async () => {
    const sport = setTimeGoal(createTask('sport', { kind: 'daily' }, WED_16), 60)
    const { user, onLogTime } = setup([logTime(sport, 60, WED_16), { ...sport, id: 'other', title: 'swim' }])

    expect(screen.getByRole('button', { name: 'Mark "sport" as done today: its time goal is reached' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'Mark "swim" as done today' })).toBeDefined()
    expect(screen.queryByRole('button', { name: /^Time for/ })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Edit "swim"' }))
    const sheet = screen.getByRole('dialog', { name: 'Details of "swim"' })
    await user.click(within(sheet).getByRole('button', { name: 'Time for "swim": 0m of 1h' }))
    await user.click(screen.getByRole('button', { name: 'Log 15m' }))

    expect(onLogTime).toHaveBeenCalledWith('other', 15, null)
  })

  it('opens the sheet of a habit gone to from elsewhere (TIME-20)', () => {
    const scrollIntoView = vi.fn()
    Object.defineProperty(Element.prototype, 'scrollIntoView', { configurable: true, value: scrollIntoView })
    const onRevealed = vi.fn()
    const habit = stretch()
    render(
      <HabitList
        {...listProps([habit, { ...habit, id: 'other', title: 'swim' }])}
        showDetails={false}
        reveal={{ taskId: habit.id, part: 'task' }}
        onRevealed={onRevealed}
      />,
    )

    expect(screen.getByRole('dialog', { name: 'Details of "stretch"' })).toBeDefined()
    expect(screen.queryByRole('dialog', { name: 'Details of "swim"' })).toBeNull()
    expect(screen.queryByRole('dialog', { name: 'Time for "stretch"' })).toBeNull()
    expect(scrollIntoView).toHaveBeenCalledOnce()
    expect(onRevealed).toHaveBeenCalledOnce()
  })

  it('opens a habit’s sheet on its time panel when gone to from the running timer (TIME-20)', () => {
    Object.defineProperty(Element.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() })
    const habit = stretch()
    render(
      <HabitList
        {...listProps([habit])}
        showDetails={false}
        reveal={{ taskId: habit.id, part: 'time' }}
      />,
    )

    expect(screen.getByRole('dialog', { name: 'Details of "stretch"' })).toBeDefined()
    expect(screen.getByRole('dialog', { name: 'Time for "stretch"' })).toBeDefined()
  })

  it('opens the task sheet from the ⋮ without unfolding the card (HAB-25, HAB-22)', async () => {
    layOutTitle()
    const habit = stretch()
    const { user, onRename } = setup([habit])
    const edit = screen.getByRole('button', { name: 'Edit "stretch"' })
    const toggle = screen.getByRole('button', { name: 'Record of "stretch"' })

    expect(edit.getAttribute('aria-haspopup')).toBe('dialog')
    expect(edit.getAttribute('aria-expanded')).toBe('false')
    expect(toggle.getAttribute('aria-expanded')).toBe('false')

    await user.click(edit)
    expect(toggle.getAttribute('aria-expanded')).toBe('false')

    const sheet = screen.getByRole('dialog', { name: 'Details of "stretch"' })
    expect(edit.getAttribute('aria-hidden')).toBe('true')
    await user.click(within(sheet).getByRole('button', { name: 'Edit "stretch"' }))
    const box = screen.getByRole<HTMLInputElement>('textbox', { name: 'Title of "stretch"' })
    await user.clear(box)
    await user.type(box, 'breathe{Enter}')
    expect(onRename).toHaveBeenCalledWith(habit.id, 'breathe')
  })

  it('drops the edit and closes the sheet on Escape in the title box (HAB-26)', async () => {
    layOutTitle()
    const { user, onRename } = setup([stretch()])

    await user.click(screen.getByRole('button', { name: 'Edit "stretch"' }))
    const sheet = screen.getByRole('dialog', { name: 'Details of "stretch"' })
    await user.click(within(sheet).getByRole('button', { name: 'Edit "stretch"' }))
    const box = screen.getByRole<HTMLInputElement>('textbox', { name: 'Title of "stretch"' })
    await user.clear(box)
    await user.type(box, 'breathe{Escape}')

    expect(screen.queryByRole('dialog', { name: 'Details of "stretch"' })).toBeNull()
    expect(onRename).not.toHaveBeenCalled()
  })

  it('closes the sheet on Escape outside the title box (HAB-26)', async () => {
    const { user } = setup([stretch()])

    await user.click(screen.getByRole('button', { name: 'Edit "stretch"' }))
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog', { name: 'Details of "stretch"' })).toBeNull()
  })
})
