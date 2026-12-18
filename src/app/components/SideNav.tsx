import { Fragment, useId, type ReactElement, type ReactNode } from 'react'
import { isShared, listDepth, sortLists, type List, type ListId } from '../../core'
import { isViewOn, modesShown, organizePagesShown, reflectPagesShown, rewardsPagesShown, useFeaturesOff } from '../features'
import { navItemOff, navItemOn } from '../navTones'
import { describeNoticeCount } from '../notificationLabels'
import { useListDropTarget } from '../useListDropTarget'
import { isUnder, oneListView, UNDER_SETTINGS, VIEW_LABELS, type FixedView, type View } from '../view'
import { VIEW_ICONS } from '../viewIcons'
import { AppLogo } from './AppLogo'
import { ChevronIcon } from './ChevronIcon'
import { FolderIcon } from './FolderIcon'
import { PeopleIcon } from './PeopleIcon'
import { InboxIcon } from './InboxIcon'
import { KeyWaitingMark } from './KeyWaitingMark'
import { t } from '../language'

/**
 * The views, grouped by what they are for (UI-30): when — the ones named after
 * a period; the work and where it is filed — the habits, every task, the
 * lists and the goals it is done for (GOAL-16); what pushes it along — the level, the rewards and the modes (MODE-1);
 * Organize, with the tags and the notes (UI-81); Reflect, looking back at the
 * day, with the balance of time, the activity log and the journal (UI-83); the
 * notices waiting, on Notifications (NOTIF-1);
 * then the trash, then settings, with its pages under it (UI-35). A thin line is
 * drawn between groups. Lists opens onto the Inbox and every list under it, so
 * a list is one click away and a task can be dropped on one to file it, and
 * folds them away when they are not wanted. Rewards keeps its pages under it in
 * the same way, Modes a page for each mode (MODE-7), Organize Tags and the
 * notes, and Reflect Balance, the activity log and the journal; each folds
 * away as Lists does.
 * A tag's tasks have no entry, nor a goal's: Tags and Goals stay marked for them. More is not here: every page on it is, so it
 * would be a click on the way to somewhere already listed (UI-45). A page whose
 * feature is switched off on Settings has no entry at all (FEAT-2).
 */
const VIEW_GROUPS: readonly (readonly FixedView[])[] = [
  ['today', 'tomorrow', 'week', 'month'],
  ['habits', 'tasks', 'lists', 'goals'],
  ['level', 'rewards', 'modes'],
  ['organize'],
  ['reflect'],
  ['notifications'],
  ['trash'],
  ['settings'],
]

const item = 'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors'

const subItemBase = 'flex w-full min-w-0 items-center gap-2 rounded-lg py-1.5 pr-3 text-left text-sm transition-colors'
/** A page under Lists, Rewards, Modes, Organize, Reflect or Settings: indented to start where the word above does, and a little shorter. */
const subItem = `${subItemBase} pl-[2.375rem]`
/** A task being carried over it, to be dropped there. */
const subItemOver = 'bg-blue-50 text-blue-700 ring-1 ring-blue-300 ring-inset dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-500/40'
const subGlyph = 'size-3.5 shrink-0'
/** A mode wears an emoji rather than a drawing, which needs a box of its own to sit in the middle of. */
const subEmoji = 'inline-flex size-3.5 shrink-0 items-center justify-center text-[0.8125rem] leading-none'

/**
 * How an entry is softened while Procrastination mode is on (JUST-5). It sits on
 * each entry rather than on the sidebar itself: opacity fades a whole box and
 * everything in it at once, so a lit Today inside a faded sidebar is not a thing
 * a child can ask for.
 */
const dim = 'opacity-25'

/** The chevron at the end of Lists, Rewards, Organize, Modes, Reflect or Settings that folds what is under it: quiet until pointed at. */
const foldButton =
  'absolute inset-y-0 right-1.5 my-auto grid size-6 place-items-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-200/70 hover:text-neutral-900 dark:text-neutral-500 dark:hover:bg-neutral-700/60 dark:hover:text-neutral-100'

interface SideNavProps {
  view: View
  /** Every list there is, to go to and to drop a task on. */
  lists: readonly List[]
  /** Whether the lists are shown under Lists, or folded away. */
  listsOpen: boolean
  /** Whether the rewards pages are shown under Rewards, or folded away. */
  rewardsOpen: boolean
  /** Whether each mode's page is shown under Modes, or folded away. */
  modesOpen: boolean
  /** Whether Tags and the notes are shown under Organize, or folded away. */
  organizeOpen: boolean
  /** Whether Balance, the activity log and the journal are shown under Reflect, or folded away. */
  reflectOpen: boolean
  /** Whether Settings' pages are shown under it, or folded away. */
  settingsOpen: boolean
  /** Whether a key is waiting, which marks Cases under Rewards (CHST-22). */
  keyWaiting?: boolean
  /** How many notices are standing, counted beside Notifications (NOTIF-6). */
  notices?: number
  /** Soften the sidebar, Today apart, while Procrastination mode is on (JUST-5). */
  dimmed?: boolean
  onChange: (view: View) => void
  onListsOpenChange: (open: boolean) => void
  onRewardsOpenChange: (open: boolean) => void
  onModesOpenChange: (open: boolean) => void
  onOrganizeOpenChange: (open: boolean) => void
  onReflectOpenChange: (open: boolean) => void
  onSettingsOpenChange: (open: boolean) => void
}

/**
 * Which screen you are on: a plain list down the left, under the app's mark.
 * Only where there is room for one — a phone gets the bar along the bottom
 * instead (BottomNav), and no mark above the work. The one you are on is
 * marked, a list under Lists included — or Lists itself while the lists are
 * folded away. Tags stays marked while a tag's tasks are open (TAG-17); Rewards
 * has its own entry here, with Cases, the history, the prizes, the wishlist
 * and the rules under it, and each of the five is marked itself (RWD-19) — or Rewards alone while they
 * are folded away, as with Lists. Modes is listed the same way, with each
 * mode's page under it (MODE-7), Organize with Tags and the notes under it
 * (UI-81), and Reflect with Balance, the activity log and the journal under it
 * (UI-83), and Settings with its pages (UI-35). Each of their pages has a strip across its top as well (UI-84),
 * which saves coming back here to step from one to the next.
 */
export function SideNav({
  view,
  lists,
  listsOpen,
  rewardsOpen,
  modesOpen,
  organizeOpen,
  reflectOpen,
  settingsOpen,
  keyWaiting = false,
  notices = 0,
  dimmed = false,
  onChange,
  onListsOpenChange,
  onRewardsOpenChange,
  onModesOpenChange,
  onOrganizeOpenChange,
  onReflectOpenChange,
  onSettingsOpenChange,
}: SideNavProps) {
  const listsId = useId()
  const rewardsId = useId()
  const modesId = useId()
  const organizeId = useId()
  const reflectId = useId()
  const settingsId = useId()
  // What is switched off on Settings has no entry here (FEAT-2).
  const off = useFeaturesOff()

  // Today is where the one task is, so it stays at full strength while the rest
  // of the sidebar softens: the way back is always readable (JUST-5).
  const soften = (value: FixedView) => (dimmed && value !== 'today' ? dim : undefined)

  // A group whose every page is switched off is left out whole, so no two lines
  // meet with nothing between them.
  const groups = VIEW_GROUPS.map((group) => group.filter((value) => isViewOn(value, off))).filter(
    (group) => group.length > 0,
  )

  return (
    <nav aria-label={t({ en: 'Views', uk: 'Розділи' })} className="hidden md:block md:w-44 md:shrink-0">
      <AppLogo className={`mb-3 flex items-center gap-2.5 px-3${dimmed ? ` ${dim}` : ''}`} />
      <ul className="flex flex-col gap-0.5">
        {groups.map((group, index) => (
          <Fragment key={group[0]}>
            {index > 0 && (
              <li
                aria-hidden="true"
                className={`mx-3 my-1.5 border-t border-neutral-200 dark:border-neutral-800${dimmed ? ` ${dim}` : ''}`}
              />
            )}
            {group.map((value) =>
              value === 'lists' ? (
                <FoldableEntry
                  key={value}
                  value={value}
                  // Folded away, Lists stands for whatever is under it; open, each list is marked itself.
                  active={listsOpen ? view === 'lists' : isUnder(view, 'lists')}
                  open={listsOpen}
                  id={listsId}
                  dimmed={dimmed}
                  foldLabel={t({ en: 'Show lists', uk: 'Показати списки' })}
                  onSelect={onChange}
                  onOpenChange={onListsOpenChange}
                >
                  <ListEntry
                    listId={null}
                    name={VIEW_LABELS.inbox}
                    icon={<InboxIcon className={subGlyph} />}
                    active={view === 'inbox'}
                    onSelect={() => { onChange('inbox') }}
                  />
                  {sortLists(lists).map((list) => (
                    <ListEntry
                      key={list.id}
                      listId={list.id}
                      name={list.name}
                      depth={listDepth(list, lists)}
                      // A list someone else sees too wears two people rather than a folder (LST-35).
                      icon={isShared(list) ? <PeopleIcon className={subGlyph} /> : <FolderIcon className={subGlyph} />}
                      active={view === oneListView(list.id)}
                      onSelect={() => { onChange(oneListView(list.id)) }}
                    />
                  ))}
                </FoldableEntry>
              ) : value === 'rewards' ? (
                <FoldableEntry
                  key={value}
                  value={value}
                  active={rewardsOpen ? view === 'rewards' : isUnder(view, 'rewards')}
                  open={rewardsOpen}
                  id={rewardsId}
                  dimmed={dimmed}
                  foldLabel={t({ en: 'Show rewards pages', uk: 'Показати сторінки нагород' })}
                  onSelect={onChange}
                  onOpenChange={onRewardsOpenChange}
                >
                  {rewardsPagesShown(off).map((page) => (
                    <SubNavButton
                      key={page}
                      value={page}
                      active={view === page}
                      marked={page === 'rewards/cases' && keyWaiting}
                      onSelect={onChange}
                    />
                  ))}
                </FoldableEntry>
              ) : value === 'modes' ? (
                <FoldableEntry
                  key={value}
                  value={value}
                  active={modesOpen ? view === 'modes' : isUnder(view, 'modes')}
                  open={modesOpen}
                  id={modesId}
                  dimmed={dimmed}
                  foldLabel={t({ en: 'Show modes', uk: 'Показати режими' })}
                  onSelect={onChange}
                  onOpenChange={onModesOpenChange}
                >
                  {modesShown(off).map((mode) => (
                    <SubNavButton key={mode} value={mode} active={view === mode} glyph={subEmoji} onSelect={onChange} />
                  ))}
                </FoldableEntry>
              ) : value === 'organize' ? (
                <FoldableEntry
                  key={value}
                  value={value}
                  active={organizeOpen ? view === 'organize' : isUnder(view, 'organize')}
                  open={organizeOpen}
                  id={organizeId}
                  dimmed={dimmed}
                  foldLabel={t({ en: 'Show Organize pages', uk: 'Показати сторінки організації' })}
                  onSelect={onChange}
                  onOpenChange={onOrganizeOpenChange}
                >
                  {organizePagesShown(off).map((page) => (
                    // A tag's tasks have no entry, so Tags stands for them (TAG-17).
                    <SubNavButton key={page} value={page} active={isUnder(view, page)} onSelect={onChange} />
                  ))}
                </FoldableEntry>
              ) : value === 'reflect' ? (
                <FoldableEntry
                  key={value}
                  value={value}
                  active={reflectOpen ? view === 'reflect' : isUnder(view, 'reflect')}
                  open={reflectOpen}
                  id={reflectId}
                  dimmed={dimmed}
                  foldLabel={t({ en: 'Show Reflect pages', uk: 'Показати сторінки рефлексії' })}
                  onSelect={onChange}
                  onOpenChange={onReflectOpenChange}
                >
                  {reflectPagesShown(off).map((page) => (
                    <SubNavButton key={page} value={page} active={view === page} onSelect={onChange} />
                  ))}
                </FoldableEntry>
              ) : value === 'settings' ? (
                <FoldableEntry
                  key={value}
                  value={value}
                  active={settingsOpen ? view === 'settings' : isUnder(view, 'settings')}
                  open={settingsOpen}
                  id={settingsId}
                  dimmed={dimmed}
                  foldLabel={t({ en: 'Show settings pages', uk: 'Показати сторінки налаштувань' })}
                  onSelect={onChange}
                  onOpenChange={onSettingsOpenChange}
                >
                  {UNDER_SETTINGS.map((page) => (
                    <SubNavButton key={page} value={page} active={view === page} onSelect={onChange} />
                  ))}
                </FoldableEntry>
              ) : (
                <li key={value} className={soften(value)}>
                  <NavButton
                    value={value}
                    active={isUnder(view, value)}
                    count={value === 'notifications' ? notices : 0}
                    onSelect={onChange}
                  />
                </li>
              ),
            )}
          </Fragment>
        ))}
      </ul>
    </nav>
  )
}

interface FoldableEntryProps {
  value: FixedView
  active: boolean
  /** Whether what is under it is shown, or folded away. */
  open: boolean
  /** Softened with the rest of the sidebar while Procrastination mode is on (JUST-5). */
  dimmed?: boolean
  /** What the chevron controls, for a screen reader. */
  id: string
  foldLabel: string
  onSelect: (view: View) => void
  onOpenChange: (open: boolean) => void
  children: ReactNode
}

/**
 * An entry with pages under it — Lists, Rewards, Modes, Organize, Reflect, Settings — each
 * a click away, and a chevron that folds them away when they are not wanted
 * (LST-26, RWD-19, MODE-7, UI-81, UI-83, UI-35). The entry itself still goes to its own page.
 */
function FoldableEntry({
  value,
  active,
  open,
  id,
  dimmed = false,
  foldLabel,
  onSelect,
  onOpenChange,
  children,
}: FoldableEntryProps) {
  return (
    <li className={dimmed ? dim : undefined}>
      <div className="relative">
        <NavButton value={value} active={active} onSelect={onSelect} />
        <button
          type="button"
          onClick={() => { onOpenChange(!open) }}
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          aria-label={foldLabel}
          className={foldButton}
        >
          <ChevronIcon className={`size-4 transition-transform ${open ? '' : '-rotate-90'}`} />
        </button>
      </div>
      {open && (
        <ul id={id} aria-label={VIEW_LABELS[value]} className="mt-0.5 flex flex-col gap-0.5">
          {children}
        </ul>
      )}
    </li>
  )
}

interface NavButtonProps {
  value: FixedView
  active: boolean
  /** How many are waiting on the page, at the end of the entry; nothing at none (NOTIF-6). */
  count?: number
  onSelect: (view: View) => void
}

function NavButton({ value, active, count = 0, onSelect }: NavButtonProps) {
  const Icon = VIEW_ICONS[value]
  const label = VIEW_LABELS[value]

  return (
    <button
      type="button"
      onClick={() => { onSelect(value) }}
      aria-current={active ? 'page' : undefined}
      aria-label={count > 0 ? `${label}, ${describeNoticeCount(count)}` : undefined}
      className={active ? `${item} ${navItemOn}` : `${item} ${navItemOff}`}
    >
      <Icon />
      {label}
      {count > 0 && <span className="ml-auto text-xs tabular-nums text-neutral-500 dark:text-neutral-400">{count}</span>}
    </button>
  )
}

interface SubNavButtonProps {
  value: FixedView
  active: boolean
  /** Something is waiting on this page: a dot after its name (CHST-22). */
  marked?: boolean
  /** How the page's glyph is drawn: a mode's emoji needs more said than a drawing does. */
  glyph?: string
  onSelect: (view: View) => void
}

/** A page under Rewards, Modes, Organize, Reflect or Settings: the same indent as a list under Lists, and nothing to drop on it. */
function SubNavButton({ value, active, marked = false, glyph = subGlyph, onSelect }: SubNavButtonProps) {
  const Icon = VIEW_ICONS[value]

  return (
    <li>
      <button
        type="button"
        onClick={() => { onSelect(value) }}
        aria-current={active ? 'page' : undefined}
        className={`${subItem} ${active ? navItemOn : navItemOff}`}
      >
        <Icon className={glyph} />
        <span className="min-w-0 truncate">{VIEW_LABELS[value]}</span>
        {marked && <KeyWaitingMark />}
      </button>
    </li>
  )
}

interface ListEntryProps {
  /** The list, or null for the Inbox. */
  listId: ListId | null
  name: string
  icon: ReactElement
  active: boolean
  /** How deep it sits inside other lists (LST-39): 0 for one straight under Lists. */
  depth?: number
  onSelect: () => void
}

/** A list under Lists: goes to its view, and files a task dropped on it. A list inside another is drawn in under it. */
function ListEntry({ listId, name, icon, active, depth = 0, onSelect }: ListEntryProps) {
  const { isOver, setNodeRef } = useListDropTarget(listId, name)
  const tone = isOver ? subItemOver : active ? navItemOn : navItemOff

  return (
    <li ref={setNodeRef}>
      <button
        type="button"
        onClick={onSelect}
        aria-current={active ? 'page' : undefined}
        title={name}
        className={`${subItem} ${tone}`}
        style={depth > 0 ? { paddingLeft: `calc(2.375rem + ${String(depth * 0.75)}rem)` } : undefined}
      >
        {icon}
        <span className="min-w-0 truncate">{name}</span>
      </button>
    </li>
  )
}
