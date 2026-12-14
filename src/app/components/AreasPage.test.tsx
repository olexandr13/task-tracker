// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { bindTag, completeTask, createArea, createTask, MAX_AREAS, setDueDate, type Area, type Task } from '../../core'
import { AreasPage } from './AreasPage'

/* The Areas of life page. AREA ids refer to wiki/areas.md. */

afterEach(cleanup)

// Wednesday 16 September 2026, mid-morning; the week runs Mon 14 to Sun 20.
const NOW = new Date(2026, 8, 16, 10, 0)

const HEALTH = bindTag(createArea('Health', new Date(2026, 8, 1)), 'gym')
const CAREER = bindTag(createArea('Career', new Date(2026, 8, 2)), 'job')

function task(title: string, tags: readonly string[], due: string, done = false): Task {
  const made = setDueDate({ ...createTask(title, null, new Date(2026, 8, 14)), tags }, due)
  return done ? completeTask(made, NOW) : made
}

function setUp(
  { areas = [HEALTH, CAREER], tasks = [] as readonly Task[] } = {} as { areas?: readonly Area[]; tasks?: readonly Task[] },
) {
  const handlers = {
    onAdd: vi.fn(() => true),
    onRename: vi.fn(() => true),
    onMove: vi.fn(),
    onRecolor: vi.fn(),
    onBind: vi.fn(),
    onUnbind: vi.fn(),
    onDelete: vi.fn(),
  }
  render(<AreasPage areas={areas} tasks={tasks} knownTags={['gym', 'job']} now={NOW} {...handlers} />)
  return { user: userEvent.setup(), ...handlers }
}

const legend = () =>
  within(screen.getByRole('list', { name: 'Areas on the wheel' }))
    .getAllByRole('listitem')
    .map((row) => row.textContent)

describe('the wheel of life (AREA-6 to AREA-8)', () => {
  const tasks = [
    task('run', ['gym'], '2026-09-16', true),
    task('swim', ['gym'], '2026-09-16'),
    task('report', ['job'], '2026-09-18'),
    task('call mum', [], '2026-09-16'),
  ]

  it('opens on today, each area with its tasks and how many are done', () => {
    setUp({ tasks })

    expect(legend()).toEqual(['Health1 of 2 done', 'CareerNo tasks'])
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe(
      'Wheel of life today. Health: 1 of 2 done; Career: no tasks.',
    )
    expect(screen.getByText(/1 task today is in no area/)).toBeDefined()
  })

  it('counts the week instead once Week is chosen', async () => {
    const { user } = setUp({ tasks })

    await user.click(screen.getByRole('radio', { name: 'Week' }))

    expect(legend()).toEqual(['Health1 of 2 done', 'Career0 of 1 done'])
  })

  it('says so when no area has anything in the period', () => {
    setUp({ tasks: [] })

    expect(screen.getByText('No tasks in your areas today.')).toBeDefined()
  })

  it('draws no wheel before there is an area, and says how to begin (AREA-5)', () => {
    setUp({ areas: [] })

    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.getByText(/No areas yet/)).toBeDefined()
  })
})

describe('the areas (AREA-2 to AREA-4, AREA-9)', () => {
  it('adds an area by name, and empties the box for the next', async () => {
    const { user, onAdd } = setUp()

    await user.type(screen.getByRole('textbox', { name: 'Name of the new area' }), 'Family{Enter}')

    expect(onAdd).toHaveBeenCalledWith('Family')
    expect((screen.getByRole('textbox', { name: 'Name of the new area' }) as HTMLInputElement).value).toBe('')
  })

  it('says why a name is refused rather than adding nothing silently', async () => {
    const { user, onAdd } = setUp()
    onAdd.mockReturnValue(false)

    await user.click(screen.getByRole('button', { name: 'Add' }))
    expect(screen.getByRole('alert').textContent).toBe('Type a name for the area first.')

    await user.type(screen.getByRole('textbox', { name: 'Name of the new area' }), 'health{Enter}')
    expect(screen.getByRole('alert').textContent).toBe('There is an area called that already.')
  })

  it('refuses one more than the wheel has room for, saying so', async () => {
    const full = Array.from({ length: MAX_AREAS }, (_, index) => createArea(`Area ${String(index)}`))
    const { user, onAdd } = setUp({ areas: full })

    await user.type(screen.getByRole('textbox', { name: 'Name of the new area' }), 'Fun{Enter}')

    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByRole('alert').textContent).toMatch(/up to 12 areas/)
  })

  it('renames an area in place, and Escape gives the rename up', async () => {
    const { user, onRename } = setUp()

    await user.click(screen.getByRole('button', { name: 'Rename the area "Health"' }))
    const box = screen.getByRole('textbox', { name: 'Name of the area "Health"' })
    await user.clear(box)
    await user.type(box, 'Body{Enter}')
    expect(onRename).toHaveBeenCalledWith(HEALTH.id, 'Body')

    await user.click(screen.getByRole('button', { name: 'Rename the area "Career"' }))
    await user.type(screen.getByRole('textbox', { name: 'Name of the area "Career"' }), 'x{Escape}')
    expect(onRename).toHaveBeenCalledTimes(1)
  })

  it('unbinds a tag from its chip and deletes an area from its ×', async () => {
    const { user, onUnbind, onDelete } = setUp()

    await user.click(screen.getByRole('button', { name: 'Unbind "gym" from Health' }))
    await user.click(screen.getByRole('button', { name: 'Delete the area "Career"' }))

    expect(onUnbind).toHaveBeenCalledWith(HEALTH.id, 'gym')
    expect(onDelete).toHaveBeenCalledWith(CAREER.id)
  })
})

describe('the order of priority (AREA-14)', () => {
  it('says the areas are listed by priority and offers each a grip to move it by', () => {
    setUp()

    expect(screen.getByText(/Listed by priority, most important first/)).toBeDefined()
    expect(screen.getByRole('button', { name: 'Move the area “Health”' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'Move the area “Career”' })).toBeDefined()
  })

  it('says nothing of an order with a single area', () => {
    setUp({ areas: [HEALTH] })

    expect(screen.queryByText(/Listed by priority/)).toBeNull()
  })
})

describe('area colours (AREA-15)', () => {
  it('says each area’s colour on its swatch, automatic ones as such', () => {
    setUp({ areas: [HEALTH, { ...CAREER, color: 'violet' }] })

    expect(screen.getByRole('button', { name: 'Color of Health: Automatic, blue' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'Color of Career: Violet' })).toBeDefined()
  })

  it('chooses a colour from the swatch’s panel, which closes on the choice, and goes back to automatic', async () => {
    const { user, onRecolor } = setUp({ areas: [HEALTH, { ...CAREER, color: 'violet' }] })

    await user.click(screen.getByRole('button', { name: 'Color of Health: Automatic, blue' }))
    expect(screen.getByRole('button', { name: 'Automatic', pressed: true })).toBeDefined()
    // The wheel's eight alone: the tags' own colours are not an area's.
    expect(screen.queryByRole('button', { name: 'Fuchsia' })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Pink' }))
    expect(onRecolor).toHaveBeenCalledWith(HEALTH.id, 'pink')
    expect(screen.queryByRole('button', { name: 'Pink' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Color of Career: Violet' }))
    expect(screen.getByRole('button', { name: 'Violet', pressed: true })).toBeDefined()
    await user.click(screen.getByRole('button', { name: 'Automatic' }))
    expect(onRecolor).toHaveBeenCalledWith(CAREER.id, null)
  })
})
