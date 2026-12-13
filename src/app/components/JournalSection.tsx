import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useEffect, useId, useRef, useState, type ClipboardEvent, type HTMLAttributes, type KeyboardEvent } from 'react'
import {
  isJournalText,
  JOURNAL_GOAL,
  journalPlainText,
  MAX_JOURNAL_TEXT_LENGTH,
  type JournalEntry,
  type JournalEntryId,
  type JournalSection as Section,
} from '../../core'
import {
  caretAtEdge,
  EMPHASIS_COMMANDS,
  emphasisCommand,
  fillLine,
  formatsAtSelection,
  placeCaretAtEnd,
  placeCaretAtStart,
  readBox,
  sameFormats,
  type EmphasisCommand,
} from '../descriptionBox'
import { describeGoal, JOURNAL_SECTION_LABELS } from '../journalLabels'
import type { FormatCommand } from '../notesLabels'
import { deleteControl, dragGrip } from '../rowControls'
import { ChevronIcon } from './ChevronIcon'
import { EmphasisGlyph, FormatTool } from './FormatTool'
import { GripIcon } from './GripIcon'
import { t } from '../language'

const card = 'rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900'

/** In the page's gutter, level with the heading, so it takes nothing from the card. */
const grip = `${dragGrip} top-3`

/** One numbered line: the number in a narrow column, so the text of every line starts in one place. */
const row = 'flex items-baseline gap-3 border-b border-neutral-100 last:border-b-0 dark:border-neutral-800'
const number = 'w-4 shrink-0 text-right text-sm text-neutral-400 tabular-nums dark:text-neutral-500'
/**
 * A line's text, wrapped to show it whole. A phone's a size that does not zoom
 * the page on focus (UI-47); a wide screen's the list's.
 */
const lineText = 'py-2.5 text-base break-words whitespace-pre-wrap md:py-1.5 md:text-sm'
const lineBox = `${lineText} min-w-0 flex-1 cursor-text text-neutral-800 focus:outline-none empty:before:text-neutral-400 empty:before:content-[attr(data-placeholder)] dark:text-neutral-100 dark:empty:before:text-neutral-500`

/** The emphasis a line can carry (JRN-13), each a button over the lines and a key. */
const LINE_FORMATS = ['bold', 'italic', 'strike'] as const satisfies readonly EmphasisCommand[]

/** Where the caret goes in a line it is moved to. */
type Caret = 'start' | 'end'

type LineBoxProps = Omit<HTMLAttributes<HTMLDivElement>, 'className' | 'onInput' | 'onPaste' | 'children'> & {
  boxRef: (box: HTMLDivElement | null) => void
  /** What the box says, changed by typing, a key or a button. */
  onInput: () => void
  placeholder?: string
}

/**
 * A line's box (JRN-2, JRN-13): an editable element holding its words already
 * bold, italic or struck through — never the markers they are written down
 * as — and as tall as its text, so a long line wraps rather than running out of
 * sight. It is uncontrolled, as a note's box is: the browser is what puts
 * emphasis on a selection, and rewriting it under the caret would take the
 * caret with it. Its owner fills it and reads it back (../descriptionBox).
 *
 * It stays one line: what is pasted arrives as text, its breaks as spaces, and
 * nothing goes in past the length a line can be.
 */
function LineBox({ boxRef, onInput, onKeyDown, placeholder, ...props }: LineBoxProps) {
  const box = useRef<HTMLDivElement | null>(null)

  // Typing past the length a line can be does nothing, as a text box's own
  // limit does. Not React's `onBeforeInput`, which is not the browser's event.
  useEffect(() => {
    const element = box.current
    if (element === null) return

    function refuseTooLong(event: InputEvent) {
      if (event.inputType === 'insertParagraph' || event.inputType === 'insertLineBreak') {
        event.preventDefault()
        return
      }
      if (!event.inputType.startsWith('insert') || event.data === null) return
      if (roomLeft(element as HTMLElement) < event.data.length) event.preventDefault()
    }

    element.addEventListener('beforeinput', refuseTooLong)
    return () => { element.removeEventListener('beforeinput', refuseTooLong) }
  }, [])

  function handleInput() {
    const element = box.current
    // A line emptied by hand can be left holding the line break the browser put
    // there, which hides the placeholder.
    if (element !== null && element.textContent === '') element.replaceChildren()
    onInput()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const command = emphasisCommand(event)
    if (command !== null) {
      // The browser would do this itself in an editable element, but not
      // everywhere and not without Ctrl+B opening a sidebar behind it.
      event.preventDefault()
      document.execCommand(EMPHASIS_COMMANDS[command])
      handleInput()
      return
    }
    onKeyDown?.(event)
  }

  function handlePaste(event: ClipboardEvent<HTMLDivElement>) {
    // Text arrives as text, on one line and no longer than there is room for:
    // another app's fonts and colours are no part of a line.
    event.preventDefault()
    const element = box.current
    if (element === null) return
    const text = event.clipboardData.getData('text/plain').replace(/\s+/gu, ' ')
    document.execCommand('insertText', false, text.slice(0, Math.max(0, roomLeft(element))))
    handleInput()
  }

  return (
    <div
      ref={(element) => {
        box.current = element
        boxRef(element)
      }}
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      aria-multiline="false"
      aria-placeholder={placeholder}
      data-placeholder={placeholder}
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
      className={lineBox}
      {...props}
    />
  )
}

/** How many more characters a line has room for, what is selected being about to go. */
function roomLeft(box: HTMLElement): number {
  const selection = window.getSelection()
  const selected =
    selection !== null && selection.rangeCount > 0 && box.contains(selection.anchorNode) ? selection.toString().length : 0
  return MAX_JOURNAL_TEXT_LENGTH - ((box.textContent ?? '').length - selected)
}

/** Whether ↑ or ↓ leaves the box: at once in a line on one row, from the first or last character in one wrapped. */
function leavesBox(box: HTMLDivElement, key: 'ArrowUp' | 'ArrowDown'): boolean {
  const style = getComputedStyle(box)
  const rows = (box.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom)) / parseFloat(style.lineHeight)
  if (!(rows >= 1.5)) return true
  return caretAtEdge(box, key === 'ArrowUp' ? 'start' : 'end')
}

interface JournalSectionProps {
  section: Section
  /** The section's lines for today, in the order they were written. */
  lines: readonly JournalEntry[]
  /** Folded down to its heading (JRN-12). */
  folded: boolean
  onFold: (section: Section, folded: boolean) => void
  onAdd: (section: Section, text: string) => void
  onChange: (id: JournalEntryId, text: string) => void
  onRemove: (entry: JournalEntry) => void
}

/**
 * One section of today's journal (JRN-2, JRN-3): its lines, numbered, each
 * changed in place, and under them a line waiting for the next — then, until
 * there are as many as it asks for, the numbers still to fill, faint. The dots
 * by the heading say how far it has come. Enter goes on down the lines.
 *
 * The heading folds the card away and brings it back (JRN-12), and is where it
 * is picked up to move it among the others (JRN-11) — with a pointer anywhere on
 * the heading, from the keyboard by the grip beside it. The lines are never a
 * place it is picked up from: a press there is writing.
 */
export function JournalSection({ section, lines, folded, onFold, onAdd, onChange, onRemove }: JournalSectionProps) {
  const labels = JOURNAL_SECTION_LABELS[section]
  const headingId = useId()
  const bodyId = useId()
  const { setNodeRef, setActivatorNodeRef, listeners, attributes, isDragging, transform, transition } = useSortable({
    id: section,
  })
  // Every line's box, the waiting one last, so the caret can be handed up and down.
  const boxes = useRef<(HTMLDivElement | null)[]>([])
  const body = useRef<HTMLOListElement>(null)
  const count = lines.length
  const reached = count >= JOURNAL_GOAL
  const still = Math.max(0, JOURNAL_GOAL - count - 1)
  // A line of this card being written, which is when its formatting buttons show (JRN-13).
  const [writing, setWriting] = useState(false)
  const [formats, setFormats] = useState<ReadonlySet<EmphasisCommand>>(new Set())

  // Which buttons stand for what is at the caret: pressed over bold words.
  useEffect(() => {
    if (!writing) return

    function follow() {
      const selection = window.getSelection()
      if (selection === null || selection.rangeCount === 0) return
      if (body.current?.contains(selection.getRangeAt(0).commonAncestorContainer) !== true) return
      const now = formatsAtSelection(EMPHASIS_COMMANDS)
      setFormats((before) => (sameFormats(before, now) ? before : now))
    }

    document.addEventListener('selectionchange', follow)
    return () => { document.removeEventListener('selectionchange', follow) }
  }, [writing])

  /** Moves the caret to the line at `index`, the waiting line past the last. */
  function moveTo(index: number, caret: Caret = 'start') {
    const box = boxes.current[Math.max(0, Math.min(index, count))]
    if (box === null || box === undefined) return
    box.focus()
    if (caret === 'end') placeCaretAtEnd(box)
    else placeCaretAtStart(box)
  }

  /** A formatting button pressed: done to the selection in the line being written, as its key would (JRN-13). */
  function format(command: FormatCommand) {
    document.execCommand(EMPHASIS_COMMANDS[command as EmphasisCommand])
    // The browser says so itself as it changes the line; not every one does for a command.
    document.activeElement?.dispatchEvent(new Event('input', { bubbles: true }))
    setFormats(formatsAtSelection(EMPHASIS_COMMANDS))
  }

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={headingId}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={[
        `group/card relative ${card} flex flex-col gap-1 px-4`,
        !folded && 'pb-1.5',
        isDragging && 'z-10 shadow-lg',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Shown on hover, and where the keyboard reaches it; a phone holds the heading instead. */}
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={t({ en: `Move “${labels.title}”`, uk: `Перемістити «${labels.title}»` })}
        title={t({ en: 'Drag to move', uk: 'Перетягніть, щоб перемістити' })}
        className={
          isDragging ? `${grip} opacity-100` : `${grip} opacity-0 group-hover/card:opacity-100 focus-visible:opacity-100`
        }
      >
        <GripIcon className="size-3.5" />
      </button>

      <div
        // A pointer picks the card up anywhere on its heading: a few pixels with a
        // mouse, a held moment with a finger, so a press is still a fold. The keys
        // only move it from the grip, which is where these listeners check.
        {...listeners}
        onContextMenu={(event) => { event.preventDefault() }}
        className="relative flex min-h-12 touch-manipulation items-center justify-between gap-3 select-none"
      >
        <h3 id={headingId} className="min-w-0 text-base text-neutral-900 dark:text-neutral-100">
          <button
            type="button"
            onClick={() => { onFold(section, !folded) }}
            aria-expanded={!folded}
            aria-controls={folded ? undefined : bodyId}
            className="group flex max-w-full items-center gap-2 py-3 text-left outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-blue-500"
          >
            <ChevronIcon
              className={`size-4 shrink-0 text-neutral-400 transition-transform group-hover:text-neutral-700 dark:group-hover:text-neutral-200 ${folded ? '-rotate-90' : ''}`}
            />
            <span aria-hidden="true">{labels.emoji}</span>
            {/* Room for the formatting buttons on a phone, while a line is written. */}
            <span className="truncate">{labels.title}</span>
          </button>
        </h3>
        <div className="flex shrink-0 items-center gap-2">
        {writing && !folded && (
          <div role="toolbar" aria-label={t({ en: `Formatting “${labels.title}”`, uk: `Форматування «${labels.title}»` })} className="flex items-center gap-0.5">
            {LINE_FORMATS.map((command) => (
              // Out of the Tab order: Tab from a line goes on to the next thing, and the keys do the same.
              <FormatTool key={command} command={command} pressed={formats.has(command)} onPress={format} tabIndex={-1}>
                <EmphasisGlyph command={command} />
              </FormatTool>
            ))}
          </div>
        )}
        <span role="img" aria-label={describeGoal(count)} title={describeGoal(count)} className="relative flex items-center gap-1">
          {Array.from({ length: JOURNAL_GOAL }, (_, index) => (
            <span
              key={index}
              className={`size-1.5 rounded-full ${
                index >= count
                  ? 'bg-neutral-200 dark:bg-neutral-700'
                  : reached
                    ? 'bg-green-500 dark:bg-green-400'
                    : 'bg-blue-500 dark:bg-blue-400'
              }`}
            />
          ))}
          {count > JOURNAL_GOAL && (
            <span className="ml-0.5 text-xs text-green-700 tabular-nums dark:text-green-500">
              +{count - JOURNAL_GOAL}
            </span>
          )}
        </span>
        </div>
      </div>

      {!folded && (
        <ol
          ref={body}
          id={bodyId}
          onFocus={() => { setWriting(true) }}
          onBlur={(event) => {
            // Moving from line to line is still writing.
            if (body.current?.contains(event.relatedTarget) !== true) setWriting(false)
          }}
          className="-mt-3 flex flex-col"
        >
          {lines.map((entry, index) => (
            <JournalLine
              key={entry.id}
              entry={entry}
              number={index + 1}
              label={`${labels.line} ${String(index + 1)}`}
              boxRef={(box) => { boxes.current[index] = box }}
              onUp={() => { moveTo(index - 1, 'end') }}
              onDown={() => { moveTo(index + 1, 'start') }}
              onChange={onChange}
              onRemove={onRemove}
            />
          ))}

          <JournalNewLine
            number={count + 1}
            label={labels.add}
            placeholder={labels.placeholder}
            boxRef={(box) => { boxes.current[count] = box }}
            onUp={() => { moveTo(count - 1, 'end') }}
            onAdd={(text) => { onAdd(section, text) }}
          />

          {/* The lines still to fill towards the goal, a press on any one opening the waiting line. */}
          {Array.from({ length: still }, (_, index) => (
            <li key={`still-${String(index)}`} aria-hidden="true" onClick={() => { moveTo(count) }} className={`${row} cursor-text`}>
              <span className={`${number} text-neutral-300 dark:text-neutral-600`}>{count + 2 + index}</span>
              <span className="flex-1 py-2.5 text-base md:py-1.5 md:text-sm">{'\u00a0'}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

interface JournalLineProps {
  entry: JournalEntry
  number: number
  label: string
  boxRef: (box: HTMLDivElement | null) => void
  onUp: () => void
  onDown: () => void
  onChange: (id: JournalEntryId, text: string) => void
  onRemove: (entry: JournalEntry) => void
}

/**
 * A line written (JRN-4, JRN-5): a box that reads as text, formatted, until it
 * is pressed. What is typed is kept in the box until the caret leaves, so a line
 * is saved once, not a keystroke at a time; leaving it empty deletes it. Escape
 * puts it back as it was.
 */
function JournalLine({ entry, number: shown, label, boxRef, onUp, onDown, onChange, onRemove }: JournalLineProps) {
  const box = useRef<HTMLDivElement | null>(null)
  // What the box read as it was last filled, to tell a change made in it from none.
  const filled = useRef<string | null>(null)
  // Set by Escape for the blur that follows it, which must not keep the edit.
  const dropping = useRef(false)

  function fill() {
    const element = box.current
    if (element === null) return
    fillLine(element, entry.text)
    filled.current = readBox(element)
  }

  // The line as it is saved, and again whenever it changes — from another
  // device too — unless something is being typed in it.
  useEffect(() => {
    const element = box.current
    if (element === null) return
    if (filled.current !== null && document.activeElement === element && readBox(element) !== filled.current) return
    fill()
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- refilled for the text alone
  }, [entry.text])

  function commit() {
    const element = box.current
    if (element === null) return
    if (dropping.current) {
      dropping.current = false
      fill()
      return
    }
    const typed = readBox(element)
    if (typed === filled.current) return
    if (isJournalText(typed)) onChange(entry.id, typed)
    else onRemove(entry)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter' || (event.key === 'ArrowDown' && leavesBox(event.currentTarget, 'ArrowDown'))) {
      // Leaving the line keeps it, by its blur.
      event.preventDefault()
      onDown()
      return
    }
    if (event.key === 'ArrowUp' && leavesBox(event.currentTarget, 'ArrowUp')) {
      event.preventDefault()
      onUp()
      return
    }
    if (event.key === 'Escape') {
      event.stopPropagation()
      dropping.current = true
      event.currentTarget.blur()
    }
  }

  return (
    <li className={`group ${row}`}>
      <span className={number}>{shown}</span>
      <LineBox
        boxRef={(element) => {
          box.current = element
          boxRef(element)
        }}
        onInput={() => {}}
        onKeyDown={handleKeyDown}
        onBlur={commit}
        aria-label={label}
        enterKeyHint="next"
      />
      <button
        type="button"
        onClick={() => { onRemove(entry) }}
        aria-label={t({ en: `Delete “${journalPlainText(entry)}”`, uk: `Видалити «${journalPlainText(entry)}»` })}
        // A thumb's size on a phone (UI-47); on a wide screen it shows on the line pointed at or being written.
        className={`-mr-2 grid size-10 shrink-0 place-items-center rounded-lg text-lg leading-none md:mr-0 md:size-6 md:rounded md:text-base md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100 md:focus-visible:opacity-100 ${deleteControl}`}
      >
        ×
      </button>
    </li>
  )
}

interface JournalNewLineProps {
  number: number
  label: string
  placeholder: string
  boxRef: (box: HTMLDivElement | null) => void
  onUp: () => void
  onAdd: (text: string) => void
}

/**
 * The line under the last, waiting for the next (JRN-2). Nothing is written
 * until there is something on it: Enter writes it and leaves the caret here for
 * the one after, and clicking away keeps what was typed, as a rename does.
 * Escape empties it.
 */
function JournalNewLine({ number: shown, label, placeholder, boxRef, onUp, onAdd }: JournalNewLineProps) {
  const box = useRef<HTMLDivElement | null>(null)
  const dropping = useRef(false)

  function write() {
    const element = box.current
    if (element === null) return
    const text = readBox(element)
    if (isJournalText(text)) onAdd(text)
    element.replaceChildren()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      write()
      return
    }
    if (event.key === 'ArrowUp' && leavesBox(event.currentTarget, 'ArrowUp')) {
      event.preventDefault()
      onUp()
      return
    }
    if (event.key === 'Escape') {
      event.stopPropagation()
      dropping.current = true
      box.current?.replaceChildren()
      event.currentTarget.blur()
    }
  }

  return (
    <li className={row}>
      <span className={number}>{shown}</span>
      <LineBox
        boxRef={(element) => {
          box.current = element
          boxRef(element)
        }}
        onInput={() => {}}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          if (dropping.current) {
            dropping.current = false
            return
          }
          write()
        }}
        aria-label={label}
        placeholder={placeholder}
        enterKeyHint="next"
      />
    </li>
  )
}
