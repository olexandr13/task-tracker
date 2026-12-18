import type { ComponentProps } from 'react'
import type { Feature, FeaturesOff, LanguageChoice } from '../../core'
import type { Account } from '../../storage/authService'
import type { HabitViewOptions } from '../../storage/habitViewOptionsRepository'
import { isSettingsFoldOpen, type SettingsFold, type SettingsLayout } from '../../storage/settingsLayoutRepository'
import type { Theme } from '../../storage/themeRepository'
import type { ViewOptions } from '../../storage/viewOptionsRepository'
import { FEATURES_HINT } from '../featureLabels'
import { LIMIT_RESTS_DESCRIPTION, LIMIT_RESTS_LABEL } from '../habitLabels'
import type { BackupStatus } from '../useBackup'
import { AccountSummary } from './AccountSummary'
import type { AssistantKeys, AssistantProvider } from '../../storage/assistantModels'
import { AssistantSettings } from './AssistantSettings'
import { BackupActions } from './BackupActions'
import { CasesSettings, type CasesPractice } from './CasesSettings'
import { DetailsIcon } from './DetailsIcon'
import { FeatureSwitches, type FeatureSettings } from './FeatureSwitches'
import { LanguagePicker } from './LanguagePicker'
import { Loading } from './Loading'
import { OptionSwitch } from './OptionSwitch'
import { PageLinks } from './PageLinks'
import { SettingsCard } from './SettingsCard'
import { TelegramLink } from './TelegramLink'
import { ThemePicker } from './ThemePicker'
import { TodaySettings } from './TodaySettings'
import { t } from '../language'
import { UNDER_SETTINGS, VIEW_LABELS, type SettingsPageView, type SettingsView } from '../view'

interface SettingsPageProps {
  /** Which page of Settings: the list of them, or one of the pages. */
  page: SettingsView
  onOpen: (page: SettingsPageView) => void
  account: Account
  onSignOut: () => void
  backup: BackupStatus
  onExport: () => void
  onImport: (file: File) => void
  theme: Theme
  onThemeChange: (theme: Theme) => void
  /** The language the account picked (LANG-3), and whether it has said yet. */
  language: { readonly choice: LanguageChoice; readonly loading: boolean }
  onLanguageChange: (choice: LanguageChoice) => void
  /** How the task views are shown on this device (UI-42), as the View settings button sets them. */
  view: ViewOptions
  onViewChange: (options: ViewOptions) => void
  habitView: HabitViewOptions
  onHabitViewChange: (options: HabitViewOptions) => void
  /** Whether habits' rests are limited (HAB-36), and whether the account has said yet. */
  habitRests: { readonly on: boolean; readonly loading: boolean }
  onHabitRestsChange: (on: boolean) => void
  /** Whether Cases counts tasks without points (CHST-32), and whether the account has said yet. */
  casesCounting: { readonly countUnpaid: boolean; readonly loading: boolean }
  onCasesCountUnpaidChange: (countUnpaid: boolean) => void
  /** Cases practice (CHST-21), only where the build offers it (`DEV_FLAGS`). */
  casesPractice?: CasesPractice
  /** The assistant's key on this device (AI-2), or null. */
  assistantKeys: AssistantKeys
  onAssistantKeyChange: (provider: AssistantProvider, apiKey: string | null) => void
  /** The features switched off (FEAT-1), and whether the account has said yet (FEAT-8). */
  features: { readonly off: FeaturesOff; readonly loading: boolean }
  onFeatureChange: (feature: Feature, on: boolean) => void
  /** What Today asks for first (LIST-30), and what there is to choose its rules from. */
  today: ComponentProps<typeof TodaySettings>
  /** Which features' own settings are folded on this device (STORE-57). */
  layout: SettingsLayout
  onFoldChange: (part: SettingsFold, open: boolean) => void
}

/**
 * Settings (UI-35): a list of its pages with, under it, which build of the app
 * this is, and a page for each thing there is to set. **Account** is who is
 * signed in and the way out, and the account's data as a file to keep and a file
 * to bring back; **Today's blocks**, which of the day's tasks have to be done (LIST-30);
 * **Features**, which parts of the app are in use (FEAT-1); **Appearance**, the
 * theme, the language (LANG-3) and whether every task spells out its details
 * (UI-42) — a phone's one way to that, having no View settings button; and
 * **Contact**, how to write to the author (UI-87).
 *
 * Anything else there is to set goes on the page it belongs to, and a setting of
 * one feature goes under that feature's switch (FEAT-10): how the habit cards
 * start out and whether rests are limited under Habits (HAB-23, HAB-36), counting
 * tasks without points under Cases (CHST-32), practice beside it where the build
 * offers it (CHST-21), and the assistant's keys, this device's alone, under the
 * Assistant (AI-2). A feature's settings go with it while it is switched off
 * (FEAT-3), as its pages do.
 *
 * What belongs to one mode is set on that mode's own page rather than here
 * (MODE-12): the nudge's span and hours are read beside what the nudge does.
 */
export function SettingsPage({
  page,
  onOpen,
  account,
  onSignOut,
  backup,
  onExport,
  onImport,
  theme,
  onThemeChange,
  language,
  onLanguageChange,
  view,
  onViewChange,
  habitView,
  onHabitViewChange,
  habitRests,
  onHabitRestsChange,
  casesCounting,
  onCasesCountUnpaidChange,
  casesPractice,
  assistantKeys,
  onAssistantKeyChange,
  features,
  onFeatureChange,
  today,
  layout,
  onFoldChange,
}: SettingsPageProps) {
  function fold(part: SettingsFold) {
    return {
      open: isSettingsFoldOpen(layout, part),
      onOpenChange: (open: boolean) => { onFoldChange(part, open) },
    }
  }

  const featureSettings: Partial<Record<Feature, FeatureSettings>> = {
    habits: {
      ...fold('habits'),
      children: (
        <>
          <OptionSwitch
            label={t({ en: 'Show habit details by default', uk: 'Показувати деталі звичок за замовчуванням' })}
            checked={habitView.showDetails}
            onChange={(showDetails) => { onHabitViewChange({ ...habitView, showDetails }) }}
          />
          {/* The account's: until it has said, no switch whose press would save a guess over it. */}
          {habitRests.loading ? (
            <Loading size="line" />
          ) : (
            <OptionSwitch
              label={LIMIT_RESTS_LABEL}
              description={LIMIT_RESTS_DESCRIPTION}
              checked={habitRests.on}
              onChange={onHabitRestsChange}
            />
          )}
        </>
      ),
    },
    cases: {
      ...fold('cases'),
      children: (
        <CasesSettings
          counting={casesCounting}
          onCountUnpaidChange={onCasesCountUnpaidChange}
          practice={casesPractice}
        />
      ),
    },
    assistant: {
      ...fold('assistant'),
      children: <AssistantSettings keys={assistantKeys} onChange={onAssistantKeyChange} />,
    },
  }

  return <div className="flex flex-col gap-4">{content()}</div>

  function content() {
    switch (page) {
      case 'settings':
        return (
          <>
            <PageLinks pages={UNDER_SETTINGS} onOpen={onOpen} />
            <p className="px-1 text-xs text-neutral-500 dark:text-neutral-400">
              {t({ en: 'Version', uk: 'Версія' })} {__APP_VERSION__}
            </p>
          </>
        )
      case 'settings/account':
        return (
          <SettingsCard>
            <AccountSummary account={account} onSignOut={onSignOut} />
            <div className="mt-3.5 border-t border-neutral-200 pt-3.5 dark:border-neutral-800">
              <BackupActions status={backup} onExport={onExport} onImport={onImport} />
            </div>
          </SettingsCard>
        )
      case 'settings/today':
        return <TodaySettings {...today} />
      case 'settings/features':
        return (
          <SettingsCard title={VIEW_LABELS[page]} info={FEATURES_HINT.map((line) => <p key={line}>{line}</p>)}>
            <FeatureSwitches
              off={features.off}
              loading={features.loading}
              onChange={onFeatureChange}
              settings={featureSettings}
            />
          </SettingsCard>
        )
      case 'settings/appearance':
        return (
          <SettingsCard>
            <ThemePicker theme={theme} onChange={onThemeChange} />
            <div className="mt-5">
              {/* The account's: until it has said, no control whose press would save a guess over it. */}
              {language.loading ? (
                <Loading size="line" />
              ) : (
                <LanguagePicker choice={language.choice} onChange={onLanguageChange} />
              )}
            </div>
            <div className="mt-5">
              <OptionSwitch
                icon={<DetailsIcon />}
                label={t({ en: 'Show task details', uk: 'Показувати деталі завдань' })}
                description={t({
                  en: 'Tags, date, checklist, time and reward written out under every task, on this device',
                  uk: 'Теги, дата, чекліст, час і нагорода під кожним завданням, на цьому пристрої',
                })}
                checked={view.showDetails}
                onChange={(showDetails) => { onViewChange({ ...view, showDetails }) }}
              />
            </div>
          </SettingsCard>
        )
      case 'settings/contact':
        return (
          <SettingsCard>
            <TelegramLink />
          </SettingsCard>
        )
    }
  }
}
