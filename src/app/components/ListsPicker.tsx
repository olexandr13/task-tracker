import { useRef, useState } from 'react'
import { listDepth, sortLists, type List, type ListId } from '../../core'
import { controlOff, controlOn, rowControlIcon } from '../rowControls'
import { FolderIcon } from './FolderIcon'
import { ListChoice } from './ListPicker'
import { PickerPanel } from './PickerPanel'
import { t } from '../language'

interface ListsPickerProps {
  /** The lists chosen. */
  chosen: readonly ListId[]
  /** Every list there is, to choose from. */
  lists: readonly List[]
  onChange: (id: ListId, on: boolean) => void
  label: string
}

/**
 * Several lists at once, for a rule that holds for all of them (LIST-30): the
 * list picker's panel, which here **stays open** as the tag picker's does, each
 * list going on or coming off as it is pressed. The Inbox is no list, so it is
 * not among them.
 */
export function ListsPicker({ chosen, lists, onChange, label }: ListsPickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const shown = sortLists(lists)

  return (
    <div
      ref={root}
      className="relative min-w-0 shrink"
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
        title={t({ en: 'Choose lists', uk: 'Вибрати списки' })}
        className={`${rowControlIcon} ${chosen.length > 0 ? controlOn : controlOff}`}
      >
        <FolderIcon />
      </button>

      {isOpen && (
        <PickerPanel
          anchor={root}
          label={label}
          align="left"
          width="w-64 md:w-56"
          content="gap-0.5 p-1.5 md:p-1"
          onClose={() => { setIsOpen(false) }}
        >
          <div role="group" aria-label={t({ en: 'Lists', uk: 'Списки' })} className="flex max-h-60 flex-col overflow-y-auto">
            {shown.map((list) => {
              const on = chosen.includes(list.id)
              return (
                <ListChoice
                  key={list.id}
                  name={list.name}
                  icon={<FolderIcon />}
                  depth={listDepth(list, shown)}
                  chosen={on}
                  onSelect={() => { onChange(list.id, !on) }}
                />
              )
            })}
          </div>
        </PickerPanel>
      )}
    </div>
  )
}
