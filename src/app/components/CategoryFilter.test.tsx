// @vitest-environment jsdom
import { useState } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { bindTag, createCategory, type Category, type CategoryChoice } from '../../core'
import { FILTER_NO_TASKS } from '../balanceLabels'
import { CategoryFilter } from './CategoryFilter'

/* The strip of categories over the tasks. BAL ids refer to wiki/balance.md. */

afterEach(cleanup)

const WORK = bindTag(createCategory('Work', new Date(2026, 8, 1)), 'job')
const REST = bindTag(createCategory('Rest', new Date(2026, 8, 2)), 'walk')
const BARE = createCategory('Chores', new Date(2026, 8, 3))

interface FilterProps {
  categories: readonly Category[]
  withTasks?: ReadonlySet<CategoryChoice> | null
  from?: readonly CategoryChoice[]
}

function Filter({ categories, withTasks = null, from = [] }: FilterProps) {
  const [chosen, setChosen] = useState<readonly CategoryChoice[]>(from)
  return <CategoryFilter categories={categories} chosen={chosen} withTasks={withTasks} onChange={setChosen} />
}

const names = () => screen.queryAllByRole('button').map((button) => button.textContent)
const pressed = () =>
  screen.queryAllByRole('button', { pressed: true }).map((button) => button.textContent)

describe('CategoryFilter', () => {
  it('offers each category with a tag, in the order given, then Other (BAL-22)', () => {
    render(<Filter categories={[REST, WORK, BARE]} />)
    expect(names()).toEqual(['Rest', 'Work', 'Other'])
    expect(pressed()).toEqual([])
  })

  it('is not there while no category has a tag (BAL-22)', () => {
    render(<Filter categories={[BARE]} />)
    expect(screen.queryByRole('group')).toBeNull()
  })

  it('chooses one in place of another, and takes it off when pressed again (BAL-22)', async () => {
    const user = userEvent.setup()
    render(<Filter categories={[WORK, REST]} />)

    await user.click(screen.getByRole('button', { name: 'Work' }))
    await user.click(screen.getByRole('button', { name: 'Other' }))
    expect(pressed()).toEqual(['Other'])

    await user.click(screen.getByRole('button', { name: 'Other' }))
    expect(pressed()).toEqual([])
  })

  it.each(['Shift', 'Meta', 'Control'])('adds and takes off one alone with %s held (BAL-22)', async (key) => {
    const user = userEvent.setup()
    render(<Filter categories={[WORK, REST]} />)

    await user.click(screen.getByRole('button', { name: 'Work' }))
    await user.keyboard(`{${key}>}`)
    await user.click(screen.getByRole('button', { name: 'Rest' }))
    await user.click(screen.getByRole('button', { name: 'Other' }))
    expect(pressed()).toEqual(['Work', 'Rest', 'Other'])

    await user.click(screen.getByRole('button', { name: 'Work' }))
    expect(pressed()).toEqual(['Rest', 'Other'])
  })

  it('leaves only the one pressed plainly when several are chosen (BAL-22)', async () => {
    const user = userEvent.setup()
    render(<Filter categories={[WORK, REST]} />)

    await user.click(screen.getByRole('button', { name: 'Work' }))
    await user.keyboard('{Shift>}')
    await user.click(screen.getByRole('button', { name: 'Rest' }))
    await user.keyboard('{/Shift}')
    await user.click(screen.getByRole('button', { name: 'Work' }))
    expect(pressed()).toEqual(['Work'])
  })

  it('leaves out Other with no tasks, and marks a category with none, which can still be pressed (BAL-26)', async () => {
    const user = userEvent.setup()
    render(<Filter categories={[WORK, REST]} withTasks={new Set([WORK.id])} />)
    expect(names()).toEqual(['Work', 'Rest'])
    expect(screen.getByRole('button', { name: 'Work' }).title).toBe('')

    const rest = screen.getByRole('button', { name: 'Rest' })
    expect(rest.title).toBe(FILTER_NO_TASKS)
    await user.click(rest)
    expect(pressed()).toEqual(['Rest'])
  })

  it('keeps Other while it is chosen, to be taken off (BAL-26)', async () => {
    const user = userEvent.setup()
    render(<Filter categories={[WORK]} withTasks={new Set([WORK.id])} from={['other']} />)
    expect(pressed()).toEqual(['Other'])

    await user.click(screen.getByRole('button', { name: 'Other' }))
    expect(names()).toEqual(['Work'])
  })

  it('has Show all only while something is chosen, which turns it all off (BAL-22)', async () => {
    const user = userEvent.setup()
    render(<Filter categories={[WORK, REST]} />)
    expect(screen.queryByRole('button', { name: 'Show all' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Work' }))
    await user.keyboard('{Shift>}')
    await user.click(screen.getByRole('button', { name: 'Rest' }))
    await user.keyboard('{/Shift}')
    await user.click(screen.getByRole('button', { name: 'Show all' }))
    expect(names()).toEqual(['Work', 'Rest', 'Other'])
    expect(pressed()).toEqual([])
  })
})
