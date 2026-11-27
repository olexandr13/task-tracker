import type { ReactNode } from 'react'
import type { EmphasisCommand } from '../descriptionBox'
import { EMPHASIS_SHORTCUTS, describeShortcut, FORMAT_LABELS, type FormatCommand } from '../notesLabels'

const tool =
  'grid size-9 shrink-0 place-items-center rounded-lg text-base leading-none transition-colors md:size-7 md:text-sm'
const toolOff =
  'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100'
const toolOn = 'bg-blue-600/10 text-blue-600 hover:bg-blue-600/15 dark:bg-blue-400/15 dark:text-blue-300'

/** Whether shortcuts are spelled with ⌘ here. */
const onMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/u.test(navigator.userAgent)

/** What an emphasis button shows: the letter, drawn the way it makes words. */
export function EmphasisGlyph({ command }: { command: EmphasisCommand }) {
  if (command === 'bold') return <span className="font-bold">B</span>
  if (command === 'italic') return <span className="font-serif italic">I</span>
  return <span className="line-through">S</span>
}

interface FormatToolProps {
  command: FormatCommand
  pressed: boolean
  onPress: (command: FormatCommand) => void
  /** Left out of the Tab order where the keys do the same and Tab would leave the box (JRN-13). */
  tabIndex?: number
  children: ReactNode
}

/**
 * One formatting button (NOTE-7, JRN-13). A press never takes the caret out of
 * the box it formats — on a phone it would put the keyboard away as well — nor
 * picks up what it sits on, and it says the key that does the same, where
 * there is one.
 */
export function FormatTool({ command, pressed, onPress, tabIndex, children }: FormatToolProps) {
  const shortcut = (EMPHASIS_SHORTCUTS as Partial<Record<FormatCommand, string>>)[command]
  const name = FORMAT_LABELS[command]

  return (
    <button
      type="button"
      tabIndex={tabIndex}
      aria-label={name}
      aria-pressed={pressed}
      title={shortcut === undefined ? name : `${name} (${describeShortcut(shortcut, onMac)})`}
      onMouseDown={(event) => {
        event.preventDefault()
        event.stopPropagation()
      }}
      onTouchStart={(event) => { event.stopPropagation() }}
      onClick={() => { onPress(command) }}
      className={`relative ${tool} ${pressed ? toolOn : toolOff}`}
    >
      {children}
    </button>
  )
}
