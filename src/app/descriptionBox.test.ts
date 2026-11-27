// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { emphasisCommand, fillLine, readBox } from './descriptionBox'
import { describeShortcut } from './notesLabels'

/* TASK-32, JRN-13 refer to wiki/tasks.md and wiki/journal.md. */

const keys = { metaKey: false, ctrlKey: true, altKey: false, shiftKey: false }

describe('the box on the DOM side', () => {
  it('fills one line with its words formatted, and reads it back as written (JRN-13)', () => {
    const box = document.createElement('div')
    fillLine(box, '**Coffee** with *Anna* ~~late~~ - and 2 \\* 3')

    expect(box.textContent).toBe('Coffee with Anna late - and 2 * 3')
    expect(box.querySelector('s')?.textContent).toBe('late')
    expect(readBox(box)).toBe('**Coffee** with *Anna* ~~late~~ - and 2 \\* 3')
  })

  it('reads struck-through words however the browser marks them (TASK-32)', () => {
    const box = document.createElement('div')
    box.innerHTML = 'a <strike>b</strike> <del>c</del> <span style="text-decoration: line-through">d</span>'

    expect(readBox(box)).toBe('a ~~b~~ ~~c~~ ~~d~~')
  })

  it('takes Cmd/Ctrl+Shift+X for strikethrough, leaving Cut alone (TASK-32)', () => {
    expect(emphasisCommand({ ...keys, key: 'X', shiftKey: true })).toBe('strike')
    expect(emphasisCommand({ ...keys, key: 'x' })).toBeNull()
    expect(emphasisCommand({ ...keys, key: 'b' })).toBe('bold')
  })

  it('spells the strikethrough key as the keyboard does', () => {
    expect(describeShortcut('Shift+X', true)).toBe('⇧⌘X')
    expect(describeShortcut('Shift+X', false)).toBe('Ctrl+Shift+X')
    expect(describeShortcut('B', true)).toBe('⌘B')
  })
})
