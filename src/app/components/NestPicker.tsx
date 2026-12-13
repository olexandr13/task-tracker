import { useRef, useState, type ReactNode } from 'react'
import { isShared, listDepth, MAX_LIST_DEPTH, nestingChoices, parentOf, type List, type ListId } from '../../core'
import { panelOption as option, panelOptionOff as optionOff, panelOptionOn as optionOn } from '../panelControls'
import { VIEW_ICONS } from '../viewIcons'
import { FolderIcon } from './FolderIcon'
import { NestIcon } from './NestIcon'
import { PeopleIcon } from './PeopleIcon'
import { PickerPanel } from './PickerPanel'
import { t } from '../language'

const hint = 'px-2 py-1.5 text-xs text-neutral-400 dark:text-neutral-500'

interface NestPickerProps {
  /** The list being moved. */
  list: List
  /** Every list there is, for the ones it can go inside. */
  lists: readonly List[]
  /** Puts it inside the list chosen, or at the top with null. */
  onNest: (parentId: ListId | null) => void
  /** The look of the button, matching the ones beside it. */
  className: string
}

/**
 * Where a list sits (LST-40): a button beside it on the Lists page that opens a
 * panel of the places it can go — at the top, or inside one of the account's
 * own lists — the one it is in marked. Like the list picker on a task, it
 * closes on a choice: a list sits in one place at a time.
 *
 * A list it cannot go inside is not offered: itself, a list inside it, or one
 * so deep that it and what it holds would go past `MAX_LIST_DEPTH`. When that
 * leaves nowhere but where it is, the panel says why rather than the button
 * being dimmed (UI-74's way of refusing in place).
 */
export function NestPicker({ list, lists, onNest, className }: NestPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const label = t({ en: `Move the list "${list.name}"`, uk: `Перемістити список «${list.name}»` })
  const current = parentOf(list, lists)?.id ?? null
  const choices = nestingChoices(lists, list.id)
  const TopIcon = VIEW_ICONS.lists

  function choose(parentId: ListId | null) {
    onNest(parentId)
    setIsOpen(false)
  }

  return (
    <div
      ref={root}
      className="relative shrink-0"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isOpen) {
          event.stopPropagation()
          setIsOpen(false)
        }
      }}
    >
      <button
        type="button"
        onClick={() => { setIsOpen(!isOpen) }}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-label={label}
        title={t({ en: 'Move into another list', uk: 'Перемістити в інший список' })}
        className={className}
      >
        <NestIcon className="size-3.5 shrink-0" />
      </button>

      {isOpen && (
        <PickerPanel
          anchor={root}
          label={label}
          width="w-64 md:w-56"
          content="gap-0.5 p-1.5 md:p-1"
          onClose={() => { setIsOpen(false) }}
        >
          <p className={hint}>Put "{list.name}" inside another list, or keep it at the top.</p>
          <div role="group" aria-label={t({ en: 'Places', uk: 'Місця' })} className="flex max-h-60 flex-col overflow-y-auto">
            <Choice name="At the top" icon={<TopIcon />} depth={0} chosen={current === null} onSelect={() => { choose(null) }} />
            {choices.map((parent) => (
              <Choice
                key={parent.id}
                name={parent.name}
                icon={isShared(parent) ? <PeopleIcon /> : <FolderIcon />}
                depth={listDepth(parent, lists)}
                chosen={parent.id === current}
                onSelect={() => { choose(parent.id) }}
              />
            ))}
          </div>
          {choices.length === 0 && (
            <p className={hint}>
              {lists.filter((other) => other.sharedBy === null).length < 2
                ? t({ en: 'There is no other list of yours to put it in yet.', uk: 'Поки немає іншого вашого списку, куди його покласти.' })
                : t({ en: `No list can hold it: lists go ${String(MAX_LIST_DEPTH)} deep at most, and a list cannot go inside itself.`, uk: `Жоден список не може його вмістити: списки вкладаються щонайбільше на ${String(MAX_LIST_DEPTH)} рівні, і список не може бути всередині себе.` })}
            </p>
          )}
        </PickerPanel>
      )}
    </div>
  )
}

function Choice({
  name,
  icon,
  depth,
  chosen,
  onSelect,
}: {
  name: string
  icon: ReactNode
  /** How far in it is drawn: as deep as the list it names sits, so the choices read as the lists do. */
  depth: number
  chosen: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={chosen}
      onClick={onSelect}
      className={chosen ? `${option} ${optionOn}` : `${option} ${optionOff}`}
    >
      <span aria-hidden="true" className="w-5 shrink-0 md:w-3">
        {chosen ? '✓' : ''}
      </span>
      {depth > 0 && <span aria-hidden="true" className="shrink-0" style={{ width: `${String(depth * 0.75)}rem` }} />}
      <span
        aria-hidden="true"
        className="grid shrink-0 place-items-center text-neutral-400 [&>svg]:size-5 md:[&>svg]:size-4 dark:text-neutral-500"
      >
        {icon}
      </span>
      <span className="min-w-0 truncate">{name}</span>
    </button>
  )
}
