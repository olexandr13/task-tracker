import { BONUS_PERIODS } from '../core'
import type { ActivityRepository } from './activityRepository'
import type { AreaRepository } from './areaRepository'
import type { CategoryRepository } from './categoryRepository'
import type { CheckInRepository } from './checkInRepository'
import type { FeatureRepository } from './featureRepository'
import type { GoalRepository } from './goalRepository'
import type { HabitSettingsRepository } from './habitSettingsRepository'
import type { JournalRepository } from './journalRepository'
import type { ListRepository } from './listRepository'
import { loadGuestActivities } from './localActivityRepository'
import { clearGuestAccount } from './localBackupRepository'
import { loadGuestAreas } from './localAreaRepository'
import { loadGuestCategories } from './localCategoryRepository'
import { loadGuestCheckIn } from './localCheckInRepository'
import { loadGuestFeatures } from './localFeatureRepository'
import { loadGuestGoals } from './localGoalRepository'
import { loadGuestHabitRests } from './localHabitSettingsRepository'
import { loadGuestJournal } from './localJournalRepository'
import { loadGuestLanguage } from './localLanguageRepository'
import { loadGuestTodayRules } from './localTodayRulesRepository'
import type { LanguageRepository } from './languageRepository'
import { loadGuestLists } from './localListRepository'
import { loadGuestNotes } from './localNoteRepository'
import { loadGuestNudge } from './localNudgeRepository'
import { loadGuestPrizes } from './localPrizeRepository'
import { loadGuestLedger } from './localRewardRepository'
import { loadGuestTags } from './localTagRepository'
import { loadGuestTasks } from './localTaskRepository'
import { loadGuestWarmUp } from './localWarmUpRepository'
import { loadGuestXpProgress } from './localXpRepository'
import type { NoteRepository } from './noteRepository'
import type { NudgeRepository } from './nudgeRepository'
import type { PrizeRepository } from './prizeRepository'
import type { RewardRepository } from './rewardRepository'
import type { TagRepository } from './tagRepository'
import type { TaskRepository } from './taskRepository'
import type { TodayRulesRepository } from './todayRulesRepository'
import type { WarmUpRepository } from './warmUpRepository'
import type { XpRepository } from './xpRepository'

/**
 * Moves the guest's records into a signed-in account, then forgets them here.
 * Only once the account has them: a move that fails, offline say, leaves them
 * for the next attempt — same rule as the older local-task move (STORE-19).
 */
export async function importGuestAccount(
  tasks: TaskRepository,
  lists: ListRepository,
  goals: GoalRepository,
  tags: TagRepository,
  prizes: PrizeRepository,
  rewards: RewardRepository,
  warmUp: WarmUpRepository,
  nudge: NudgeRepository,
  categories: CategoryRepository,
  areas: AreaRepository,
  activities: ActivityRepository,
  checkIn: CheckInRepository,
  features: FeatureRepository,
  language: LanguageRepository,
  todayRules: TodayRulesRepository,
  habitSettings: HabitSettingsRepository,
  journal: JournalRepository,
  notes: NoteRepository,
  xp: XpRepository,
): Promise<void> {
  const guestTasks = loadGuestTasks()
  const guestLists = loadGuestLists()
  const guestGoals = loadGuestGoals()
  const guestTags = loadGuestTags()
  const guestPrizes = loadGuestPrizes()
  const ledger = loadGuestLedger()
  const guestWarmUp = loadGuestWarmUp()
  const guestNudge = loadGuestNudge()
  const guestCategories = loadGuestCategories()
  const guestAreas = loadGuestAreas()
  const guestActivities = loadGuestActivities()
  const guestCheckIn = loadGuestCheckIn()
  const guestFeatures = loadGuestFeatures()
  const guestLanguage = loadGuestLanguage()
  const guestTodayRules = loadGuestTodayRules()
  const guestRests = loadGuestHabitRests()
  const guestJournal = loadGuestJournal()
  const guestNotes = loadGuestNotes()
  const guestXp = loadGuestXpProgress()

  const empty =
    guestTasks.length === 0 &&
    guestLists.length === 0 &&
    guestGoals.length === 0 &&
    guestTags.length === 0 &&
    guestPrizes.length === 0 &&
    ledger.entries.length === 0 &&
    ledger.redemptions.length === 0 &&
    BONUS_PERIODS.every((period) => ledger.bonuses[period] === null) &&
    ledger.pointValue === null &&
    ledger.newTaskReward === null &&
    guestWarmUp === null &&
    guestNudge === null &&
    guestCategories.length === 0 &&
    guestAreas.length === 0 &&
    guestActivities.length === 0 &&
    guestCheckIn === null &&
    guestFeatures === null &&
    guestLanguage === null &&
    guestTodayRules === null &&
    guestRests === null &&
    guestJournal.length === 0 &&
    guestNotes.length === 0 &&
    guestXp === null

  if (empty) {
    clearGuestAccount()
    return
  }

  // Asking the account what it already has needs the server. Offline that wait
  // is a hang; leave the guest's data for the next open with a connection.
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return

  if (guestTasks.length > 0) await tasks.importTasks(guestTasks)
  if (guestLists.length > 0) await lists.save({ saved: guestLists, removed: [] })
  if (guestGoals.length > 0) await goals.save({ saved: guestGoals, removed: [] })
  if (guestTags.length > 0) await tags.save({ saved: guestTags, removed: [] })
  if (guestPrizes.length > 0) await prizes.save({ saved: guestPrizes, removed: [] })
  if (guestCategories.length > 0) await categories.save({ saved: guestCategories, removed: [] })
  if (guestAreas.length > 0) await areas.save({ saved: guestAreas, removed: [] })
  if (guestActivities.length > 0) await activities.save({ saved: guestActivities, removed: [] })
  if (guestJournal.length > 0) await journal.save({ saved: guestJournal, removed: [] })
  if (guestNotes.length > 0) await notes.save({ saved: guestNotes, removed: [] })

  if (ledger.entries.length > 0) {
    await rewards.save({ earned: [...ledger.entries], revoked: [] })
  }
  for (const redemption of ledger.redemptions) {
    await rewards.redeem(redemption)
  }

  // What was set as guest comes too, where the account has none of its own.
  for (const period of BONUS_PERIODS) {
    const points = ledger.bonuses[period]
    if (points !== null) await rewards.importBonus(period, points)
  }
  if (ledger.pointValue !== null) await rewards.importPointValue(ledger.pointValue)
  if (ledger.newTaskReward !== null) await rewards.importNewTaskReward(ledger.newTaskReward)
  // A warm-up begun as guest keeps the day it began on, so signing in does not
  // start the month again (WARM-10).
  if (guestWarmUp !== null) await warmUp.importWarmUp(guestWarmUp)
  if (guestNudge !== null) await nudge.importNudge(guestNudge)
  if (guestCheckIn !== null) await checkIn.importCheckIn(guestCheckIn)
  if (guestFeatures !== null) await features.importFeatures(guestFeatures)
  if (guestLanguage !== null) await language.importLanguage(guestLanguage)
  if (guestTodayRules !== null) await todayRules.importRules(guestTodayRules)
  if (guestRests !== null) await habitSettings.importRests(guestRests)
  // XP begun as guest keeps the day it began on, where the account has not begun its own.
  if (guestXp !== null) await xp.importProgress(guestXp)

  clearGuestAccount()
}
