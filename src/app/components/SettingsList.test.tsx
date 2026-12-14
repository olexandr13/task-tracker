// @vitest-environment jsdom
import { NO_ASSISTANT_KEYS } from '../../storage/assistantModels'
import { cleanup, render, screen, within } from '@testing-library/react'
import { useState, type ComponentProps } from 'react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Account } from '../../storage/authService'
import type { SettingsLayout } from '../../storage/settingsLayoutRepository'
import { SettingsList } from './SettingsList'

/*
 * The settings page. UI ids refer to wiki/interface.md, HAB ids to wiki/habits.md, CHST ids to wiki/cases.md,
 * FEAT ids to wiki/features.md, STORE ids to wiki/storage.md.
 */

afterEach(cleanup)

const ADA: Account = {
  id: 'uid-ada',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  provider: 'google',
}

type Props = ComponentProps<typeof SettingsList>

/** The page, with its layout held above it as the screen holds it, so folding takes effect. */
function Settings({ from, onFoldChange, ...props }: Partial<Props> & { from: SettingsLayout }) {
  const [layout, setLayout] = useState(from)
  return (
    <SettingsList
      account={ADA}
      onSignOut={vi.fn()}
      backup={{ state: 'idle' }}
      onExport={vi.fn()}
      onImport={vi.fn()}
      theme="system"
      onThemeChange={vi.fn()}
      language={{ choice: null, loading: false }}
      onLanguageChange={vi.fn()}
      view={{ showDetails: false }}
      onViewChange={vi.fn()}
      habitView={{ showDetails: false }}
      onHabitViewChange={vi.fn()}
      habitRests={{ on: false, loading: false }}
      onHabitRestsChange={vi.fn()}
      casesCounting={{ countUnpaid: true, loading: false }}
      onCasesCountUnpaidChange={vi.fn()}
      assistantKeys={NO_ASSISTANT_KEYS}
      onAssistantKeyChange={vi.fn()}
      features={{ off: [], loading: false }}
      onFeatureChange={vi.fn()}
      {...props}
      layout={layout}
      onFoldChange={(part, open) => {
        onFoldChange?.(part, open)
        setLayout((latest) => ({ ...latest, [part]: open }))
      }}
    />
  )
}

function renderSettings(props: Partial<Props> & { from?: SettingsLayout } = {}) {
  render(<Settings from={props.from ?? {}} {...props} />)
  return userEvent.setup()
}

const section = (name: string) => within(screen.getByRole('region', { name }))
const features = () => section('Features')

describe('the sections (UI-35)', () => {
  it('shows which version of the app is open', () => {
    renderSettings()

    expect(screen.getByText(`Version ${__APP_VERSION__}`)).not.toBeNull()
  })

  it('puts Account, Features, Appearance and Contact in that order, each open to begin with', () => {
    renderSettings()

    const headings = screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)
    expect(headings).toEqual(['Account', 'Features', 'Appearance', 'Contact'])
    for (const name of headings) {
      expect(screen.getByRole('button', { name: name ?? '' }).getAttribute('aria-expanded')).toBe('true')
    }
  })

  it('holds the account and its backup under Account', () => {
    renderSettings()

    expect(section('Account').getByText('Ada Lovelace')).not.toBeNull()
    expect(section('Account').getByRole('button', { name: 'Sign out' })).not.toBeNull()
    expect(section('Account').getByRole('button', { name: 'Export' })).not.toBeNull()
  })

  it('holds the theme under Appearance', () => {
    renderSettings()

    expect(section('Appearance').getByRole('radiogroup', { name: 'Theme' })).not.toBeNull()
  })

  it('turns Show task details on and off under Appearance, as the View settings button does (UI-42)', async () => {
    const onViewChange = vi.fn()
    const user = renderSettings({ view: { showDetails: false }, onViewChange })

    const option = section('Appearance').getByRole('switch', { name: 'Show task details' })
    expect(option.getAttribute('aria-checked')).toBe('false')

    await user.click(option)

    expect(onViewChange).toHaveBeenLastCalledWith({ showDetails: true })
  })

  it('links to the author\'s Telegram under Contact, in a new tab (UI-87)', () => {
    renderSettings()

    const link = section('Contact').getByRole('link', { name: 'Write to the author on Telegram, @olexandr13' })
    expect(link.getAttribute('href')).toBe('https://t.me/olexandr13')
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener noreferrer')
  })

  it('folds a section away from its heading, and keeps it folded (STORE-57)', async () => {
    const onFoldChange = vi.fn()
    const user = renderSettings({ onFoldChange })

    await user.click(screen.getByRole('button', { name: 'Account' }))

    expect(onFoldChange).toHaveBeenLastCalledWith('account', false)
    expect(screen.getByRole('button', { name: 'Account' }).getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('button', { name: 'Sign out' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Account' }))
    expect(screen.getByRole('button', { name: 'Sign out' })).not.toBeNull()
  })

  it('opens folded where this device left it folded', () => {
    renderSettings({ from: { features: false } })

    expect(screen.queryByRole('switch', { name: 'Daily quote' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Features' }).getAttribute('aria-expanded')).toBe('false')
  })
})

describe('the features (FEAT-1)', () => {
  it('has a switch for every feature, each on for an account that never turned one off', () => {
    renderSettings()

    for (const name of ['Habits', 'Rewards', 'Cases', 'Lists', 'Tags', 'Balance', 'Activity log', 'Modes', 'Progress bars', 'Daily quote', 'Reminders']) {
      expect(features().getByRole('switch', { name }).getAttribute('aria-checked')).toBe('true')
    }
  })

  it('turns a feature off from its switch', async () => {
    const onFeatureChange = vi.fn()
    const user = renderSettings({ onFeatureChange })

    await user.click(features().getByRole('switch', { name: 'Daily quote' }))

    expect(onFeatureChange).toHaveBeenCalledWith('quote', false)
  })

  it('groups the switches under headings by what the parts are for (FEAT-11)', () => {
    renderSettings()

    const group = (name: string) => within(features().getByRole('group', { name }))
    // Each switch is named by its label, the line under it being its description.
    const names = (name: string) =>
      group(name)
        .getAllByRole('switch')
        .map((option) => document.getElementById(option.getAttribute('aria-labelledby') ?? '')?.textContent)

    expect(features().getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Tasks',
      'Motivation',
      'Organize',
      'Reflect',
      'Notices',
    ])
    expect(names('Tasks')).toEqual(['Habits', 'Lists', 'Goals', 'Progress bars', 'Daily quote'])
    expect(names('Motivation')).toEqual(['Levels', 'Rewards', 'Cases', 'Modes'])
    expect(names('Organize')).toEqual(['Tags', 'Balance', 'Areas of life', 'Notes'])
    expect(names('Reflect')).toEqual(['Activity log', 'Journal', 'Assistant'])
    expect(names('Notices')).toEqual(['Notifications', 'Reminders'])
  })

  it('offers a part only while what it is part of is on (FEAT-4)', () => {
    renderSettings({ features: { off: ['rewards', 'tags'], loading: false } })

    expect(features().getByRole('switch', { name: 'Rewards' }).getAttribute('aria-checked')).toBe('false')
    expect(features().queryByRole('switch', { name: 'Cases' })).toBeNull()
    expect(features().queryByRole('switch', { name: 'Balance' })).toBeNull()
  })

  it('offers no switch until the account has said how they stand (FEAT-8)', () => {
    renderSettings({ features: { off: [], loading: true } })

    expect(features().queryAllByRole('switch')).toEqual([])
    expect(features().getByText('Loading…')).not.toBeNull()
  })

  it('folds a feature’s own settings under its switch until its arrow is pressed (FEAT-10)', async () => {
    const onFoldChange = vi.fn()
    const user = renderSettings({ onFoldChange })

    const arrow = features().getByRole('button', { name: 'Cases settings' })
    expect(arrow.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('switch', { name: 'Count unrewarded tasks' })).toBeNull()

    await user.click(arrow)

    expect(onFoldChange).toHaveBeenLastCalledWith('cases', true)
    expect(features().getByRole('group', { name: 'Cases settings' })).not.toBeNull()
    expect(features().getByRole('switch', { name: 'Count unrewarded tasks' })).not.toBeNull()
  })

  it('has arrows only for the features with settings of their own (FEAT-10)', () => {
    renderSettings()

    const arrows = features()
      .getAllByRole('button', { name: / settings$/ })
      .map((button) => button.getAttribute('aria-label'))
    expect(arrows).toEqual(['Habits settings', 'Cases settings', 'Assistant settings'])
  })

  it('leaves out the settings of a feature switched off (FEAT-3)', () => {
    renderSettings({
      features: { off: ['habits', 'cases'], loading: false },
      casesPractice: { practising: false, onChange: vi.fn() },
      from: { habits: true, cases: true },
    })

    expect(features().queryByRole('button', { name: 'Habits settings' })).toBeNull()
    expect(features().queryByRole('button', { name: 'Cases settings' })).toBeNull()
    expect(screen.queryByRole('switch', { name: 'Show habit details by default' })).toBeNull()
    expect(screen.queryByRole('switch', { name: 'Limit rests' })).toBeNull()
    expect(screen.queryByRole('switch', { name: 'Practice mode' })).toBeNull()
    expect(screen.queryByRole('switch', { name: 'Count unrewarded tasks' })).toBeNull()
  })
})

describe('under Habits (HAB-23)', () => {
  const SWITCH = 'Show habit details by default'

  it('holds how the cards start, reporting whether it is on', () => {
    renderSettings({ habitView: { showDetails: true }, from: { habits: true } })

    const habits = within(features().getByRole('group', { name: 'Habits settings' }))
    expect(habits.getByRole('switch', { name: SWITCH }).getAttribute('aria-checked')).toBe('true')
  })

  it('hands a change straight on', async () => {
    const onHabitViewChange = vi.fn()
    const user = renderSettings({ onHabitViewChange, from: { habits: true } })

    await user.click(screen.getByRole('switch', { name: SWITCH }))

    expect(onHabitViewChange).toHaveBeenCalledWith({ showDetails: true })
  })

  it('names the switch alone, with no line under it and no picture beside it', () => {
    renderSettings({ from: { habits: true } })

    const control = screen.getByRole('switch', { name: SWITCH })
    expect(control.getAttribute('aria-describedby')).toBeNull()
    expect(control.querySelector('svg')).toBeNull()
  })
})

describe('under Habits: limiting rests (HAB-36)', () => {
  const SWITCH = 'Limit rests'

  it('holds the switch as the account has it, saying in a sentence what it does', () => {
    renderSettings({ habitRests: { on: true, loading: false }, from: { habits: true } })

    const habits = within(features().getByRole('group', { name: 'Habits settings' }))
    const control = habits.getByRole('switch', { name: SWITCH })
    expect(control.getAttribute('aria-checked')).toBe('true')
    expect(control.getAttribute('aria-describedby')).not.toBeNull()
    expect(control.textContent).toContain('earns 1 more for every 7 days done in a row')
  })

  it('hands a change straight on', async () => {
    const onHabitRestsChange = vi.fn()
    const user = renderSettings({ onHabitRestsChange, from: { habits: true } })

    await user.click(screen.getByRole('switch', { name: SWITCH }))

    expect(onHabitRestsChange).toHaveBeenCalledWith(true)
  })

  it('offers no switch until the account has said how it stands', () => {
    renderSettings({ habitRests: { on: false, loading: true }, from: { habits: true } })

    const habits = within(features().getByRole('group', { name: 'Habits settings' }))
    expect(habits.queryByRole('switch', { name: SWITCH })).toBeNull()
    expect(habits.getByText('Loading…')).not.toBeNull()
  })
})

describe('under Cases (CHST-21, CHST-32)', () => {
  const cases = () => within(features().getByRole('group', { name: 'Cases settings' }))

  it('offers no practice switch where the build does not offer practice', () => {
    renderSettings({ from: { cases: true } })

    expect(cases().getByRole('switch', { name: 'Count unrewarded tasks' })).not.toBeNull()
    expect(screen.queryByRole('switch', { name: 'Practice mode' })).toBeNull()
  })

  it('holds the practice switch where the build offers it, off to begin with', async () => {
    const onChange = vi.fn()
    const user = renderSettings({ casesPractice: { practising: false, onChange }, from: { cases: true } })

    const practice = cases().getByRole('switch', { name: 'Practice mode' })
    expect(practice.getAttribute('aria-checked')).toBe('false')

    await user.click(practice)
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('holds the switch for counting tasks without points, as the account has it', async () => {
    const onCasesCountUnpaidChange = vi.fn()
    const user = renderSettings({ onCasesCountUnpaidChange, from: { cases: true } })

    const counting = cases().getByRole('switch', { name: 'Count unrewarded tasks' })
    expect(counting.getAttribute('aria-checked')).toBe('true')

    await user.click(counting)
    expect(onCasesCountUnpaidChange).toHaveBeenCalledWith(false)
  })

  it('offers no counting switch until the account’s Cases settings have arrived', () => {
    renderSettings({
      casesCounting: { countUnpaid: true, loading: true },
      casesPractice: { practising: false, onChange: vi.fn() },
      from: { cases: true },
    })

    expect(cases().queryByRole('switch', { name: 'Count unrewarded tasks' })).toBeNull()
    expect(cases().getByText('Loading…')).not.toBeNull()
    // Practice is this screen's alone, so it waits for nothing.
    expect(cases().getByRole('switch', { name: 'Practice mode' })).not.toBeNull()
  })
})

describe('the assistant’s keys (AI-2)', () => {
  it('takes a key for each service under the Assistant’s switch, never drawing it back', async () => {
    const onAssistantKeyChange = vi.fn()
    const user = renderSettings({ onAssistantKeyChange, from: { assistant: true } })

    const claude = screen.getByLabelText('Anthropic API key')
    expect(claude.getAttribute('type')).toBe('password')
    await user.type(claude, 'key-1234{Enter}')
    await user.type(screen.getByLabelText('Gemini API key'), 'key-5678{Enter}')

    expect(onAssistantKeyChange.mock.calls).toEqual([
      ['claude', 'key-1234'],
      ['gemini', 'key-5678'],
    ])
  })

  it('names a saved key by its last four characters, and removes it', async () => {
    const onAssistantKeyChange = vi.fn()
    const user = renderSettings({
      assistantKeys: { ...NO_ASSISTANT_KEYS, gemini: 'secret-abcd' },
      onAssistantKeyChange,
      from: { assistant: true },
    })

    expect(screen.getByText('Key saved on this device, ending in abcd')).not.toBeNull()
    expect(document.body.textContent).not.toContain('secret')
    // The Claude key is still to give.
    expect(screen.getByLabelText('Anthropic API key')).not.toBeNull()
    await user.click(screen.getByRole('button', { name: 'Remove key' }))

    expect(onAssistantKeyChange).toHaveBeenCalledWith('gemini', null)
  })
})
