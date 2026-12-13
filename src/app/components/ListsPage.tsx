import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type Modifier,
} from '@dnd-kit/core'
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useState, type KeyboardEvent, type ReactNode } from 'react'
import {
  findList,
  isListName,
  isOwnList,
  isShared,
  MAX_LIST_NAME_LENGTH,
  parentOf,
  siblingsOf,
  type List,
  type ListId,
  type ListSummary,
} from '../../core'
import { NestedMouseSensor, NestedTouchSensor } from '../dragSensors'
import { deleteControl, dragGrip } from '../rowControls'
import { ownerLabel, sharedNote } from '../shareLabels'
import { ConfirmSheet, type Confirmation } from './ConfirmSheet'
import { FolderIcon } from './FolderIcon'
import { GripIcon } from './GripIcon'
import { InboxIcon } from './InboxIcon'
import { NestPicker } from './NestPicker'
import { PencilIcon } from './PencilIcon'
import { PeopleIcon } from './PeopleIcon'
import { ShareSheet } from './ShareSheet'
import { t } from '../language'
import { DRAG_INSTRUCTIONS } from '../dragLabels'

const row =
  'flex items-center rounded-xl border border-neutral-200 bg-white pr-1.5 transition-colors hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700'
const open = 'flex min-w-0 flex-1 items-center gap-2.5 rounded-l-xl px-3 py-2 text-left text-sm text-neutral-900 dark:text-neutral-100'
const glyph = 'size-4 shrink-0 text-neutral-400 dark:text-neutral-500'
const count = 'shrink-0 text-xs text-neutral-400 tabular-nums dark:text-neutral-500'
const smallControl =
  'flex size-6 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:hover:bg-neutral-800 dark:hover:text-neutral-100'
const field =
  'min-w-0 flex-1 rounded-lg border border-neutral-300 bg-transparent px-2.5 py-2 text-base text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none md:px-2 md:py-1 md:text-sm dark:border-neutral-700 dark:text-neutral-100 dark:placeholder:text-neutral-500'

/** How far in a list inside another is drawn, per level (LST-39). */
const NEST_INDENT_REM = 1.25

/** In the page's gutter, level with the name, so it takes nothing from the row. */
const grip = `${dragGrip} top-1.5`

/** A row rides straight up and down: the lists are one column. */
const straightUpAndDown: Modifier = ({ transform }) => ({ ...transform, x: 0 })

/** Said above the lists while there are two of the account's own side by side to put in order (LST-42). */
const LISTS_ORDER_HINT = t({
  en: 'Drag a list by its name to move it up or down among the lists beside it. To put it inside another list, use its folder button.',
  uk: 'Перетягніть список за назву, щоб перемістити його вгору чи вниз серед сусідніх списків. Щоб покласти його в інший список, скористайтеся кнопкою з текою.',
})

/**
 * Asked before a list is deleted, there being nothing to undo it from (LST-19),
 * or left, when it is someone else's (LST-30). `holdsLists` says whether lists
 * sit inside it, which move up rather than going with it.
 */
function askDelete(list: List, holdsLists: boolean): Confirmation {
  if (list.sharedBy !== null) {
    return {
      question: t({ en: `Leave the list "${list.name}"?`, uk: `Вийти зі списку «${list.name}»?` }),
      lines: [t({ en: 'It and its tasks stop showing in your lists.', uk: 'Він і його завдання зникнуть із ваших списків.' }), t({ en: `${ownerLabel(list.sharedBy)} can share it with you again.`, uk: `${ownerLabel(list.sharedBy)} може знову поділитися ним із вами.` })],
      confirm: t({ en: 'Leave', uk: 'Вийти' }),
    }
  }

  return {
    question: t({ en: `Delete the list "${list.name}"?`, uk: `Видалити список «${list.name}»?` }),
    lines: [
      t({ en: 'Its tasks go back to the Inbox.', uk: 'Його завдання повернуться у «Вхідні».' }),
      t({ en: 'The tasks themselves are not deleted.', uk: 'Самі завдання не видаляються.' }),
      ...(holdsLists ? [t({ en: 'The lists inside it move up a level and are not deleted.', uk: 'Списки всередині нього піднімуться на рівень вище й не видаляться.' })] : []),
      ...(list.sharedWith.length > 0 ? [t({ en: 'The people it is shared with lose the list and its tasks.', uk: 'Люди, з якими ним поділилися, втратять список і його завдання.' })] : []),
    ],
    confirm: t({ en: 'Delete', uk: 'Видалити' }),
  }
}

/** What a list is called to a screen reader: its name, whose it is or whom it is shared with, and what is left to do. */
function openLabel(list: List, todo: number): string {
  const note = sharedNote(list)
  const named = note === null ? list.name : `${list.name}, ${note.charAt(0).toLowerCase()}${note.slice(1)}`
  return todo === 0 ? named : `${named}: ${String(todo)} to do`
}

interface ListsPageProps {
  /** Every list, in the order they are shown, as `summarizeLists` gives them. */
  lists: readonly ListSummary[]
  /** How many tasks in the Inbox are still to do. */
  inboxOpen: number
  onOpenInbox: () => void
  onOpen: (id: ListId) => void
  /** Makes a list and opens it. False when the name will not do — one another list has. */
  onAdd: (name: string) => boolean
  /** Renames a list. False when another list is called that already. */
  onRename: (id: ListId, name: string) => boolean
  /** Deletes the list; its tasks go back to the Inbox, the lists inside it move up. */
  onDelete: (id: ListId) => void
  /** Moves one of the account's own lists to where another beside it is (LST-42). */
  onMove?: (id: ListId, overId: ListId) => void
  /** Puts one of the account's own lists inside another, or at the top with null (LST-40). */
  onNest?: (id: ListId, parentId: ListId | null) => void
  /**
   * The account's own address when lists can be shared from here (LST-27);
   * null as guest, when there is no sharing at all.
   */
  ownEmail?: string | null
  /** Shares one of the account's own lists with one more person (LST-28). */
  onShare?: (id: ListId, email: string) => void
  /** Stops sharing one of the account's own lists with one person (LST-29). */
  onUnshare?: (id: ListId, email: string) => void
  /** Leaves a list someone else shared (LST-30). */
  onLeave?: (id: ListId) => void
  /** Hands one of the account's own lists to one of the people it is shared with (LST-37). */
  onHandOver?: (id: ListId, email: string) => void
  /** Takes back a handover not taken up yet (LST-37). */
  onKeep?: (id: ListId) => void
}

function ignore(): void {}

/**
 * The Lists page: the Inbox, then every list, each opening the tasks filed under
 * it. Beside each, how many of those are still to do — nothing once they are all
 * done, the list being no less a list for it — and buttons to rename and delete.
 *
 * A box on top makes a list. A list is a record of its own, so it is made here
 * on purpose rather than in passing on a task, and an empty one stays:
 * somewhere to put the next thing is the point of it.
 *
 * The Inbox heads the page and has no buttons of its own. It is not a record —
 * it is what "in no list" looks like — so there is nothing to rename or delete,
 * and it is always there to move a task back to.
 *
 * A list can be shared (LST-27): the account's own lists have a button that
 * opens the sheet for it, and a list someone else shared says whose it is and
 * has one button, to leave it (LST-30).
 *
 * A list can sit inside another (LST-39) — Work holding Clients and Hiring — and
 * is drawn in under it. Each of the account's own lists has a button that puts
 * it inside another, or back at the top (LST-40).
 *
 * The account's own lists are dragged up and down among the lists beside them
 * (LST-42), as areas are (AREA-14), the lists inside one riding along with it.
 */
export function ListsPage({
  lists,
  inboxOpen,
  onOpenInbox,
  onOpen,
  onAdd,
  onRename,
  onDelete,
  onMove = ignore,
  onNest = ignore,
  ownEmail = null,
  onShare = ignore,
  onUnshare = ignore,
  onLeave = ignore,
  onHandOver = ignore,
  onKeep = ignore,
}: ListsPageProps) {
  const [typed, setTyped] = useState('')
  const all = lists.map(({ list }) => list)
  // The list being renamed, and what has been typed over its name so far.
  const [editing, setEditing] = useState<{ id: ListId; name: string } | null>(null)
  // What went wrong with the last name tried, under the box or the row it was typed in.
  const [taken, setTaken] = useState<ListId | 'new' | null>(null)
  // The list asked about before it is deleted, or left.
  const [asking, setAsking] = useState<ListId | null>(null)
  const asked = lists.find(({ list }) => list.id === asking)?.list
  // Deleted elsewhere — on another device — while asked, there is nothing left to ask about.
  if (asking !== null && asked === undefined) setAsking(null)
  // The list whose sheet for sharing is open.
  const [sharing, setSharing] = useState<ListId | null>(null)
  const shared = lists.find(({ list }) => list.id === sharing)?.list
  if (sharing !== null && (shared === undefined || !isOwnList(shared))) setSharing(null)

  // A few pixels with a mouse, a held moment with a finger, as an area asks
  // (AREA-14), so a click still opens the list and a swipe still scrolls.
  const sensors = useSensors(
    useSensor(NestedMouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(NestedTouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  /** The lists beside the one with this id, itself among them: the only places it can go. */
  const besideOf = (id: string | number): List[] => {
    const moving = findList(all, String(id))
    return moving === null ? [] : siblingsOf(all, moving)
  }
  // Only the lists beside it are somewhere to drop it; inside another is the folder button's.
  const besideActive: CollisionDetection = (args) => {
    const beside = new Set(besideOf(args.active.id).map((list) => list.id))
    return closestCenter({ ...args, droppableContainers: args.droppableContainers.filter(({ id }) => beside.has(String(id))) })
  }

  const nameOf = (id: string | number) => findList(all, String(id))?.name ?? ''
  /** Where a list is among those beside it, as a person counts. */
  const placeOf = (id: string | number) => {
    const beside = besideOf(id)
    return t({ en: `position ${String(beside.findIndex((list) => list.id === id) + 1)} of ${String(beside.length)}`, uk: `позиція ${String(beside.findIndex((list) => list.id === id) + 1)} з ${String(beside.length)}` })
  }
  const announcements: Announcements = {
    onDragStart: ({ active }) => t({ en: `Picked up “${nameOf(active.id)}”, ${placeOf(active.id)}.`, uk: `Узято «${nameOf(active.id)}», ${placeOf(active.id)}.` }),
    onDragOver: ({ active, over }) =>
      over === null
        ? t({ en: `“${nameOf(active.id)}” is not over the lists beside it.`, uk: `«${nameOf(active.id)}» не над сусідніми списками.` })
        : t({ en: `“${nameOf(active.id)}” is over ${placeOf(over.id)}.`, uk: `«${nameOf(active.id)}» над: ${placeOf(over.id)}.` }),
    onDragEnd: ({ active, over }) =>
      over === null ? t({ en: `“${nameOf(active.id)}” dropped.`, uk: `«${nameOf(active.id)}» відпущено.` }) : t({ en: `“${nameOf(active.id)}” dropped at ${placeOf(over.id)}.`, uk: `«${nameOf(active.id)}» відпущено: ${placeOf(over.id)}.` }),
    onDragCancel: ({ active }) => t({ en: `Moving “${nameOf(active.id)}” was cancelled.`, uk: `Переміщення «${nameOf(active.id)}» скасовано.` }),
  }
  // Worth a word only while there are two of the account's own side by side.
  const canReorder = all.some((list) => isOwnList(list) && siblingsOf(all, list).length > 1)

  /** The lists straight inside `parentId`, or at the top with null, in the order shown. */
  const inside = (parentId: ListId | null) => lists.filter(({ list }) => (parentOf(list, all)?.id ?? null) === parentId)

  function handleAdd() {
    if (!isListName(typed)) return

    if (onAdd(typed)) {
      setTyped('')
      setTaken(null)
    } else {
      setTaken('new')
    }
  }

  function startRename(id: ListId, name: string) {
    setEditing({ id, name })
    setTaken(null)
  }

  function commitRename() {
    if (editing === null) return

    // A name that will not do leaves the box open with it still in, to fix or give up on.
    if (!isListName(editing.name)) return
    if (onRename(editing.id, editing.name)) {
      setEditing(null)
      setTaken(null)
    } else {
      setTaken(editing.id)
    }
  }

  function handleRenameKeys(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      commitRename()
    } else if (event.key === 'Escape') {
      // Giving up leaves the list named as it was, as dropping a title edit does.
      event.preventDefault()
      setEditing(null)
      setTaken(null)
    }
  }

  /** One list's row, with the lists inside it drawn in under it (LST-39). */
  function renderList({ list, open: todo }: ListSummary): ReactNode {
    return (
      <SortableListItem key={list.id} id={list.id} disabled={!isOwnList(list) || editing?.id === list.id}>
        {(drag) => (
          <>
            <div className="group/list relative">
              {isOwnList(list) && editing?.id !== list.id && (
                // Shown on hover, and where the keyboard reaches it; a phone holds the name instead.
                <button
                  type="button"
                  ref={drag.setActivatorNodeRef}
                  {...drag.attributes}
                  {...drag.listeners}
                  aria-label={t({ en: `Move the list “${list.name}” up or down`, uk: `Перемістити список «${list.name}» вгору чи вниз` })}
                  title={t({ en: 'Drag to move', uk: 'Перетягніть, щоб перемістити' })}
                  className={
                    drag.isDragging
                      ? `${grip} opacity-100`
                      : `${grip} opacity-0 group-hover/list:opacity-100 focus-visible:opacity-100`
                  }
                >
                  <GripIcon className="size-3.5" />
                </button>
              )}
              <div className={row}>
                {editing?.id === list.id ? (
                  <div className="flex min-w-0 flex-1 items-center gap-1.5 px-1.5 py-1">
                    <FolderIcon className={glyph} />
                    <input
                      type="text"
                      name="list-name"
                      value={editing.name}
                      onChange={(event) => {
                        setEditing({ id: list.id, name: event.target.value })
                        if (taken === list.id) setTaken(null)
                      }}
                      onKeyDown={handleRenameKeys}
                      onBlur={commitRename}
                      maxLength={MAX_LIST_NAME_LENGTH}
                      // Asking to rename is asking to type: the caret goes there, over the old name.
                      autoFocus
                      aria-label={t({ en: `Name of the list "${list.name}"`, uk: `Назва списку «${list.name}»` })}
                      autoComplete="off"
                      enterKeyHint="done"
                      className={field}
                    />
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => { onOpen(list.id) }}
                      // A pointer picks the list up anywhere on its name: a few pixels
                      // with a mouse, a held moment with a finger, so a tap still opens
                      // it. The keys only move it from the grip; here Enter opens it.
                      {...drag.listeners}
                      onContextMenu={isOwnList(list) ? (event) => { event.preventDefault() } : undefined}
                      aria-label={openLabel(list, todo)}
                      className={isOwnList(list) ? `${open} touch-manipulation select-none` : open}
                    >
                      {isShared(list) ? <PeopleIcon className={glyph} /> : <FolderIcon className={glyph} />}
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate">{list.name}</span>
                        {sharedNote(list) !== null && (
                          <span className="truncate text-xs text-neutral-400 dark:text-neutral-500">{sharedNote(list)}</span>
                        )}
                      </span>
                      {todo > 0 && (
                        <span aria-hidden="true" className={count}>
                          {todo}
                        </span>
                      )}
                    </button>

                    {isOwnList(list) ? (
                      <>
                        {ownEmail !== null && (
                          <button
                            type="button"
                            onClick={() => { setSharing(list.id) }}
                            aria-label={t({ en: `Share the list "${list.name}"`, uk: `Поділитися списком «${list.name}»` })}
                            title={t({ en: 'Share list', uk: 'Поділитися списком' })}
                            className={smallControl}
                          >
                            <PeopleIcon className="size-3.5 shrink-0" />
                          </button>
                        )}

                        <NestPicker
                          list={list}
                          lists={all}
                          onNest={(parentId) => { onNest(list.id, parentId) }}
                          className={smallControl}
                        />

                        <button
                          type="button"
                          onClick={() => { startRename(list.id, list.name) }}
                          aria-label={t({ en: `Rename the list "${list.name}"`, uk: `Перейменувати список «${list.name}»` })}
                          title={t({ en: 'Rename list', uk: 'Перейменувати список' })}
                          className={smallControl}
                        >
                          <PencilIcon className="size-3.5 shrink-0" />
                        </button>

                        <button
                          type="button"
                          // The list goes for good, with nothing to undo it from, so it asks first.
                          onClick={() => { setAsking(list.id) }}
                          aria-label={t({ en: `Delete the list "${list.name}"`, uk: `Видалити список «${list.name}»` })}
                          title={t({ en: 'Delete list', uk: 'Видалити список' })}
                          className={`flex h-6 shrink-0 items-center rounded-lg px-1.5 text-base leading-none ${deleteControl}`}
                        >
                          ×
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        // Only its owner can share it again, so it asks first.
                        onClick={() => { setAsking(list.id) }}
                        aria-label={t({ en: `Leave the list "${list.name}"`, uk: `Вийти зі списку «${list.name}»` })}
                        title={t({ en: 'Leave list', uk: 'Вийти зі списку' })}
                        className={`flex h-6 shrink-0 items-center rounded-lg px-1.5 text-base leading-none ${deleteControl}`}
                      >
                        ×
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>

            {taken === list.id && (
              <p role="alert" className="px-1 text-xs text-red-600 dark:text-red-400">
                {t({ en: 'There is a list called that already.', uk: 'Список із такою назвою вже є.' })}
              </p>
            )}

            {renderGroup(list.id)}
          </>
        )}
      </SortableListItem>
    )
  }

  /**
   * The lists straight inside one, or at the top, each followed by what is
   * inside it — so dragging a list carries those along (LST-42).
   */
  function renderGroup(parentId: ListId | null): ReactNode {
    const group = inside(parentId)
    if (group.length === 0) return null

    const items = group.map(renderList)
    if (parentId === null) {
      return (
        <SortableContext items={group.map(({ list }) => list.id)} strategy={verticalListSortingStrategy}>
          {items}
        </SortableContext>
      )
    }

    return (
      // Inside another list, it is drawn in under it (LST-39).
      <ul className="flex flex-col gap-1" style={{ marginLeft: `${String(NEST_INDENT_REM)}rem` }}>
        <SortableContext items={group.map(({ list }) => list.id)} strategy={verticalListSortingStrategy}>
          {items}
        </SortableContext>
      </ul>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            name="list-name"
            value={typed}
            onChange={(event) => {
              setTyped(event.target.value)
              if (taken === 'new') setTaken(null)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                handleAdd()
              }
            }}
            maxLength={MAX_LIST_NAME_LENGTH}
            placeholder={t({ en: 'Add a list', uk: 'Додати список' })}
            aria-label={t({ en: 'Name of the new list', uk: 'Назва нового списку' })}
            autoComplete="off"
            enterKeyHint="done"
            className={field}
          />
          <button
            type="button"
            onClick={handleAdd}
            disabled={!isListName(typed)}
            className="shrink-0 self-stretch rounded-lg px-3 text-base text-neutral-600 transition-colors hover:bg-neutral-100 active:bg-neutral-100 md:self-auto md:px-2.5 md:py-1 md:text-sm dark:active:bg-neutral-800 hover:text-neutral-900 disabled:pointer-events-none disabled:opacity-40 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
          >
            {t({ en: 'Add', uk: 'Додати' })}
          </button>
        </div>
        {taken === 'new' && (
          <p role="alert" className="px-1 text-xs text-red-600 dark:text-red-400">
            {t({ en: 'There is a list called that already.', uk: 'Список із такою назвою вже є.' })}
          </p>
        )}
      </div>

      {canReorder && <p className="px-1 text-xs text-neutral-500 dark:text-neutral-400">{LISTS_ORDER_HINT}</p>}

      <DndContext
        sensors={sensors}
        collisionDetection={besideActive}
        modifiers={[straightUpAndDown]}
        accessibility={{ announcements, screenReaderInstructions: DRAG_INSTRUCTIONS }}
        onDragEnd={({ active, over }) => {
          if (over !== null && active.id !== over.id) onMove(String(active.id), String(over.id))
        }}
      >
        <ul className="flex flex-col gap-1">
          <li className={row}>
            <button
              type="button"
              onClick={onOpenInbox}
              aria-label={inboxOpen === 0 ? t({ en: 'Inbox', uk: 'Вхідні' }) : t({ en: `Inbox: ${String(inboxOpen)} to do`, uk: `Вхідні: ${String(inboxOpen)} до виконання` })}
              className={open}
            >
              <InboxIcon className={glyph} />
              <span className="min-w-0 flex-1 truncate">{t({ en: 'Inbox', uk: 'Вхідні' })}</span>
              {inboxOpen > 0 && (
                <span aria-hidden="true" className={count}>
                  {inboxOpen}
                </span>
              )}
            </button>
          </li>

          {renderGroup(null)}
        </ul>
      </DndContext>

      {lists.length === 0 && (
        <p className="py-6 text-center text-neutral-400 dark:text-neutral-600">
          {t({ en: 'No lists yet. Name one above — Work, Home — and file your tasks under it.', uk: 'Списків ще немає. Назвіть один угорі — Робота, Дім — і розкладайте в нього завдання.' })}
        </p>
      )}

      {asked !== undefined && (
        <ConfirmSheet
          confirmation={askDelete(asked, all.some((other) => parentOf(other, all)?.id === asked.id))}
          onCancel={() => { setAsking(null) }}
          onConfirm={() => {
            setAsking(null)
            if (isOwnList(asked)) onDelete(asked.id)
            else onLeave(asked.id)
          }}
        />
      )}

      {shared !== undefined && ownEmail !== null && (
        <ShareSheet
          list={shared}
          ownEmail={ownEmail}
          onShare={(email) => { onShare(shared.id, email) }}
          onUnshare={(email) => { onUnshare(shared.id, email) }}
          onHandOver={(email) => { onHandOver(shared.id, email) }}
          onKeep={() => { onKeep(shared.id) }}
          onClose={() => { setSharing(null) }}
        />
      )}
    </div>
  )
}

/** What a row needs to be picked up by: its grip, and its name for a pointer. */
type ListDrag = Pick<ReturnType<typeof useSortable>, 'setActivatorNodeRef' | 'listeners' | 'attributes' | 'isDragging'>

interface SortableListItemProps {
  id: ListId
  /** A list someone else shared, or one being renamed, stays where it is. */
  disabled: boolean
  children: (drag: ListDrag) => ReactNode
}

/** A list's place on the page, dragged up and down among the lists beside it (LST-42). */
function SortableListItem({ id, disabled, children }: SortableListItemProps) {
  const { setNodeRef, setActivatorNodeRef, listeners, attributes, isDragging, transform, transition } = useSortable({
    id,
    disabled,
  })

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`relative flex flex-col gap-1${isDragging ? ' z-10 rounded-xl shadow-lg' : ''}`}
    >
      {children({ setActivatorNodeRef, listeners, attributes, isDragging })}
    </li>
  )
}
