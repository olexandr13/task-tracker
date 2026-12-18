// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createList, type FeaturesOff, type List } from '../../core'
import { FeaturesContext } from '../features'
import type { View } from '../view'
import { SideNav } from './SideNav'

/* The sidebar. UI ids refer to wiki/interface.md, TAG ids to wiki/tags.md, RWD ids to
   wiki/rewards.md, LST ids to wiki/lists.md, MODE ids to wiki/modes.md, FEAT ids to wiki/features.md. */

afterEach(cleanup)

const WORK = createList('Work', new Date('2026-09-01T00:00:00.000Z'))
const HOME = createList('Home', new Date('2026-09-02T00:00:00.000Z'))

function setup(
  view: View,
  lists: readonly List[] = [],
  listsOpen = true,
  dimmed = false,
  rewardsOpen = true,
  modesOpen = true,
  organizeOpen = true,
  reflectOpen = true,
  settingsOpen = false,
) {
  const onChange = vi.fn()
  const onListsOpenChange = vi.fn()
  const onRewardsOpenChange = vi.fn()
  const onModesOpenChange = vi.fn()
  const onOrganizeOpenChange = vi.fn()
  const onReflectOpenChange = vi.fn()
  const onSettingsOpenChange = vi.fn()
  render(
    <SideNav
      view={view}
      lists={lists}
      listsOpen={listsOpen}
      rewardsOpen={rewardsOpen}
      modesOpen={modesOpen}
      organizeOpen={organizeOpen}
      reflectOpen={reflectOpen}
      settingsOpen={settingsOpen}
      dimmed={dimmed}
      onChange={onChange}
      onListsOpenChange={onListsOpenChange}
      onRewardsOpenChange={onRewardsOpenChange}
      onModesOpenChange={onModesOpenChange}
      onOrganizeOpenChange={onOrganizeOpenChange}
      onReflectOpenChange={onReflectOpenChange}
      onSettingsOpenChange={onSettingsOpenChange}
    />,
  )
  return {
    user: userEvent.setup(),
    onChange,
    onListsOpenChange,
    onRewardsOpenChange,
    onModesOpenChange,
    onOrganizeOpenChange,
    onReflectOpenChange,
    onSettingsOpenChange,
  }
}

const foldButton = () => screen.getByRole('button', { name: 'Show lists' })
const rewardsFoldButton = () => screen.getByRole('button', { name: 'Show rewards pages' })
const modesFoldButton = () => screen.getByRole('button', { name: 'Show modes' })
const organizeFoldButton = () => screen.getByRole('button', { name: 'Show Organize pages' })
const reflectFoldButton = () => screen.getByRole('button', { name: 'Show Reflect pages' })

const marked = () => screen.getAllByRole('button').filter((button) => button.getAttribute('aria-current') === 'page')

describe('SideNav', () => {
  it('opens with the app\'s mark above the views (UI-52)', () => {
    setup('today')

    expect(screen.getByText('PickMe')).toBeTruthy()
  })

  it('groups the work, what pushes it along, Organize and Reflect, with each mode under Modes, Tags and the notes under Organize, Balance, the activity log and the journal under Reflect, none for any one tag or goal and none for More (UI-30, UI-45, UI-81, UI-83, TAG-17, GOAL-16, RWD-19, LST-13, MODE-1, MODE-7, NOTE-1, BAL-1, ACT-1, JRN-1)', () => {
    setup('today')

    const settingsFoldButton = screen.getByRole('button', { name: 'Show settings pages' })
    const folds = [foldButton(), rewardsFoldButton(), modesFoldButton(), organizeFoldButton(), reflectFoldButton(), settingsFoldButton]
    const entries = screen.getAllByRole('button').filter((button) => !folds.includes(button))
    expect(entries.map((button) => button.textContent)).toEqual([
      'Today',
      'Tomorrow',
      'Week',
      'Month',
      'Habits',
      'Tasks',
      'Lists',
      'Inbox',
      'Goals',
      'Level',
      'Rewards',
      'Cases',
      'History',
      'Prizes',
      'Wishlist',
      'Rules',
      'Modes',
      '🫠Procrastination',
      '🌱Warm-up',
      '🔔Nudge',
      '⏰Check-in',
      'Organize',
      'Tags',
      'Notes',
      'Reflect',
      'Balance',
      'Areas of life',
      'Activity log',
      'Journal',
      'Assistant',
      'Notifications',
      'Trash',
      'Settings',
    ])
  })

  it('counts the notices waiting beside Notifications, and nothing at none (NOTIF-6)', () => {
    const { unmount } = render(
      <SideNav
        view="today"
        lists={[]}
        listsOpen
        rewardsOpen
        modesOpen
        organizeOpen
        reflectOpen
        settingsOpen={false}
        notices={2}
        onChange={vi.fn()}
        onListsOpenChange={vi.fn()}
        onRewardsOpenChange={vi.fn()}
        onModesOpenChange={vi.fn()}
        onOrganizeOpenChange={vi.fn()}
        onReflectOpenChange={vi.fn()}
        onSettingsOpenChange={vi.fn()}
      />,
    )
    expect(screen.getByRole('button', { name: 'Notifications, 2 waiting' }).textContent).toBe('Notifications2')
    unmount()

    setup('today')
    expect(screen.getByRole('button', { name: 'Notifications' }).textContent).toBe('Notifications')
  })

  it('goes to the Lists page (LST-13)', async () => {
    const { user, onChange } = setup('today')

    await user.click(screen.getByRole('button', { name: 'Lists' }))

    expect(onChange).toHaveBeenCalledWith('lists')
  })

  it('goes to Tags (TAG-17)', async () => {
    const { user, onChange } = setup('today')

    await user.click(screen.getByRole('button', { name: 'Tags' }))

    expect(onChange).toHaveBeenCalledWith('tags')
  })

  it('goes to Organize, and to Tags and the notes under it (UI-81)', async () => {
    const { user, onChange } = setup('today')

    await user.click(screen.getByRole('button', { name: 'Organize' }))
    const under = within(screen.getByRole('list', { name: 'Organize' }))
    await user.click(under.getByRole('button', { name: 'Tags' }))
    await user.click(under.getByRole('button', { name: 'Notes' }))

    expect(onChange.mock.calls).toEqual([['organize'], ['tags'], ['notes']])
    expect(under.queryByRole('button', { name: 'Modes' })).toBeNull()
  })

  it('marks Organize itself while its page is open, and each page under it on its own (UI-8, UI-81)', () => {
    setup('organize')
    expect(marked().map((button) => button.textContent)).toEqual(['Organize'])
    cleanup()

    setup('notes')
    expect(marked().map((button) => button.textContent)).toEqual(['Notes'])
  })

  it('folds Tags and the notes away and opens them again, without leaving the view (UI-81)', async () => {
    const { user, onChange, onOrganizeOpenChange } = setup('today')

    expect(organizeFoldButton().getAttribute('aria-expanded')).toBe('true')
    expect(organizeFoldButton().getAttribute('aria-controls')).toBe(screen.getByRole('list', { name: 'Organize' }).id)

    await user.click(organizeFoldButton())

    expect(onOrganizeOpenChange).toHaveBeenCalledWith(false)
    expect(onChange).not.toHaveBeenCalled()

    cleanup()
    const folded = setup('today', [], true, false, true, true, false)
    await folded.user.click(organizeFoldButton())

    expect(folded.onOrganizeOpenChange).toHaveBeenCalledWith(true)
  })

  it('leaves everything under Organize out while folded, and marks Organize for the page you are on (UI-8, UI-81)', () => {
    for (const view of ['tags', 'tag/work', 'notes'] as const) {
      setup(view, [], true, false, true, true, false)

      expect(screen.queryByRole('list', { name: 'Organize' })).toBeNull()
      expect(screen.queryByRole('button', { name: 'Tags' })).toBeNull()
      expect(marked().map((button) => button.textContent)).toEqual(['Organize'])
      cleanup()
    }
  })

  it('draws Modes as an entry of its own, with the modes a step in from it as Tags is from Organize (UI-81, MODE-7)', () => {
    setup('today')

    const indent = (name: string) => screen.getByRole('button', { name }).className.match(/pl-\[[^\]]+\]|px-\d+/)?.[0]
    expect(indent('Organize')).toBe('px-3')
    expect(indent('Modes')).toBe('px-3')
    expect(indent('Tags')).toBe('pl-[2.375rem]')
    expect(indent('Nudge')).toBe('pl-[2.375rem]')
  })

  it('goes to Reflect, and to Balance, the activity log and the journal under it (UI-83)', async () => {
    const { user, onChange } = setup('today')

    await user.click(screen.getByRole('button', { name: 'Reflect' }))
    const under = within(screen.getByRole('list', { name: 'Reflect' }))
    await user.click(under.getByRole('button', { name: 'Balance' }))
    await user.click(under.getByRole('button', { name: 'Activity log' }))
    await user.click(under.getByRole('button', { name: 'Journal' }))

    expect(onChange.mock.calls).toEqual([['reflect'], ['balance'], ['activity'], ['journal']])
  })

  it('marks Reflect itself while its page is open, and each page under it on its own (UI-8, UI-83)', () => {
    setup('reflect')
    expect(marked().map((button) => button.textContent)).toEqual(['Reflect'])
    cleanup()

    setup('journal')
    expect(marked().map((button) => button.textContent)).toEqual(['Journal'])
  })

  it('folds Balance, the activity log and the journal away and opens them again, without leaving the view (UI-83)', async () => {
    const { user, onChange, onReflectOpenChange } = setup('today')

    expect(reflectFoldButton().getAttribute('aria-expanded')).toBe('true')
    expect(reflectFoldButton().getAttribute('aria-controls')).toBe(screen.getByRole('list', { name: 'Reflect' }).id)

    await user.click(reflectFoldButton())

    expect(onReflectOpenChange).toHaveBeenCalledWith(false)
    expect(onChange).not.toHaveBeenCalled()

    cleanup()
    const folded = setup('today', [], true, false, true, true, true, false)
    await folded.user.click(reflectFoldButton())

    expect(folded.onReflectOpenChange).toHaveBeenCalledWith(true)
  })

  it('leaves everything under Reflect out while folded, and marks Reflect for the page you are on (UI-8, UI-83)', () => {
    for (const view of ['balance', 'activity', 'journal'] as const) {
      setup(view, [], true, false, true, true, true, false)

      expect(screen.queryByRole('list', { name: 'Reflect' })).toBeNull()
      expect(screen.queryByRole('button', { name: 'Balance' })).toBeNull()
      expect(marked().map((button) => button.textContent)).toEqual(['Reflect'])
      cleanup()
    }
  })

  it('indents the pages under Reflect as those under Organize are (UI-83)', () => {
    setup('today')

    const indent = (name: string) => screen.getByRole('button', { name }).className.match(/pl-\[[^\]]+\]|px-\d+/)?.[0]
    expect(indent('Reflect')).toBe('px-3')
    expect(indent('Journal')).toBe('pl-[2.375rem]')
  })

  it('goes to Rewards from its own entry (RWD-19)', async () => {
    const { user, onChange } = setup('today')

    await user.click(screen.getByRole('button', { name: 'Rewards' }))

    expect(onChange).toHaveBeenCalledWith('rewards')
  })

  it('marks Tags while the Tags page or a tag\'s tasks are open (UI-8, TAG-17)', () => {
    setup('tags')
    expect(marked().map((button) => button.textContent)).toEqual(['Tags'])
    cleanup()

    setup('tag/work')
    expect(marked().map((button) => button.textContent)).toEqual(['Tags'])
  })

  it('marks Balance itself (UI-8, UI-83, BAL-1)', () => {
    setup('balance')
    expect(marked().map((button) => button.textContent)).toEqual(['Balance'])
  })

  it('marks the activity log itself (UI-8, UI-83, ACT-1)', () => {
    setup('activity')
    expect(marked().map((button) => button.textContent)).toEqual(['Activity log'])
  })

  it('marks Modes, and each mode\'s page itself (UI-8, UI-30, MODE-7)', () => {
    setup('modes')
    expect(marked().map((button) => button.textContent)).toEqual(['Modes'])
    cleanup()

    setup('modes/procrastination')
    // Each mode wears its own glyph here, as it does wherever it is named (MODE-2).
    expect(marked().map((button) => button.textContent)).toEqual(['🫠Procrastination'])
    cleanup()

    setup('modes/warm-up')
    expect(marked().map((button) => button.textContent)).toEqual(['🌱Warm-up'])
  })

  it('goes to Modes, and to one mode\'s page, from the sidebar (MODE-7)', async () => {
    const { user, onChange } = setup('today')

    await user.click(screen.getByRole('button', { name: 'Modes' }))
    await user.click(within(screen.getByRole('list', { name: 'Modes' })).getByRole('button', { name: 'Warm-up' }))

    expect(onChange.mock.calls).toEqual([['modes'], ['modes/warm-up']])
  })

  it('keeps the modes under Modes, in the order the page lists them (UI-30, MODE-2, MODE-7)', () => {
    setup('modes')

    const under = within(screen.getByRole('list', { name: 'Modes' }))
    expect(under.getAllByRole('button').map((button) => button.textContent)).toEqual([
      '🫠Procrastination',
      '🌱Warm-up',
      '🔔Nudge',
      '⏰Check-in',
    ])
  })

  it('folds the modes away and opens them again, without leaving the view (MODE-7)', async () => {
    const { user, onChange, onModesOpenChange } = setup('today')

    expect(modesFoldButton().getAttribute('aria-expanded')).toBe('true')
    expect(modesFoldButton().getAttribute('aria-controls')).toBe(screen.getByRole('list', { name: 'Modes' }).id)

    await user.click(modesFoldButton())

    expect(onModesOpenChange).toHaveBeenCalledWith(false)
    expect(onChange).not.toHaveBeenCalled()

    cleanup()
    const folded = setup('today', [], true, false, true, false)
    await folded.user.click(modesFoldButton())

    expect(folded.onModesOpenChange).toHaveBeenCalledWith(true)
  })

  it('leaves the modes out while folded, and marks Modes for the page you are on (UI-8, MODE-7)', () => {
    setup('modes/warm-up', [], true, false, true, false)

    expect(modesFoldButton().getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('list', { name: 'Modes' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Warm-up' })).toBeNull()
    expect(marked().map((button) => button.textContent)).toEqual(['Modes'])
  })

  it('marks Rewards itself while the Rewards page is open (UI-8, UI-30, RWD-19)', () => {
    setup('rewards')

    expect(marked().map((button) => button.textContent)).toEqual(['Rewards'])
  })

  it('folds the rewards pages away and opens them again, without leaving the view (RWD-19)', async () => {
    const { user, onChange, onRewardsOpenChange } = setup('today')

    expect(rewardsFoldButton().getAttribute('aria-expanded')).toBe('true')
    expect(rewardsFoldButton().getAttribute('aria-controls')).toBe(screen.getByRole('list', { name: 'Rewards' }).id)

    await user.click(rewardsFoldButton())

    expect(onRewardsOpenChange).toHaveBeenCalledWith(false)
    expect(onChange).not.toHaveBeenCalled()

    cleanup()
    const folded = setup('today', [], true, false, false)
    await folded.user.click(rewardsFoldButton())

    expect(folded.onRewardsOpenChange).toHaveBeenCalledWith(true)
  })

  it('leaves the rewards pages out while folded, and Rewards still goes to its page (RWD-19)', async () => {
    const { user, onChange } = setup('today', [], true, false, false)

    expect(rewardsFoldButton().getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('list', { name: 'Rewards' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Wishlist' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Rewards' }))

    expect(onChange).toHaveBeenCalledWith('rewards')
  })

  it('marks Rewards while one of its pages is open and they are folded (UI-8, RWD-19)', () => {
    setup('rewards/wishlist', [], true, false, false)

    expect(marked().map((button) => button.textContent)).toEqual(['Rewards'])
  })

  it('keeps the rewards pages under Rewards, each marked on its own (UI-30, RWD-30)', async () => {
    const { user, onChange } = setup('rewards/wishlist')

    const under = within(screen.getByRole('list', { name: 'Rewards' }))
    expect(under.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Cases',
      'History',
      'Prizes',
      'Wishlist',
      'Rules',
    ])
    // The page itself is marked, not Rewards above it.
    expect(marked().map((button) => button.textContent)).toEqual(['Wishlist'])

    await user.click(under.getByRole('button', { name: 'History' }))

    expect(onChange).toHaveBeenCalledWith('rewards/history')
  })

  it('keeps Lists open, with the Inbox and then every list under it (LST-13)', () => {
    setup('today', [HOME, WORK])

    const under = within(screen.getByRole('list', { name: 'Lists' }))
    expect(under.getAllByRole('button').map((button) => button.textContent)).toEqual(['Inbox', 'Work', 'Home'])
  })

  it('goes to a list\'s view, and to the Inbox, from its entry (LST-8, LST-11)', async () => {
    const { user, onChange } = setup('today', [WORK])

    await user.click(screen.getByRole('button', { name: 'Work' }))
    await user.click(screen.getByRole('button', { name: 'Inbox' }))

    expect(onChange.mock.calls).toEqual([[`list/${WORK.id}`], ['inbox']])
  })

  it('marks the list whose view is open, rather than Lists (UI-8, LST-8)', () => {
    setup(`list/${WORK.id}`, [WORK, HOME])

    expect(marked().map((button) => button.textContent)).toEqual(['Work'])
  })

  it('marks the Inbox while it is open (UI-8, LST-11)', () => {
    setup('inbox', [WORK])

    expect(marked().map((button) => button.textContent)).toEqual(['Inbox'])
  })

  it('marks Lists on the Lists page (UI-8, LST-13)', () => {
    setup('lists', [WORK])

    expect(marked().map((button) => button.textContent)).toEqual(['Lists'])
  })

  it('shows the lists as open when they are (LST-26)', () => {
    setup('today', [WORK])

    expect(foldButton().getAttribute('aria-expanded')).toBe('true')
    expect(foldButton().getAttribute('aria-controls')).toBe(screen.getByRole('list', { name: 'Lists' }).id)
  })

  it('folds the lists away without leaving the view (LST-26)', async () => {
    const { user, onChange, onListsOpenChange } = setup('today', [WORK])

    await user.click(foldButton())

    expect(onListsOpenChange).toHaveBeenCalledWith(false)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('opens folded lists again (LST-26)', async () => {
    const { user, onListsOpenChange } = setup('today', [WORK], false)

    await user.click(foldButton())

    expect(onListsOpenChange).toHaveBeenCalledWith(true)
  })

  it('leaves the Inbox and the lists out while folded, and Lists still goes to its page (LST-26)', async () => {
    const { user, onChange } = setup('today', [WORK], false)

    expect(foldButton().getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('list', { name: 'Lists' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Inbox' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Work' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Lists' }))

    expect(onChange).toHaveBeenCalledWith('lists')
  })

  it('marks Lists while a list\'s view or the Inbox is open and the lists are folded (UI-8, LST-26)', () => {
    setup(`list/${WORK.id}`, [WORK], false)
    expect(marked().map((button) => button.textContent)).toEqual(['Lists'])
    cleanup()

    setup('inbox', [WORK], false)
    expect(marked().map((button) => button.textContent)).toEqual(['Lists'])
  })

  it('dims while Procrastination mode is on, Today apart (JUST-5)', () => {
    setup('today', [], true, true)

    const entry = (name: string) => screen.getByRole('button', { name }).closest('li')
    expect(entry('Today')?.className ?? '').not.toMatch(/opacity-25/)
    expect(entry('Week')?.className).toMatch(/opacity-25/)
    expect(entry('Lists')?.className).toMatch(/opacity-25/)
    expect(entry('Modes')?.className).toMatch(/opacity-25/)
    expect(entry('Organize')?.className).toMatch(/opacity-25/)
    expect(entry('Reflect')?.className).toMatch(/opacity-25/)
    expect(screen.getByText('PickMe').closest('div')?.className).toMatch(/opacity-25/)
  })

  it('leaves every entry at full strength while the mode is off (JUST-5)', () => {
    setup('today')

    for (const name of ['Today', 'Week', 'Lists', 'Settings']) {
      expect(screen.getByRole('button', { name }).closest('li')?.className ?? '').not.toMatch(/opacity-25/)
    }
  })

  it('has no entry for a page switched off, nor for what is under it (FEAT-2, FEAT-9)', () => {
    const off: FeaturesOff = ['habits', 'cases', 'balance', 'activity']
    render(
      <FeaturesContext value={off}>
        <SideNav
          view="today"
          lists={[]}
          listsOpen
          rewardsOpen
          modesOpen
          organizeOpen
          reflectOpen
          settingsOpen={false}
          onChange={vi.fn()}
          onListsOpenChange={vi.fn()}
          onRewardsOpenChange={vi.fn()}
          onModesOpenChange={vi.fn()}
          onOrganizeOpenChange={vi.fn()}
          onReflectOpenChange={vi.fn()}
          onSettingsOpenChange={vi.fn()}
        />
      </FeaturesContext>,
    )

    const nav = screen.getByRole('navigation', { name: 'Views' })
    for (const name of ['Habits', 'Cases', 'Balance', 'Activity log', 'Warm-up', 'Check-in']) {
      expect(within(nav).queryByRole('button', { name })).toBeNull()
    }
    for (const name of ['Rewards', 'History', 'Modes', 'Procrastination', 'Nudge']) {
      expect(within(nav).getByRole('button', { name })).toBeDefined()
    }
  })

  it('draws a line between groups, and none for a group whose every page is switched off (UI-30, FEAT-2)', () => {
    /** The sidebar's top rows, each a line or the entry it holds. */
    function rows(off: FeaturesOff): string[] {
      const { unmount } = render(
        <FeaturesContext value={off}>
          <SideNav
            view="today"
            lists={[]}
            listsOpen={false}
            rewardsOpen={false}
            modesOpen={false}
            organizeOpen={false}
            reflectOpen={false}
            settingsOpen={false}
            onChange={vi.fn()}
            onListsOpenChange={vi.fn()}
            onRewardsOpenChange={vi.fn()}
            onModesOpenChange={vi.fn()}
            onOrganizeOpenChange={vi.fn()}
            onReflectOpenChange={vi.fn()}
            onSettingsOpenChange={vi.fn()}
          />
        </FeaturesContext>,
      )
      const list = within(screen.getByRole('navigation', { name: 'Views' })).getAllByRole('list')[0]
      const found = Array.from(list.children).map((row) =>
        row.getAttribute('aria-hidden') === 'true' ? '—' : (row.querySelector('button')?.textContent ?? ''),
      )
      unmount()
      return found
    }

    expect(rows([])).toEqual([
      'Today', 'Tomorrow', 'Week', 'Month', '—',
      'Habits', 'Tasks', 'Lists', 'Goals', '—',
      'Level', 'Rewards', 'Modes', '—',
      'Organize', '—',
      'Reflect', '—',
      'Notifications', '—',
      'Trash', '—',
      'Settings',
    ])
    expect(rows(['balance', 'areas', 'activity', 'journal', 'assistant'])).toEqual([
      'Today', 'Tomorrow', 'Week', 'Month', '—',
      'Habits', 'Tasks', 'Lists', 'Goals', '—',
      'Level', 'Rewards', 'Modes', '—',
      'Organize', '—',
      'Notifications', '—',
      'Trash', '—',
      'Settings',
    ])
    expect(rows(['levels', 'rewards', 'modes'])).toEqual([
      'Today', 'Tomorrow', 'Week', 'Month', '—',
      'Habits', 'Tasks', 'Lists', 'Goals', '—',
      'Organize', '—',
      'Reflect', '—',
      'Notifications', '—',
      'Trash', '—',
      'Settings',
    ])
    // Goals goes with its switch, the rest of its group staying (GOAL-20).
    expect(rows(['goals'])).toEqual([
      'Today', 'Tomorrow', 'Week', 'Month', '—',
      'Habits', 'Tasks', 'Lists', '—',
      'Level', 'Rewards', 'Modes', '—',
      'Organize', '—',
      'Reflect', '—',
      'Notifications', '—',
      'Trash', '—',
      'Settings',
    ])
    // Notifications is a group of its own, gone with its switch (NOTIF-8).
    expect(rows(['notifications'])).toEqual([
      'Today', 'Tomorrow', 'Week', 'Month', '—',
      'Habits', 'Tasks', 'Lists', 'Goals', '—',
      'Level', 'Rewards', 'Modes', '—',
      'Organize', '—',
      'Reflect', '—',
      'Trash', '—',
      'Settings',
    ])
    // Organize goes once all it holds is off (UI-81), Modes or no Modes; Reflect stays for the
    // activity log and the journal, Balance going with the tags (FEAT-4).
    expect(rows(['tags', 'notes'])).toEqual([
      'Today', 'Tomorrow', 'Week', 'Month', '—',
      'Habits', 'Tasks', 'Lists', 'Goals', '—',
      'Level', 'Rewards', 'Modes', '—',
      'Reflect', '—',
      'Notifications', '—',
      'Trash', '—',
      'Settings',
    ])
  })
})

describe('Settings and its pages (UI-35)', () => {
  const settingsOnly = (view: View, open: boolean) => setup(view, [], true, false, true, true, true, true, open)

  it('folds its pages away until asked, and says so', async () => {
    const { user, onSettingsOpenChange } = settingsOnly('settings/today', false)

    // Folded, Settings stands for whichever of its pages is open.
    expect(screen.getByRole('button', { name: 'Settings' }).getAttribute('aria-current')).toBe('page')
    expect(screen.queryByRole('button', { name: 'Appearance' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Show settings pages' }))
    expect(onSettingsOpenChange).toHaveBeenCalledWith(true)
  })

  it('lists them under it once open, marking the one you are on', async () => {
    const { user, onChange } = settingsOnly('settings/today', true)
    const pages = within(screen.getByRole('list', { name: 'Settings' })).getAllByRole('button')

    expect(pages.map((page) => page.textContent)).toEqual(['Account', 'Today’s blocks', 'Features', 'Appearance', 'Contact'])
    expect(pages.map((page) => page.getAttribute('aria-current'))).toEqual([null, 'page', null, null, null])
    expect(screen.getByRole('button', { name: 'Settings' }).getAttribute('aria-current')).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Features' }))
    expect(onChange).toHaveBeenCalledWith('settings/features')
  })
})
