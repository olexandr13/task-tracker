// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { completeTask, createTask, DEFAULT_TODAY_RULES, setDueDate, setPriority, type Priority, type Task } from '../../core'
import { ProgressPanel } from './ProgressPanel'

/* The bars beside the tasks. PROG ids refer to wiki/progress.md. */

const NOW = new Date(2026, 8, 16, 12, 0)

afterEach(cleanup)

function task(priority: Priority, done = false): Task {
  const open = setPriority(setDueDate(createTask('a task', null, NOW), '2026-09-16'), priority)
  return done ? completeTask(open, NOW) : open
}

function todayBar(tasks: Task[]) {
  render(<ProgressPanel tasks={tasks} plan={{ rules: DEFAULT_TODAY_RULES, lists: [] }} now={NOW} />)
  return screen.getByRole('progressbar', { name: 'Today' })
}

/** The caption is the same on all three bars here, every task being due today. */
const captioned = (text: string) => screen.queryAllByText(text).length === 3

describe('ProgressPanel', () => {
  it('names what must be done while any of it is left, whatever else is finished (PROG-9)', () => {
    const bar = todayBar([task('high', true), task('high'), task('normal', true), task('low')])

    expect(captioned('Must do · 1/2')).toBe(true)
    expect(bar.getAttribute('aria-valuenow')).toBe('50')
    expect(bar.getAttribute('aria-valuetext')).toBe(
      '2/4 · 2 left, Must do · 1/2, Nice to do · 1/1, If there’s energy left · 0/1',
    )
  })

  it('ticks a milestone reached and names the next one (PROG-9, PROG-18)', () => {
    const bar = todayBar([task('high', true), task('normal'), task('low')])

    expect(captioned('Nice to do · 0/1')).toBe(true)
    expect(bar.querySelectorAll('svg')).toHaveLength(1)
  })

  it('draws what is done past the next milestone paler, until that one is reached (PROG-18)', () => {
    const fills = (bar: HTMLElement) =>
      [...bar.querySelectorAll(':scope > div > div')].map((fill) => fill.className.includes('bg-green-600/40'))

    expect(fills(todayBar([task('high'), task('normal', true)]))).toEqual([false, true])
    cleanup()
    expect(fills(todayBar([task('high', true), task('normal', true), task('low')]))).toEqual([false, false, false])
  })

  it('says all is done once every milestone is reached (PROG-11)', () => {
    const bar = todayBar([task('high', true), task('low', true)])

    expect(captioned('All done')).toBe(true)
    expect(bar.querySelectorAll('svg')).toHaveLength(2)
  })

  it('has no milestones with nothing due (PROG-12)', () => {
    const bar = todayBar([])

    expect(captioned('Nothing due')).toBe(true)
    expect(bar.getAttribute('aria-valuetext')).toBe('Nothing due')
  })
})
