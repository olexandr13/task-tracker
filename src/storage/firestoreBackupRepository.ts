import {
  doc,
  FirestoreError,
  getDocs,
  getDocsFromServer,
  type CollectionReference,
  type Firestore,
  type QuerySnapshot,
  type WriteBatch,
} from 'firebase/firestore'
import { BONUS_PERIODS, NO_BONUSES, type LocalDay, type PeriodBonuses, type TaskId } from '../core'
import { readActivityDay, toStoredActivityDays } from './activitySchema'
import { countRecords, NeedsConnectionError, newRecords, type BackupRepository, type KnownRecords } from './backupRepository'
import { readArea, toStoredArea } from './areaSchema'
import { readCategory, toStoredCategory } from './categorySchema'
import { CHECK_IN, readCheckIn, toStoredCheckIn } from './checkInSchema'
import { FEATURES_RECORD, readFeatures, toStoredFeatures } from './featureSchema'
import { LANGUAGE_RECORD, readLanguage, toStoredLanguage } from './languageSchema'
import { readTodayRules, TODAY_RULES_RECORD, toStoredTodayRules } from './todayRulesSchema'
import { readGoal, toStoredGoal } from './goalSchema'
import { HABIT_RESTS, readHabitRests, toStoredHabitRests } from './habitSettingsSchema'
import { readJournalDay, toStoredJournalDays } from './journalSchema'
import { accountCollection } from './firestoreAccount'
import { commitInBatches } from './firestoreBatches'
import { readList, toStoredList } from './listSchema'
import { readNote, toStoredNote } from './noteSchema'
import { NUDGE, readNudge, toStoredNudge } from './nudgeSchema'
import { readPrize, toStoredPrize } from './prizeSchema'
import {
  CASES_SETTING,
  NEW_TASK_REWARD,
  POINT_VALUE,
  readCaseSettings,
  readNewTaskReward,
  readPointValue,
  readRedemption,
  readRewardDay,
  readRewardGoal,
  toStoredCaseSettings,
  toStoredNewTaskReward,
  toStoredPointValue,
  toStoredRedemption,
  toStoredRewardDays,
  toStoredRewardGoal,
} from './rewardSchema'
import { readTag, toStoredTag } from './tagSchema'
import { readStoredTask, toStoredTask } from './taskSchema'
import { readWarmUp, toStoredWarmUp, WARM_UP } from './warmUpSchema'
import { readXpProgress, toStoredXpProgress, XP_PROGRESS } from './xpSchema'

/** Every document of each collection, from the server, or `NeedsConnectionError` without one. */
async function fromServer(collections: readonly CollectionReference[]): Promise<QuerySnapshot[]> {
  try {
    return await Promise.all(collections.map((collection) => getDocsFromServer(collection)))
  } catch (error) {
    if (error instanceof FirestoreError && error.code === 'unavailable') throw new NeedsConnectionError()
    throw error
  }
}

const ids = (snapshot: QuerySnapshot) => new Set(snapshot.docs.map((saved) => saved.id))

/**
 * An account's data in Firestore, read and added to whole, across the
 * collections the other repositories keep one kind each of (`firestoreAccount.ts`).
 * Records the app cannot read are left out of an export and never written over
 * by an import, as everywhere else (STORE-7).
 */
export function createFirestoreBackupRepository(firestore: Firestore, accountId: string): BackupRepository {
  const tasks = accountCollection(firestore, accountId, 'tasks')
  const lists = accountCollection(firestore, accountId, 'lists')
  const goals = accountCollection(firestore, accountId, 'goals')
  const tags = accountCollection(firestore, accountId, 'tags')
  const prizes = accountCollection(firestore, accountId, 'prizes')
  const days = accountCollection(firestore, accountId, 'rewardDays')
  const redemptions = accountCollection(firestore, accountId, 'redemptions')
  const rewardGoals = accountCollection(firestore, accountId, 'rewardGoals')
  const settings = accountCollection(firestore, accountId, 'rewardSettings')
  const warmUps = accountCollection(firestore, accountId, 'warmUp')
  const nudges = accountCollection(firestore, accountId, 'nudge')
  const categories = accountCollection(firestore, accountId, 'categories')
  const areas = accountCollection(firestore, accountId, 'areas')
  const activityDays = accountCollection(firestore, accountId, 'activityDays')
  const checkIns = accountCollection(firestore, accountId, 'checkIn')
  const featureSwitches = accountCollection(firestore, accountId, 'features')
  const journalDays = accountCollection(firestore, accountId, 'journalDays')
  const notes = accountCollection(firestore, accountId, 'notes')
  const habitSettings = accountCollection(firestore, accountId, 'habitSettings')
  const levelSettings = accountCollection(firestore, accountId, 'levelSettings')
  const preferences = accountCollection(firestore, accountId, 'preferences')

  /** What the account earns for clearing each period, of everything its goals hold. */
  function bonusesIn(snapshot: QuerySnapshot): PeriodBonuses {
    const bonuses = { ...NO_BONUSES } as Record<string, number | null>
    for (const goal of snapshot.docs.flatMap((saved) => readRewardGoal(saved.data()) ?? [])) {
      bonuses[goal.period] = goal.points
    }
    return bonuses as PeriodBonuses
  }

  /** What the account says a point is worth, of everything its settings hold. */
  const pointValueIn = (snapshot: QuerySnapshot) =>
    snapshot.docs.flatMap((saved) => (saved.id === POINT_VALUE ? (readPointValue(saved.data()) ?? []) : []))[0] ?? null

  /** What the account asks of Cases, of everything its settings hold. */
  const casesIn = (snapshot: QuerySnapshot) =>
    snapshot.docs.flatMap((saved) => (saved.id === CASES_SETTING ? (readCaseSettings(saved.data()) ?? []) : []))[0] ?? null

  /** The reward the account's new tasks start with, of everything its settings hold. */
  const newTaskRewardIn = (snapshot: QuerySnapshot) =>
    snapshot.docs.flatMap((saved) => (saved.id === NEW_TASK_REWARD ? (readNewTaskReward(saved.data()) ?? []) : []))[0] ?? null

  /** The warm-up the account has, of the one document it is ever kept as. */
  const warmUpIn = (snapshot: QuerySnapshot) =>
    snapshot.docs.flatMap((saved) => (saved.id === WARM_UP ? (readWarmUp(saved.data()) ?? []) : []))[0] ?? null

  /** How the account asked to be nudged, of the one document it is ever kept as. */
  const nudgeIn = (snapshot: QuerySnapshot) =>
    snapshot.docs.flatMap((saved) => (saved.id === NUDGE ? (readNudge(saved.data()) ?? []) : []))[0] ?? null

  /** How the account asked to be checked in on, of the one document it is ever kept as. */
  const checkInIn = (snapshot: QuerySnapshot) =>
    snapshot.docs.flatMap((saved) => (saved.id === CHECK_IN ? (readCheckIn(saved.data()) ?? []) : []))[0] ?? null

  /** The features the account has switched off, of the one document they are ever kept as. */
  function featuresIn(snapshot: QuerySnapshot) {
    const saved = snapshot.docs.find((candidate) => candidate.id === FEATURES_RECORD)
    return saved === undefined ? null : readFeatures(saved.data())
  }

  /** The rules for Today's blocks, of everything the account's preferences hold. */
  const todayRulesIn = (snapshot: QuerySnapshot) =>
    snapshot.docs.flatMap((saved) => (saved.id === TODAY_RULES_RECORD ? (readTodayRules(saved.data()) ?? []) : []))[0] ?? null

  /** The language the account has picked, of everything its preferences hold. */
  const languageIn = (snapshot: QuerySnapshot) =>
    snapshot.docs.flatMap((saved) => (saved.id === LANGUAGE_RECORD ? (readLanguage(saved.data()) ?? []) : []))[0] ?? null

  /** The limit on rests the account has, of everything its habits' settings hold. */
  const habitRestsIn = (snapshot: QuerySnapshot) =>
    snapshot.docs.flatMap((saved) => (saved.id === HABIT_RESTS ? (readHabitRests(saved.data()) ?? []) : []))[0] ?? null

  /** Where the account's XP stands, of everything the level's settings hold. */
  const xpProgressIn = (snapshot: QuerySnapshot) =>
    snapshot.docs.flatMap((saved) => (saved.id === XP_PROGRESS ? (readXpProgress(saved.data()) ?? []) : []))[0] ?? null

  return {
    // The server when there is a connection, the browser's copy when there is not.
    async exportAll() {
      const [
        savedTasks,
        savedLists,
        savedGoals,
        savedTags,
        savedPrizes,
        savedDays,
        savedRedemptions,
        savedRewardGoals,
        savedSettings,
        savedWarmUp,
        savedNudge,
        savedCategories,
        savedActivityDays,
        savedCheckIn,
        savedFeatures,
        savedJournalDays,
        savedNotes,
        savedHabitSettings,
        savedLevelSettings,
        savedAreas,
        savedPreferences,
      ] = await Promise.all(
        [
          tasks,
          lists,
          goals,
          tags,
          prizes,
          days,
          redemptions,
          rewardGoals,
          settings,
          warmUps,
          nudges,
          categories,
          activityDays,
          checkIns,
          featureSwitches,
          journalDays,
          notes,
          habitSettings,
          levelSettings,
          areas,
          preferences,
        ].map((collection) => getDocs(collection)),
      )
      const readAll = <T>(snapshot: QuerySnapshot, read: (data: unknown) => T | null): T[] =>
        snapshot.docs.flatMap((saved) => read(saved.data()) ?? [])

      return {
        tasks: readAll(savedTasks, readStoredTask),
        lists: readAll(savedLists, readList),
        goals: readAll(savedGoals, readGoal),
        tags: readAll(savedTags, readTag),
        prizes: readAll(savedPrizes, readPrize),
        categories: readAll(savedCategories, readCategory),
        areas: readAll(savedAreas, readArea),
        activities: readAll(savedActivityDays, readActivityDay).flat(),
        journal: readAll(savedJournalDays, readJournalDay).flat(),
        notes: readAll(savedNotes, readNote),
        entries: readAll(savedDays, readRewardDay).flat(),
        redemptions: readAll(savedRedemptions, readRedemption),
        bonuses: bonusesIn(savedRewardGoals),
        pointValue: pointValueIn(savedSettings),
        cases: casesIn(savedSettings),
        newTaskReward: newTaskRewardIn(savedSettings),
        warmUp: warmUpIn(savedWarmUp),
        nudge: nudgeIn(savedNudge),
        checkIn: checkInIn(savedCheckIn),
        features: featuresIn(savedFeatures),
        language: languageIn(savedPreferences),
        todayRules: todayRulesIn(savedPreferences),
        habitRests: habitRestsIn(savedHabitSettings),
        xpProgress: xpProgressIn(savedLevelSettings),
      }
    },

    async importAll(incoming, now) {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new NeedsConnectionError()
      const [
        savedTasks,
        savedLists,
        savedGoals,
        savedTags,
        savedPrizes,
        savedDays,
        savedRedemptions,
        savedRewardGoals,
        savedSettings,
        savedWarmUp,
        savedNudge,
        savedCategories,
        savedActivityDays,
        savedCheckIn,
        savedFeatures,
        savedJournalDays,
        savedNotes,
        savedHabitSettings,
        savedLevelSettings,
        savedAreas,
        savedPreferences,
      ] = await fromServer([
        tasks,
        lists,
        goals,
        tags,
        prizes,
        days,
        redemptions,
        rewardGoals,
        settings,
        warmUps,
        nudges,
        categories,
        activityDays,
        checkIns,
        featureSwitches,
        journalDays,
        notes,
        habitSettings,
        levelSettings,
        areas,
        preferences,
      ])
      const activityDaysRead = savedActivityDays.docs.map((saved) => ({ day: saved.id, entries: readActivityDay(saved.data()) }))
      const journalDaysRead = savedJournalDays.docs.map((saved) => ({ day: saved.id, entries: readJournalDay(saved.data()) }))
      const known: KnownRecords = {
        taskIds: ids(savedTasks),
        listIds: ids(savedLists),
        goalIds: ids(savedGoals),
        tagIds: ids(savedTags),
        tagNames: savedTags.docs.flatMap((saved) => readTag(saved.data())?.name ?? []),
        prizeIds: ids(savedPrizes),
        categoryIds: ids(savedCategories),
        areaIds: ids(savedAreas),
        activityIds: new Set(activityDaysRead.flatMap(({ entries }) => (entries ?? []).map((entry) => entry.id))),
        unreadableActivityDays: new Set(activityDaysRead.filter(({ entries }) => entries === null).map(({ day }) => day)),
        journalIds: new Set(journalDaysRead.flatMap(({ entries }) => (entries ?? []).map((entry) => entry.id))),
        unreadableJournalDays: new Set(journalDaysRead.filter(({ entries }) => entries === null).map(({ day }) => day)),
        noteIds: ids(savedNotes),
        redemptionIds: ids(savedRedemptions),
        bonuses: bonusesIn(savedRewardGoals),
        pointValue: pointValueIn(savedSettings),
        cases: casesIn(savedSettings),
        newTaskReward: newTaskRewardIn(savedSettings),
        warmUp: warmUpIn(savedWarmUp),
        nudge: nudgeIn(savedNudge),
        checkIn: checkInIn(savedCheckIn),
        features: featuresIn(savedFeatures),
        language: languageIn(savedPreferences),
        todayRules: todayRulesIn(savedPreferences),
        habitRests: habitRestsIn(savedHabitSettings),
        xpProgress: xpProgressIn(savedLevelSettings),
        days: new Map(
          savedDays.docs.map((saved): [LocalDay, ReadonlySet<TaskId> | null] => {
            const entries = readRewardDay(saved.data())
            return [saved.id, entries === null ? null : new Set(entries.map((entry) => entry.taskId))]
          }),
        ),
      }

      const { fresh, alreadyHere } = newRecords(incoming, known, now)
      const value = fresh.pointValue
      const cases = fresh.cases
      const newTaskReward = fresh.newTaskReward
      const warmUp = fresh.warmUp
      const nudge = fresh.nudge === null ? null : toStoredNudge(fresh.nudge)
      const checkIn = fresh.checkIn === null ? null : toStoredCheckIn(fresh.checkIn)
      const features = fresh.features === null ? null : toStoredFeatures(fresh.features)
      const language = toStoredLanguage(fresh.language)
      const todayRules = fresh.todayRules === null ? null : toStoredTodayRules(fresh.todayRules)
      const habitRests = toStoredHabitRests(fresh.habitRests)
      const xpProgress = fresh.xpProgress === null ? null : toStoredXpProgress(fresh.xpProgress)

      // A day is merged, never replaced, as when points are earned, time is
      // logged or a journal line written: only the entries it did not hold are added to it.
      await commitInBatches(firestore, [
        ...fresh.tasks.map((task) => (batch: WriteBatch) => batch.set(doc(tasks, task.id), toStoredTask(task))),
        ...fresh.lists.map((list) => (batch: WriteBatch) => batch.set(doc(lists, list.id), toStoredList(list))),
        ...fresh.goals.map((goal) => (batch: WriteBatch) => batch.set(doc(goals, goal.id), toStoredGoal(goal))),
        ...fresh.tags.map((tag) => (batch: WriteBatch) => batch.set(doc(tags, tag.id), toStoredTag(tag))),
        ...fresh.prizes.map((prize) => (batch: WriteBatch) => batch.set(doc(prizes, prize.id), toStoredPrize(prize))),
        ...fresh.categories.map((category) => (batch: WriteBatch) =>
          batch.set(doc(categories, category.id), toStoredCategory(category)),
        ),
        ...fresh.areas.map((area) => (batch: WriteBatch) => batch.set(doc(areas, area.id), toStoredArea(area))),
        ...toStoredRewardDays(fresh.entries).map((day) => (batch: WriteBatch) =>
          batch.set(doc(days, day.day), day, { merge: true }),
        ),
        ...toStoredActivityDays(fresh.activities).map((day) => (batch: WriteBatch) =>
          batch.set(doc(activityDays, day.day), day, { merge: true }),
        ),
        ...toStoredJournalDays(fresh.journal).map((day) => (batch: WriteBatch) =>
          batch.set(doc(journalDays, day.day), day, { merge: true }),
        ),
        ...fresh.notes.map((note) => (batch: WriteBatch) => batch.set(doc(notes, note.id), toStoredNote(note))),
        ...fresh.redemptions.map((redemption) => (batch: WriteBatch) =>
          batch.set(doc(redemptions, redemption.id), toStoredRedemption(redemption)),
        ),
        // The file's bonuses, point value, cases settings, new tasks' reward, warm-up, nudge, check-in,
        // switches, language, rules for Today, limit on rests and where XP stands are only ever set where the account has none of its own (`newRecords`).
        ...BONUS_PERIODS.flatMap((period) => {
          const points = fresh.bonuses[period]
          return points === null
            ? []
            : [(batch: WriteBatch) => batch.set(doc(rewardGoals, period), toStoredRewardGoal(period, points))]
        }),
        ...(value === null
          ? []
          : [(batch: WriteBatch) => batch.set(doc(settings, POINT_VALUE), toStoredPointValue(value))]),
        ...(cases === null
          ? []
          : [(batch: WriteBatch) => batch.set(doc(settings, CASES_SETTING), toStoredCaseSettings(cases))]),
        ...(newTaskReward === null
          ? []
          : [(batch: WriteBatch) => batch.set(doc(settings, NEW_TASK_REWARD), toStoredNewTaskReward(newTaskReward))]),
        ...(warmUp === null
          ? []
          : [(batch: WriteBatch) => batch.set(doc(warmUps, WARM_UP), toStoredWarmUp(warmUp))]),
        ...(nudge === null ? [] : [(batch: WriteBatch) => batch.set(doc(nudges, NUDGE), nudge)]),
        ...(checkIn === null ? [] : [(batch: WriteBatch) => batch.set(doc(checkIns, CHECK_IN), checkIn)]),
        ...(features === null ? [] : [(batch: WriteBatch) => batch.set(doc(featureSwitches, FEATURES_RECORD), features)]),
        ...(language === null ? [] : [(batch: WriteBatch) => batch.set(doc(preferences, LANGUAGE_RECORD), language)]),
        ...(todayRules === null ? [] : [(batch: WriteBatch) => batch.set(doc(preferences, TODAY_RULES_RECORD), todayRules)]),
        ...(habitRests === null ? [] : [(batch: WriteBatch) => batch.set(doc(habitSettings, HABIT_RESTS), habitRests)]),
        ...(xpProgress === null ? [] : [(batch: WriteBatch) => batch.set(doc(levelSettings, XP_PROGRESS), xpProgress)]),
      ])

      return { added: countRecords(fresh), alreadyHere }
    },
  }
}
