import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { isSubtaskComplete, type Subtask, type SubtaskId, type Repeat } from '../../core'
import { deleteControl, dragGrip } from '../rowControls'
import { GripIcon } from './GripIcon'
import { TickIcon } from './TickIcon'
import { t } from '../language'

interface SubtaskItemProps {
  subtask: Subtask
  /** The rule of the task this belongs to: a tick is only read against its occurrence. */
  repeat: Repeat | null
  now: Date
  /** The task this belongs to, so each control says which checklist it is on. */
  taskTitle: string
  /** Whether the title is open as a text box. The list decides, so it can hand the caret on. */
  isEditing: boolean
  onEditStart: (subtaskId: SubtaskId) => void
  onEditEnd: (subtaskId: SubtaskId) => void
  onSetDone: (subtaskId: SubtaskId, done: boolean) => void
  onSetOptional: (subtaskId: SubtaskId, optional: boolean) => void
  onRename: (subtaskId: SubtaskId, title: string) => void
  onRemove: (subtaskId: SubtaskId) => void
  /** Enter: the edit is kept, and the list opens a blank line under the item. */
  onEnter: (subtaskId: SubtaskId) => void
  /** Backspace in a box already emptied: the item goes, and the list says where the caret goes. */
  onBackspaceWhenEmpty: (subtaskId: SubtaskId) => void
}

/**
 * Smaller than the task's own box, so the two never read as the same rank. On a
 * phone it answers a touch past its edge, as the task's box does (UI-47).
 */
export const subtaskCheckbox =
  'relative grid size-4.5 shrink-0 place-items-center rounded border-2 transition-colors before:absolute before:-inset-3 md:size-5 md:before:hidden'

export const subtaskRow = 'flex items-center gap-2.5 py-2 md:py-1'

/**
 * Where the grip sits: in the gutter the checklist is already indented by, so
 * it takes nothing from the item itself. A phone has no pointer to show it to
 * and no gutter to spare, and picks an item up by holding it instead (CHK-29).
 */
const grip = `${dragGrip} max-md:hidden`

/**
 * The word that marks an item optional, and the button that switches it. On one
 * that is optional it always shows. On any other it is only an offer: a pointer
 * or the keyboard brings it up, and on a phone it comes with the title opened
 * for editing, so a list at rest is not lined with it (CHK-35).
 */
const optionalMark =
  'relative shrink-0 rounded px-1.5 py-0.5 text-sm leading-tight transition before:absolute before:-inset-2 md:text-xs md:before:hidden'
const optionalOn =
  'bg-neutral-100 text-neutral-500 hover:text-neutral-900 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-100'
const optionalOff =
  'text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-500 dark:hover:bg-neutral-800 dark:hover:text-neutral-100'
const optionalOffAtRest = 'max-md:hidden opacity-0 group-hover/item:opacity-100 focus-visible:opacity-100'

export const subtaskTitleBox = 'min-w-0 flex-1 text-left text-base md:text-sm'

/**
 * One item on a checklist: tick it, rename it in place, move it, take it off the
 * list. It is picked up anywhere on it but its text box, or by the grip in the
 * gutter; where it can land is the list's business (./SubtaskList).
 *
 * The in-place edit repeats what ./TaskItem does with a title and what
 * ./TaskDescription does with its text. Three copies is two too many, and
 * pulling them together is a step of its own — see the backlog in CLAUDE.md.
 */
export function SubtaskItem({
  subtask,
  repeat,
  now,
  taskTitle,
  isEditing,
  onEditStart,
  onEditEnd,
  onSetDone,
  onSetOptional,
  onRename,
  onRemove,
  onEnter,
  onBackspaceWhenEmpty,
}: SubtaskItemProps) {
  const done = isSubtaskComplete(subtask, repeat, now)
  const { setNodeRef, setActivatorNodeRef, listeners, attributes, isDragging, transform, transition } =
    useSortable({ id: subtask.id })
  // Null until something is typed. The text lives here rather than in the record
  // while it is being typed, so an abandoned edit leaves nothing behind.
  const [draft, setDraft] = useState<string | null>(null)
  const editedTitle = draft ?? subtask.title
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const element = input.current
    if (element === null) return

    element.focus()
    element.setSelectionRange(element.value.length, element.value.length)
  }, [isEditing])

  // Resting the row puts the checklist away with it, and removing a focused box
  // is not reliably a blur. Keeping the edit on the way out makes clicking off
  // the row the same as clicking off the box, as ./TaskDescription does.
  const keepOnUnmount = useRef(() => {})
  useEffect(() => {
    keepOnUnmount.current = () => {
      const trimmed = draft?.trim() ?? ''
      if (trimmed.length > 0) onRename(subtask.id, trimmed)
    }
  })
  useEffect(() => () => { keepOnUnmount.current() }, [])

  function endEdit() {
    setDraft(null)
    onEditEnd(subtask.id)
  }

  /** Keeping the edit. An empty box is an abandoned edit, not a nameless item. */
  function commitEdit() {
    const trimmed = editedTitle.trim()
    if (trimmed.length > 0) {
      onRename(subtask.id, trimmed)
    }
    endEdit()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      commitEdit()
      onEnter(subtask.id)
      return
    }

    if (event.key === 'Escape') {
      // Dropping the edit unmounts the box, so the blur that follows cannot save it.
      event.stopPropagation()
      endEdit()
      return
    }

    if (event.key === 'Backspace' && editedTitle.length === 0) {
      // Otherwise the key goes on to delete a character from wherever the caret lands.
      event.preventDefault()
      onBackspaceWhenEmpty(subtask.id)
    }
  }

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      // A mouse or a finger picks the item up anywhere on it; the keyboard only
      // from its grip, which is where these listeners check a key press came from.
      {...listeners}
      onKeyDown={(event) => {
        listeners?.onKeyDown?.(event)
        // Escape cancels the move. It must not travel on to the row behind the
        // checklist, which would rest it and take the whole list away.
        if (isDragging) event.stopPropagation()
      }}
      className={
        isDragging ? `group/item relative ${subtaskRow} opacity-50` : `group/item relative ${subtaskRow}`
      }
    >
      {/* In the gutter the checklist is indented by, shown on hover and once the
          keyboard reaches it — the same grip a task's row has (TASK-38). */}
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        aria-label={t({ en: `Move "${subtask.title}" on "${taskTitle}"`, uk: `Перемістити «${subtask.title}» у «${taskTitle}»` })}
        title={t({ en: 'Drag to move', uk: 'Перетягніть, щоб перемістити' })}
        className={
          isDragging
            ? `${grip} opacity-100`
            : `${grip} opacity-0 group-hover/item:opacity-100 focus-visible:opacity-100`
        }
      >
        <GripIcon className="size-3" />
      </button>

      <button
        type="button"
        onClick={() => { onSetDone(subtask.id, !done) }}
        aria-pressed={done}
        aria-label={
          done
            ? t({ en: `Mark "${subtask.title}" on "${taskTitle}" as not done`, uk: `Позначити «${subtask.title}» у «${taskTitle}» як невиконане` })
            : t({ en: `Mark "${subtask.title}" on "${taskTitle}" as done`, uk: `Позначити «${subtask.title}» у «${taskTitle}» як виконане` })
        }
        className={
          done
            ? `${subtaskCheckbox} border-green-600 bg-green-600 text-white hover:border-green-700 hover:bg-green-700`
            : `${subtaskCheckbox} border-neutral-300 text-transparent hover:border-neutral-900 dark:border-neutral-600 dark:hover:border-neutral-300`
        }
      >
        <TickIcon className="size-3.5 md:size-4" />
      </button>

      {!isEditing ? (
        <button
          type="button"
          onClick={() => { onEditStart(subtask.id) }}
          aria-label={t({ en: `Edit "${subtask.title}" on "${taskTitle}"`, uk: `Редагувати «${subtask.title}» у «${taskTitle}»` })}
          className={
            done
              ? `${subtaskTitleBox} cursor-text break-words text-neutral-400 line-through dark:text-neutral-600`
              : `${subtaskTitleBox} cursor-text break-words text-neutral-700 dark:text-neutral-200`
          }
        >
          {subtask.title}
        </button>
      ) : (
        <input
          ref={input}
          type="text"
          name="subtask-title"
          value={editedTitle}
          onChange={(event) => { setDraft(event.target.value) }}
          onKeyDown={handleKeyDown}
          onBlur={commitEdit}
          aria-label={t({ en: `Title of "${subtask.title}" on "${taskTitle}"`, uk: `Назва «${subtask.title}» у «${taskTitle}»` })}
          autoComplete="off"
          enterKeyHint="next"
          className={`${subtaskTitleBox} bg-transparent text-neutral-900 focus:outline-none dark:text-neutral-100`}
        />
      )}

      <button
        type="button"
        // Pressed while the title is being edited, it must not take the caret: the
        // blur would close the edit, and on a phone take this button away mid-press.
        onMouseDown={(event) => { if (isEditing) event.preventDefault() }}
        onClick={() => { onSetOptional(subtask.id, !subtask.optional) }}
        aria-pressed={subtask.optional}
        aria-label={t({ en: `Optional: "${subtask.title}" on "${taskTitle}"`, uk: `Необов’язково: «${subtask.title}» у «${taskTitle}»` })}
        title={
          subtask.optional
            ? t({ en: 'The task can be finished without this. Click to require it', uk: 'Завдання можна завершити без цього. Натисніть, щоб зробити обов’язковим' })
            : t({ en: 'Let the task be finished without this', uk: 'Дозволити завершити завдання без цього' })
        }
        className={
          subtask.optional
            ? `${optionalMark} ${optionalOn}`
            : isEditing
              ? `${optionalMark} ${optionalOff}`
              : `${optionalMark} ${optionalOff} ${optionalOffAtRest}`
        }
      >
        {t({ en: 'Optional', uk: 'Необов’язково' })}
      </button>

      <button
        type="button"
        onClick={() => { onRemove(subtask.id) }}
        aria-label={t({ en: `Delete "${subtask.title}" from "${taskTitle}"`, uk: `Видалити «${subtask.title}» з «${taskTitle}»` })}
        // A thumb's size on a phone (UI-47), the margin giving back the room it takes; a wide screen's stays small.
        className={`-my-2 -mr-2 grid size-10 shrink-0 place-items-center rounded-lg text-lg leading-none md:my-0 md:mr-0 md:size-auto md:rounded md:px-1.5 md:text-base ${deleteControl}`}
      >
        ×
      </button>
    </li>
  )
}
