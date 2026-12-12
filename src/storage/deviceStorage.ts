import type { AssistantDeviceRepository } from './assistantDeviceRepository'
import type { CheckInDeviceRepository } from './checkInDeviceRepository'
import type { CaseDeviceRepository } from './caseDeviceRepository'
import type { HabitViewOptionsRepository } from './habitViewOptionsRepository'
import { localStorageAssistantDeviceRepository } from './localStorageAssistantDeviceRepository'
import { localStorageCheckInDeviceRepository } from './localStorageCheckInDeviceRepository'
import { localStorageCaseDeviceRepository } from './localStorageCaseDeviceRepository'
import { localStorageJournalLayoutRepository } from './localStorageJournalLayoutRepository'
import { localStorageLanguageRepository } from './localStorageLanguageRepository'
import { localStorageHabitViewOptionsRepository } from './localStorageHabitViewOptionsRepository'
import { localStorageNudgeRepository } from './localStorageNudgeRepository'
import { localStoragePinnedTabsRepository } from './localStoragePinnedTabsRepository'
import { localStorageQuoteRepository } from './localStorageQuoteRepository'
import { localStorageSettingsLayoutRepository } from './localStorageSettingsLayoutRepository'
import { localStorageSideNavRepository } from './localStorageSideNavRepository'
import { localStorageTaskTimerRepository } from './localStorageTaskTimerRepository'
import { localStorageThemeRepository } from './localStorageThemeRepository'
import { localStorageViewOptionsRepository } from './localStorageViewOptionsRepository'
import type { JournalLayoutRepository } from './journalLayoutRepository'
import type { LanguageChoice } from '../core'
import type { LocalStorageSetting } from './localStorageSetting'
import type { NudgeDeviceRepository } from './nudgeDeviceRepository'
import type { PageSnapshotRepository } from './pageSnapshotRepository'
import type { PinnedTabsRepository } from './pinnedTabsRepository'
import type { QuoteRepository } from './quoteRepository'
import { sessionStoragePageSnapshotRepository } from './sessionStoragePageSnapshotRepository'
import type { SettingsLayoutRepository } from './settingsLayoutRepository'
import type { SideNavRepository } from './sideNavRepository'
import type { TaskTimerRepository } from './taskTimerRepository'
import type { ThemeRepository } from './themeRepository'
import type { ViewOptionsRepository } from './viewOptionsRepository'

/**
 * What is kept on this device rather than in the account: how things are shown
 * here — Settings' folds, the journal's layout and the pinned tabs among them — what is running here, what the nudge has already said here, what the
 * cases keeps here, what the check-in keeps here, today's quote, the
 * assistant's key and conversation, and the page as this tab last left it
 * (STORE-30, STORE-31, STORE-36, STORE-40, STORE-46, STORE-49, STORE-54,
 * STORE-57, STORE-59, STORE-68, STORE-69, STORE-70). Never synced.
 */
export interface DeviceStorage {
  readonly viewOptions: ViewOptionsRepository
  readonly habitViewOptions: HabitViewOptionsRepository
  readonly sideNav: SideNavRepository
  /** Which pages are pinned as tabs on a wide screen (STORE-59). */
  readonly pinnedTabs: PinnedTabsRepository
  /** Which parts of Settings are folded (STORE-57). */
  readonly settingsLayout: SettingsLayoutRepository
  /** The order of the journal's sections, and which are folded (STORE-70). */
  readonly journalLayout: JournalLayoutRepository
  readonly taskTimer: TaskTimerRepository
  /** What the nudge keeps here: when it last spoke, and the notice it left standing (NUDGE-6). */
  readonly nudge: NudgeDeviceRepository
  /** What Cases keeps here: the noise, the last opening, the notice already given (CHST-24). */
  readonly cases: CaseDeviceRepository
  /** What the check-in keeps here: the notice dismissed (STORE-54). */
  readonly checkIn: CheckInDeviceRepository
  readonly quote: QuoteRepository
  /** The assistant's key, given on this device alone, and the conversation (STORE-69). */
  readonly assistant: AssistantDeviceRepository
  readonly theme: ThemeRepository
  /** This device's copy of the account's language, so the page is drawn in it at once (STORE-73). */
  readonly language: LocalStorageSetting<LanguageChoice>
  /** The page as this tab last left it, shown again while a reload gathers it (STORE-68). */
  readonly pageSnapshot: PageSnapshotRepository
}

export const deviceStorage: DeviceStorage = {
  viewOptions: localStorageViewOptionsRepository,
  habitViewOptions: localStorageHabitViewOptionsRepository,
  sideNav: localStorageSideNavRepository,
  pinnedTabs: localStoragePinnedTabsRepository,
  settingsLayout: localStorageSettingsLayoutRepository,
  journalLayout: localStorageJournalLayoutRepository,
  taskTimer: localStorageTaskTimerRepository,
  nudge: localStorageNudgeRepository,
  cases: localStorageCaseDeviceRepository,
  checkIn: localStorageCheckInDeviceRepository,
  quote: localStorageQuoteRepository,
  assistant: localStorageAssistantDeviceRepository,
  theme: localStorageThemeRepository,
  language: localStorageLanguageRepository,
  pageSnapshot: sessionStoragePageSnapshotRepository,
}
