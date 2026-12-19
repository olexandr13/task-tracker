// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { changeJournalText, createJournalEntry, type JournalEntry } from '../../core'
import {
  DEFAULT_JOURNAL_LAYOUT,
  foldJournalSection,
  moveJournalSection,
  type JournalLayout,
} from '../../storage/journalLayoutRepository'
import { JournalPage } from './JournalPage'

/* The journal page. JRN ids refer to wiki/journal.md. */

/** What jsdom has no editing commands for: emphasis put on the selection, as a browser's own command would. */
const WRAPS: Readonly<Record<string, string>> = { bold: 'b', italic: 'i', strikeThrough: 'strike' }
const commands = vi.fn<(command: string) => void>()

beforeEach(() => {
  Object.defineProperty(document, 'execCommand', {
    configurable: true,
    value(command: string) {
      commands(command)
      const tag = WRAPS[command]
      const selection = window.getSelection()
      if (tag === undefined || selection === null || selection.rangeCount === 0 || selection.isCollapsed) return false
      selection.getRangeAt(0).surroundContents(document.createElement(tag))
      return true
    },
  })
})

afterEach(() => {
  cleanup()
  commands.mockReset()
  Reflect.deleteProperty(document, 'execCommand')
})

/** Selects all of a line's words, as dragging across them would. */
function selectAll(box: HTMLElement) {
  const range = document.createRange()
  range.selectNodeContents(box)
  window.getSelection()?.removeAllRanges()
  window.getSelection()?.addRange(range)
}

// Saturday 10 October 2026, nine in the evening.
const NOW = new Date(2026, 9, 10, 21, 0)
const TODAY = '2026-10-10'

/** The page over a journal of its own, the rules applied as the screen would apply them. */
function Journal({
  initial = [],
  initialLayout = DEFAULT_JOURNAL_LAYOUT,
  onRemove = vi.fn(),
}: {
  initial?: JournalEntry[]
  initialLayout?: JournalLayout
  onRemove?: (entry: JournalEntry) => void
}) {
  const [entries, setEntries] = useState(initial)
  const [layout, setLayout] = useState(initialLayout)
  return (
    <JournalPage
      entries={entries}
      now={NOW}
      layout={layout}
      onMove={(moved, over) => { setLayout((current) => moveJournalSection(current, moved, over)) }}
      onFold={(folded, isFolded) => { setLayout((current) => foldJournalSection(current, folded, isFolded)) }}
      onAdd={(section, text, day) => { setEntries((current) => [...current, createJournalEntry(section, text, day, new Date())]) }}
      onChange={(id, text) => { setEntries((current) => current.map((entry) => (entry.id === id ? changeJournalText(entry, text) : entry))) }}
      onRemove={(entry) => {
        onRemove(entry)
        setEntries((current) => current.filter((other) => other.id !== entry.id))
      }}
    />
  )
}

function section(name: string) {
  return within(screen.getByRole('region', { name: new RegExp(name, 'u') }))
}

describe('JournalPage', () => {
  it('asks for insights, good things, achievements, gratitude, what to improve and thoughts, three of each (JRN-1, JRN-3)', () => {
    render(<Journal />)

    for (const name of ['Insights', 'Good things today', 'Achievements', 'Gratitude', 'What to change/improve', 'Thoughts']) {
      expect(section(name).getByRole('img', { name: '0 of 3 written' })).toBeDefined()
    }
    expect(section('Good things today').getByRole('textbox', { name: 'Add a good thing' })).toBeDefined()
    expect(section('Thoughts').getByRole('textbox', { name: 'Add a thought' }).getAttribute('aria-placeholder')).toBe('Anything else on your mind')
  })

  it('writes a line on Enter and leaves the caret waiting for the next (JRN-2)', async () => {
    const user = userEvent.setup()
    render(<Journal />)

    const waiting = section('Achievements').getByRole('textbox', { name: 'Add an achievement' })
    await user.click(waiting)
    await user.keyboard('Ran 5 km{Enter}Fixed the bike{Enter}')

    expect(section('Achievements').getByRole('textbox', { name: 'Achievement 1' }).textContent).toBe('Ran 5 km')
    expect(section('Achievements').getByRole('textbox', { name: 'Achievement 2' }).textContent).toBe('Fixed the bike')
    expect(document.activeElement).toBe(waiting)
    expect(section('Achievements').getByRole('img', { name: '2 of 3 written' })).toBeDefined()
  })

  it('keeps going past three, and says the goal is reached (JRN-3)', async () => {
    const lines = ['a', 'b', 'c'].map((text) => createJournalEntry('gratitude', text, TODAY, NOW))
    const user = userEvent.setup()
    render(<Journal initial={lines} />)

    await user.click(section('Gratitude').getByRole('textbox', { name: 'Add something you’re grateful for' }))
    await user.keyboard('f{Enter}')

    expect(section('Gratitude').getByRole('img', { name: '4 written, 3 reached' })).toBeDefined()
  })

  it('changes a line in place, keeping it on leaving and putting it back on Escape (JRN-4)', async () => {
    const sunny = createJournalEntry('good', 'Sun came out', TODAY, NOW)
    const user = userEvent.setup()
    render(<Journal initial={[sunny]} />)

    const line = section('Good things today').getByRole('textbox', { name: 'Good thing 1' })
    await user.click(line)
    await user.keyboard(' again{Escape}')
    expect(line.textContent).toBe('Sun came out')

    await user.click(line)
    await user.keyboard('{End} again{Enter}')
    expect(section('Good things today').getByRole('textbox', { name: 'Good thing 1' }).textContent).toBe('Sun came out again')
  })

  it('deletes a line emptied, or by its ×, saying which (JRN-5)', async () => {
    const sunny = createJournalEntry('good', 'Sun came out', TODAY, NOW)
    const coffee = createJournalEntry('good', 'Coffee', TODAY, new Date(NOW.getTime() + 1000))
    const onRemove = vi.fn()
    const user = userEvent.setup()
    render(<Journal initial={[sunny, coffee]} onRemove={onRemove} />)

    await user.click(screen.getByRole('button', { name: 'Delete “Coffee”' }))
    expect(onRemove).toHaveBeenLastCalledWith(coffee)

    await user.tripleClick(section('Good things today').getByRole('textbox', { name: 'Good thing 1' }))
    await user.keyboard('{Backspace}{Enter}')
    expect(onRemove).toHaveBeenLastCalledWith(sunny)
    expect(section('Good things today').queryByRole('textbox', { name: 'Good thing 1' })).toBeNull()
  })

  it('keeps the caret in an empty line on Backspace, Enter going on down (JRN-4)', async () => {
    const sunny = createJournalEntry('good', 'Sun came out', TODAY, NOW)
    const user = userEvent.setup()
    render(<Journal initial={[sunny]} />)

    const waiting = section('Good things today').getByRole('textbox', { name: 'Add a good thing' })
    await user.click(waiting)
    await user.keyboard('{Backspace}{Backspace}')
    expect(document.activeElement).toBe(waiting)
    expect(section('Good things today').getByRole('textbox', { name: 'Good thing 1' }).textContent).toBe('Sun came out')

    await user.click(section('Good things today').getByRole('textbox', { name: 'Good thing 1' }))
    await user.keyboard('{Enter}')
    expect(document.activeElement).toBe(waiting)
  })

  it('keeps the days gone by out of sight until asked for, latest day first (JRN-6)', async () => {
    const yesterday = createJournalEntry('achievements', 'Ran 5 km', '2026-10-09', NOW)
    const earlier = createJournalEntry('gratitude', 'A friend called', '2026-10-06', NOW)
    const user = userEvent.setup()
    render(<Journal initial={[earlier, yesterday]} />)

    expect(screen.queryByText('Ran 5 km')).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Show earlier days' }))
    const days = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
    expect(days.slice(-2)).toEqual(['Yesterday', 'Tue, Oct 6'])
    expect(screen.getByText('Ran 5 km')).toBeDefined()

    await user.click(screen.getByRole('button', { name: 'Hide earlier days' }))
    expect(screen.queryByText('Ran 5 km')).toBeNull()
  })

  it('says so when nothing was written before today (JRN-6)', async () => {
    const user = userEvent.setup()
    render(<Journal />)

    await user.click(screen.getByRole('button', { name: 'Show earlier days' }))
    expect(screen.getByText('Nothing written before today.')).toBeDefined()
  })

  it('shows the latest thirty days written at first and more on asking, naming another year (JRN-6, JRN-8)', async () => {
    const days = Array.from({ length: 30 }, (_, at) =>
      createJournalEntry('good', `Day ${String(at)}`, `2026-09-${String(at + 1).padStart(2, '0')}`, NOW),
    )
    const longAgo = createJournalEntry('good', 'Long ago', '2025-10-08', NOW)
    const user = userEvent.setup()
    render(<Journal initial={[longAgo, ...days]} />)

    await user.click(screen.getByRole('button', { name: 'Show earlier days' }))
    expect(screen.getByText('Day 0')).toBeDefined()
    expect(screen.queryByText('Long ago')).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Show more days' }))
    expect(within(screen.getByRole('region', { name: 'Wed, Oct 8, 2025' })).getByText('Long ago')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'Show more days' })).toBeNull()
  })

  it('draws the sections in the order they were moved into, the days gone by too (JRN-11)', async () => {
    const yesterday = [
      createJournalEntry('insights', 'Sleep matters', '2026-10-09', NOW),
      createJournalEntry('thoughts', 'Rain tomorrow', '2026-10-09', NOW),
    ]
    const layout = moveJournalSection(DEFAULT_JOURNAL_LAYOUT, 'thoughts', 'insights')
    const user = userEvent.setup()
    render(<Journal initial={yesterday} initialLayout={layout} />)

    const titles = () => screen.getAllByRole('button', { expanded: true }).map((button) => button.textContent)
    expect(titles().slice(0, 2)).toEqual(['💭Thoughts', '💡Insights'])
    expect(screen.getByRole('button', { name: 'Move “Thoughts”' })).toBeDefined()

    await user.click(screen.getByRole('button', { name: 'Show earlier days' }))
    const yesterdayCard = within(screen.getByRole('region', { name: 'Yesterday' }))
    expect(yesterdayCard.getAllByRole('heading', { level: 4 }).map((heading) => heading.textContent)).toEqual([
      '💭Thoughts',
      '💡Insights',
    ])
  })

  it('folds a section down to its heading and brings it back, its dots still showing (JRN-12)', async () => {
    const sunny = createJournalEntry('good', 'Sun came out', TODAY, NOW)
    const user = userEvent.setup()
    render(<Journal initial={[sunny]} />)

    const heading = section('Good things today').getByRole('button', { name: 'Good things today' })
    expect(heading.getAttribute('aria-expanded')).toBe('true')

    await user.click(heading)
    expect(heading.getAttribute('aria-expanded')).toBe('false')
    expect(section('Good things today').queryByRole('textbox')).toBeNull()
    expect(section('Good things today').getByRole('img', { name: '1 of 3 written' })).toBeDefined()
    expect(section('Insights').getByRole('textbox', { name: 'Add an insight' })).toBeDefined()

    await user.click(heading)
    expect(section('Good things today').getByRole('textbox', { name: 'Good thing 1' }).textContent).toBe('Sun came out')
  })

  it('opens with the sections folded as they were left (JRN-12)', () => {
    render(<Journal initialLayout={foldJournalSection(DEFAULT_JOURNAL_LAYOUT, 'thoughts', true)} />)

    expect(section('Thoughts').queryByRole('textbox')).toBeNull()
    expect(section('Thoughts').getByRole('button', { name: 'Thoughts' }).getAttribute('aria-expanded')).toBe('false')
  })

  it('reads a line formatted as it was written, never its markers, and names it plainly (JRN-13)', () => {
    const coffee = createJournalEntry('good', '**Coffee** with *Anna*, ~~late~~', TODAY, NOW)
    render(<Journal initial={[coffee]} />)

    const line = section('Good things today').getByRole('textbox', { name: 'Good thing 1' })
    expect(line.textContent).toBe('Coffee with Anna, late')
    expect(line.querySelector('strong')?.textContent).toBe('Coffee')
    expect(line.querySelector('em')?.textContent).toBe('Anna')
    expect(line.querySelector('s')?.textContent).toBe('late')
    expect(screen.getByRole('button', { name: 'Delete “Coffee with Anna, late”' })).toBeDefined()
  })

  it('shows a day gone by formatted as it was written (JRN-6, JRN-13)', async () => {
    const yesterday = createJournalEntry('achievements', 'Ran **5 km**', '2026-10-09', NOW)
    const user = userEvent.setup()
    render(<Journal initial={[yesterday]} />)

    await user.click(screen.getByRole('button', { name: 'Show earlier days' }))
    expect(within(screen.getByRole('region', { name: 'Yesterday' })).getByText('5 km').tagName).toBe('STRONG')
  })

  it('puts bold, italic and strikethrough on with the keys, keeping them in the line written (JRN-13)', async () => {
    const user = userEvent.setup()
    render(<Journal />)

    const waiting = section('Achievements').getByRole('textbox', { name: 'Add an achievement' })
    await user.click(waiting)
    await user.keyboard('Ran 5 km')
    selectAll(waiting)
    await user.keyboard('{Meta>}b{/Meta}')
    expect(commands).toHaveBeenLastCalledWith('bold')
    await user.keyboard('{Control>}i{/Control}')
    expect(commands).toHaveBeenLastCalledWith('italic')
    await user.keyboard('{Meta>}{Shift>}x{/Shift}{/Meta}')
    expect(commands).toHaveBeenLastCalledWith('strikeThrough')
    await user.keyboard('{Enter}')

    const written = section('Achievements').getByRole('textbox', { name: 'Achievement 1' })
    expect(written.textContent).toBe('Ran 5 km')
    expect(written.querySelector('s strong em')?.textContent).toBe('Ran 5 km')
  })

  it('shows the formatting buttons over a section while one of its lines is written (JRN-13)', async () => {
    const sunny = createJournalEntry('good', 'Sun came out', TODAY, NOW)
    const user = userEvent.setup()
    render(<Journal initial={[sunny]} />)

    expect(screen.queryByRole('toolbar')).toBeNull()

    const line = section('Good things today').getByRole('textbox', { name: 'Good thing 1' })
    await user.click(line)
    const tools = section('Good things today').getByRole('toolbar', { name: 'Formatting “Good things today”' })
    expect(within(tools).getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual([
      'Bold',
      'Italic',
      'Strikethrough',
    ])

    selectAll(line)
    await user.click(within(tools).getByRole('button', { name: 'Strikethrough' }))
    expect(commands).toHaveBeenLastCalledWith('strikeThrough')
    expect(document.activeElement).toBe(line)

    await user.click(section('Insights').getByRole('textbox', { name: 'Add an insight' }))
    expect(section('Good things today').queryByRole('toolbar')).toBeNull()
    expect(section('Good things today').getByRole('textbox', { name: 'Good thing 1' }).querySelector('s')?.textContent).toBe(
      'Sun came out',
    )
  })
})
