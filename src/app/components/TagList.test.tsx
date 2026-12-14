// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Hue, TagSummary } from '../../core'
import { WAYS_OUT } from '../../test/confirmSheet'
import { TagColorsContext } from '../tagColors'
import { TagList } from './TagList'

/* The Tags page. TAG ids refer to wiki/tags.md. */

afterEach(cleanup)

function setUp(
  tags: readonly TagSummary[],
  {
    onAdd = vi.fn(() => true),
    onRename = vi.fn(() => true),
    onOpen = vi.fn(),
    onDelete = vi.fn(),
    onRecolor = vi.fn(),
    colors = new Map<string, Hue>(),
  } = {},
) {
  render(
    <TagColorsContext value={colors}>
      <TagList tags={tags} onOpen={onOpen} onAdd={onAdd} onRename={onRename} onDelete={onDelete} onRecolor={onRecolor} />
    </TagColorsContext>,
  )
  return { onAdd, onRename, onOpen, onDelete, onRecolor }
}

describe('TagList', () => {
  it('lists every tag with how many of its tasks are still to do (TAG-18, TAG-19)', () => {
    setUp([{ name: 'home', open: 0 }, { name: 'work', open: 3 }])

    expect(screen.getAllByRole('button', { name: /^(home|work)/ }).map((button) => button.textContent)).toEqual([
      'home',
      'work3',
    ])
    expect(screen.getByRole('button', { name: 'work: 3 to do' })).toBeDefined()
  })

  it('says each tag\'s colour on its colour button, or that it has none (TAG-26)', () => {
    setUp([{ name: 'home', open: 0 }, { name: 'work', open: 1 }], { colors: new Map([['work', 'teal']]) })

    expect(screen.getByRole('button', { name: 'Color of home: No color' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'Color of work: Teal' })).toBeDefined()
  })

  it('gives a tag a colour from its colour button, and takes it away again (TAG-26)', async () => {
    const user = userEvent.setup()
    const { onRecolor, onOpen } = setUp([{ name: 'work', open: 1 }], { colors: new Map([['work', 'teal']]) })

    await user.click(screen.getByRole('button', { name: 'Color of work: Teal' }))
    expect(screen.getByRole('button', { name: 'Teal', pressed: true })).toBeDefined()
    // Sixteen: the wheel's eight, then the tags' own.
    expect(within(screen.getByRole('group', { name: 'Colors' })).getAllByRole('button')).toHaveLength(16)
    expect(screen.getByRole('button', { name: 'Fuchsia' })).toBeDefined()
    await user.click(screen.getByRole('button', { name: 'Pink' }))
    expect(onRecolor).toHaveBeenLastCalledWith('work', 'pink')
    expect(screen.queryByRole('dialog')).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Color of work: Teal' }))
    await user.click(screen.getByRole('button', { name: 'No color' }))
    expect(onRecolor).toHaveBeenLastCalledWith('work', null)
    expect(onOpen).not.toHaveBeenCalled()
  })

  it('opens a tag\'s list when a tag is clicked (TAG-18)', async () => {
    const user = userEvent.setup()
    const { onOpen } = setUp([{ name: 'work', open: 1 }])

    await user.click(screen.getByRole('button', { name: /^work/ }))

    expect(onOpen).toHaveBeenCalledWith('work')
  })

  it('deletes a tag from its button once asked in a sheet, saying the tasks stay (TAG-22)', async () => {
    const user = userEvent.setup()
    const { onOpen, onDelete } = setUp([{ name: 'work', open: 1 }])

    await user.click(screen.getByRole('button', { name: 'Delete the tag "work"' }))

    const sheet = screen.getByRole('dialog', { name: 'Delete the tag "work"?' })
    expect([...sheet.querySelectorAll('p')].map((line) => line.textContent)).toEqual([
      'It comes off every task that carries it.',
      'The tasks themselves are not deleted.',
    ])
    expect(onDelete).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: 'Delete' }))
    expect(onDelete).toHaveBeenCalledExactlyOnceWith('work')
    expect(onOpen).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it.each(WAYS_OUT)('deletes nothing when %s closes the sheet (TAG-22)', async (_, leave) => {
    const user = userEvent.setup()
    const { onOpen, onDelete } = setUp([{ name: 'work', open: 1 }])

    await user.click(screen.getByRole('button', { name: 'Delete the tag "work"' }))
    await leave(user)

    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onDelete).not.toHaveBeenCalled()
    expect(onOpen).not.toHaveBeenCalled()
  })

  it('stops asking once the tag is gone from elsewhere (TAG-22)', async () => {
    const user = userEvent.setup()
    const onDelete = vi.fn()
    const props = { onOpen: vi.fn(), onAdd: vi.fn(() => true), onRename: vi.fn(() => true), onDelete, onRecolor: vi.fn() }
    const { rerender } = render(<TagList tags={[{ name: 'work', open: 1 }]} {...props} />)

    await user.click(screen.getByRole('button', { name: 'Delete the tag "work"' }))
    rerender(<TagList tags={[]} {...props} />)
    expect(screen.queryByRole('dialog')).toBeNull()

    // Made again under the same name, it is not asked about by itself.
    rerender(<TagList tags={[{ name: 'work', open: 0 }]} {...props} />)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onDelete).not.toHaveBeenCalled()
  })

  it('turns a tag\'s name into a box with the caret in it from its rename button (TAG-24)', async () => {
    const user = userEvent.setup()
    setUp([{ name: 'work', open: 1 }])

    await user.click(screen.getByRole('button', { name: 'Rename the tag "work"' }))

    const box = screen.getByRole('textbox', { name: 'Name of the tag "work"' })
    expect(box).toHaveProperty('value', 'work')
    expect(document.activeElement).toBe(box)
  })

  it('renames on Enter, without a # in front, and closes the box (TAG-24)', async () => {
    const user = userEvent.setup()
    const { onRename } = setUp([{ name: 'work', open: 1 }])

    await user.click(screen.getByRole('button', { name: 'Rename the tag "work"' }))
    await user.keyboard('{Control>}a{/Control}#office{Enter}')

    expect(onRename).toHaveBeenCalledWith('work', 'office')
    expect(screen.queryByRole('textbox', { name: 'Name of the tag "work"' })).toBeNull()
  })

  it('leaves the tag named as it was on Escape, and renames nothing onto its own name (TAG-25)', async () => {
    const user = userEvent.setup()
    const { onRename } = setUp([{ name: 'work', open: 1 }])

    await user.click(screen.getByRole('button', { name: 'Rename the tag "work"' }))
    await user.keyboard('{Control>}a{/Control}office{Escape}')
    expect(screen.getByRole('button', { name: 'work: 1 to do' })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Rename the tag "work"' }))
    await user.keyboard('{Enter}')

    expect(onRename).not.toHaveBeenCalled()
    expect(screen.queryByRole('textbox', { name: 'Name of the tag "work"' })).toBeNull()
  })

  it('says so rather than renaming onto another tag\'s name, keeping the box open (TAG-24)', async () => {
    const user = userEvent.setup()
    setUp([{ name: 'home', open: 0 }, { name: 'work', open: 1 }], { onRename: vi.fn(() => false) })

    await user.click(screen.getByRole('button', { name: 'Rename the tag "work"' }))
    await user.keyboard('{Control>}a{/Control}Home{Enter}')

    expect(screen.getByRole('alert').textContent).toBe('There is a tag called that already.')
    expect(screen.getByRole('textbox', { name: 'Name of the tag "work"' })).toHaveProperty('value', 'Home')
  })

  it('renames nothing to a name a tag cannot have, and says why (TAG-3, TAG-24)', async () => {
    const user = userEvent.setup()
    const { onRename } = setUp([{ name: 'work', open: 1 }])

    await user.click(screen.getByRole('button', { name: 'Rename the tag "work"' }))
    await user.keyboard('{Control>}a{/Control}two words{Enter}')

    expect(onRename).not.toHaveBeenCalled()
    expect(screen.getByRole('alert').textContent).toMatch(/A tag is one word/)
    expect(screen.getByRole('textbox', { name: 'Name of the tag "work"' })).toHaveProperty('value', 'two words')
  })

  it('says how to make a tag when there are none (TAG-20)', () => {
    setUp([])

    expect(screen.getByText(/No tags yet/)).toBeDefined()
  })

  it('makes a tag from the box on Enter, without its #, and empties the box (TAG-23)', async () => {
    const user = userEvent.setup()
    const { onAdd } = setUp([])
    const box = screen.getByRole('textbox', { name: 'Name of the new tag' })

    await user.type(box, '#reading{Enter}')

    expect(onAdd).toHaveBeenCalledWith('reading')
    expect((box as HTMLInputElement).value).toBe('')
  })

  it('says so, and keeps what was typed, when there is a tag of that name already (TAG-23)', async () => {
    const user = userEvent.setup()
    const { onAdd } = setUp([{ name: 'work', open: 0 }], { onAdd: vi.fn(() => false) })
    const box = screen.getByRole('textbox', { name: 'Name of the new tag' })

    await user.type(box, 'Work')
    await user.click(screen.getByRole('button', { name: 'Add' }))

    expect(onAdd).toHaveBeenCalledWith('Work')
    expect(screen.getByRole('alert').textContent).toBe('There is a tag called that already.')
    expect((box as HTMLInputElement).value).toBe('Work')
  })

  it('makes nothing from a name a tag cannot have, and says why (TAG-3, TAG-23)', async () => {
    const user = userEvent.setup()
    const { onAdd } = setUp([])

    await user.type(screen.getByRole('textbox', { name: 'Name of the new tag' }), 'two words{Enter}')

    expect(onAdd).not.toHaveBeenCalled()
    expect(screen.getByRole('alert').textContent).toMatch(/A tag is one word/)
    expect((screen.getByRole('button', { name: 'Add' }) as HTMLButtonElement).disabled).toBe(true)
  })
})
