// @vitest-environment jsdom
import { useState } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { bindTag, createCategory, type Category, type CategoryChoice } from '../../core'
import { CategoryFilter } from './CategoryFilter'

/* The strip of categories over the tasks. BAL ids refer to wiki/balance.md. */

afterEach(cleanup)

const WORK = bindTag(createCategory('Work', new Date(2026, 8, 1)), 'job')
const REST = bindTag(createCategory('Rest', new Date(2026, 8, 2)), 'walk')
const BARE = createCategory('Chores', new Date(2026, 8, 3))

function Filter({ categories }: { categories: readonly Category[] }) {
  const [chosen, setChosen] = useState<readonly CategoryChoice[]>([])
  return <CategoryFilter categories={categories} chosen={chosen} onChange={setChosen} />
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

  it('takes several at once, and one off when pressed again (BAL-22)', async () => {
    const user = userEvent.setup()
    render(<Filter categories={[WORK, REST]} />)

    await user.click(screen.getByRole('button', { name: 'Work' }))
    await user.click(screen.getByRole('button', { name: 'Other' }))
    expect(pressed()).toEqual(['Work', 'Other'])

    await user.click(screen.getByRole('button', { name: 'Work' }))
    expect(pressed()).toEqual(['Other'])
  })

  it('has Show all only while something is chosen, which turns it all off (BAL-22)', async () => {
    const user = userEvent.setup()
    render(<Filter categories={[WORK, REST]} />)
    expect(screen.queryByRole('button', { name: 'Show all' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Work' }))
    await user.click(screen.getByRole('button', { name: 'Rest' }))
    await user.click(screen.getByRole('button', { name: 'Show all' }))
    expect(names()).toEqual(['Work', 'Rest', 'Other'])
    expect(pressed()).toEqual([])
  })
})
