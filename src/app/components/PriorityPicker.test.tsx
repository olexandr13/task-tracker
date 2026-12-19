// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Priority } from '../../core'
import { PriorityPicker } from './PriorityPicker'

/* The flag that gives a task its priority. TASK ids refer to wiki/tasks.md. */

afterEach(cleanup)

function setup(priority: Priority) {
  const onChange = vi.fn()
  render(<PriorityPicker priority={priority} onChange={onChange} />)
  return { user: userEvent.setup(), onChange }
}

describe('PriorityPicker', () => {
  it('offers high, normal and low, and closes on a choice (TASK-63)', async () => {
    const { user, onChange } = setup('normal')

    await user.click(screen.getByRole('button', { name: 'Priority: Normal' }))
    const choices = screen.getByRole('group', { name: 'Priority' }).querySelectorAll('button')
    expect(Array.from(choices, (choice) => choice.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false'])

    await user.click(screen.getByRole('button', { name: 'High' }))

    expect(onChange).toHaveBeenCalledWith('high')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it.each([
    ['high', 'bg-amber-600/5'],
    ['normal', 'hover:bg-neutral-100'],
    ['low', 'bg-neutral-500/5'],
  ] as const)('tells a %s priority by its colour (TASK-62)', (priority, tone) => {
    setup(priority)

    expect(screen.getByRole('button').classList.contains(tone)).toBe(true)
  })

  it('says what the task already has, and closes on Escape with nothing chosen', async () => {
    const { user, onChange } = setup('low')
    const flag = screen.getByRole('button', { name: 'Priority: Low' })
    expect(flag.getAttribute('title')).toBe('Low priority')

    await user.click(flag)
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onChange).not.toHaveBeenCalled()
  })
})
