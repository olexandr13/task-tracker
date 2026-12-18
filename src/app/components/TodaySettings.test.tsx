// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createList, DEFAULT_TODAY_RULES, type FeaturesOff, type TodayRules } from '../../core'
import { FeaturesContext } from '../features'
import { TodaySettings } from './TodaySettings'

/* What Today asks for first, on Settings. LIST ids refer to wiki/views.md. */

afterEach(cleanup)

const WORK = createList('Work', new Date(2026, 8, 1))

/** The page with its rules held above it, as the screen holds them. */
function setup({ off = [], loading = false }: { off?: FeaturesOff; loading?: boolean } = {}) {
  const held: { rules: TodayRules } = { rules: DEFAULT_TODAY_RULES }
  const onNewTag = vi.fn()
  function Page() {
    const [rules, setRules] = useState(held.rules)
    return (
      <FeaturesContext value={off}>
        <TodaySettings
          rules={rules}
          loading={loading}
          lists={[WORK]}
          knownTags={['health']}
          onChange={(change) => {
            held.rules = change(held.rules)
            setRules(held.rules)
          }}
          onNewTag={onNewTag}
        />
      </FeaturesContext>
    )
  }
  render(<Page />)
  return { user: userEvent.setup(), held, onNewTag }
}

const block = (name: string) => within(screen.getByRole('region', { name }))

describe('TodaySettings (LIST-30)', () => {
  it('turns what must be done on and off by what a task is', async () => {
    const { user, held } = setup()

    await user.click(block('Must do').getByRole('switch', { name: 'It is overdue' }))
    await user.click(block('Must do').getByRole('switch', { name: 'It is set for a certain hour' }))
    await user.click(block('If there’s energy left').getByRole('switch', { name: 'It has a low priority' }))

    expect(held.rules.must).toMatchObject({ overdue: false, highPriority: true, timed: false })
    expect(held.rules.spare.lowPriority).toBe(false)
  })

  it('adds a list to a block, moves it to the other, and takes it off', async () => {
    const { user, held } = setup()

    await user.click(block('Must do').getByRole('button', { name: 'It is in one of these lists' }))
    await user.click(screen.getByRole('button', { name: 'Work' }))
    expect(held.rules.must.lists).toEqual([WORK.id])
    await user.keyboard('{Escape}')

    await user.click(block('If there’s energy left').getByRole('button', { name: 'It is in one of these lists' }))
    await user.click(screen.getByRole('button', { name: 'Work' }))
    expect([held.rules.must.lists, held.rules.spare.lists]).toEqual([[], [WORK.id]])
    await user.keyboard('{Escape}')

    await user.click(screen.getByRole('button', { name: 'Take “Work” off' }))
    expect(held.rules.spare.lists).toEqual([])
  })

  it('adds a tag, keeping one named here for the first time', async () => {
    const { user, held, onNewTag } = setup()

    await user.click(block('Must do').getByRole('button', { name: /^It has one of these tags/ }))
    await user.click(screen.getByRole('button', { name: 'health' }))
    expect(onNewTag).not.toHaveBeenCalled()

    await user.type(screen.getByRole('textbox', { name: 'Tag name' }), 'money{Enter}')
    expect(onNewTag).toHaveBeenCalledExactlyOnceWith('money')
    expect(held.rules.must.tags).toEqual(['health', 'money'])
  })

  it('leaves out lists and tags while they are switched off (FEAT-3)', () => {
    setup({ off: ['lists', 'tags'] })

    expect(screen.queryByText('It is in one of these lists')).toBeNull()
    expect(screen.queryByText('It has one of these tags')).toBeNull()
  })

  it('offers nothing until the account has said how it stands', () => {
    setup({ loading: true })

    expect(screen.queryByRole('switch')).toBeNull()
    expect(screen.getByText('Loading…')).not.toBeNull()
  })
})
