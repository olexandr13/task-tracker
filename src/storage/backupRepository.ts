import {
  BONUS_PERIODS,
  type ActivityEntry,
  type ActivityEntryId,
  type Area,
  type AreaId,
  isExpired,
  isJournalEntryKept,
  type Category,
  type CategoryId,
  type CaseSettings,
  type FeaturesOff,
  type Goal,
  type GoalId,
  type HabitRests,
  type JournalEntry,
  type JournalEntryId,
  type Language,
  sameTag,
  type List,
  type ListId,
  type LocalDay,
  type Note,
  type NoteId,
  type PeriodBonuses,
  type PointValue,
  type Prize,
  type PrizeId,
  type Redemption,
  type RedemptionId,
  type RewardEntry,
  type Tag,
  type TagId,
  type Task,
  type TodayRules,
  type TaskId,
  type WarmUp,
  type XpProgress,
} from '../core'
import type { CheckInPreference } from './checkInRepository'
import type { NudgePreference } from './nudgeRepository'

/**
 * Everything an account keeps, in today's shapes: the tasks — the trash too —
 * the lists they are filed under, the goals they serve, the kept tags, the wishlist, and the points
 * ledger. What is kept on the device alone (the View options, the sidebar, the
 * cached quote) is not the account's, and is not in here.
 */
export interface AccountData {
  readonly tasks: readonly Task[]
  readonly lists: readonly List[]
  /** The goals tasks serve (./goalRepository). */
  readonly goals: readonly Goal[]
  /** The kept tags (./tagRepository), including those no task carries any more. */
  readonly tags: readonly Tag[]
  /** The prizes points are saved up for (./prizeRepository). */
  readonly prizes: readonly Prize[]
  /** The Balance page's categories (./categoryRepository). */
  readonly categories: readonly Category[]
  /** The areas of life (./areaRepository). */
  readonly areas: readonly Area[]
  /** The activity log's records (./activityRepository). */
  readonly activities: readonly ActivityEntry[]
  /** The journal's lines, the week it keeps (./journalRepository). */
  readonly journal: readonly JournalEntry[]
  /** The notes (./noteRepository). */
  readonly notes: readonly Note[]
  /** What completions earned (./rewardRepository). */
  readonly entries: readonly RewardEntry[]
  readonly redemptions: readonly Redemption[]
  /**
   * What clearing each period earns (RWD-24, RWD-29), null where nothing does.
   * Settings rather than records: they are counted as none of them, and an
   * import takes one only where the account has none of its own.
   */
  readonly bonuses: PeriodBonuses
  /** What one point is worth (RWD-31), or null while nothing says. A setting, as the bonuses are. */
  readonly pointValue: PointValue | null
  /**
   * What Cases asks of a day and what its key plays for (CHST-7), or null
   * where nothing says and it stands at what an account starts with. A setting
   * again, taken by an import only where the account has none of its own.
   */
  readonly cases: CaseSettings | null
  /**
   * The reward a new task starts with (RWD-45), or null where it starts with
   * none. A setting again, taken by an import only where the account has none
   * of its own.
   */
  readonly newTaskReward: number | null
  /**
   * The warm-up under way, or null for none (WARM-1). A setting again: it is
   * counted as none of the records, and an import takes it only where the
   * account has none of its own.
   */
  readonly warmUp: WarmUp | null
  /**
   * How the owner asked to be nudged (NUDGE-9), or null where nothing says. A
   * setting again: it is counted as none of the records, and an import takes it
   * only where the account has none of its own.
   */
  readonly nudge: NudgePreference | null
  /**
   * Whether the check-in is on and the hours it keeps to (CHECKIN-2), or null
   * where nothing says. A setting again, taken by an import only where the
   * account has none of its own.
   */
  readonly checkIn: CheckInPreference | null
  /**
   * The features switched off on Settings (FEAT-1), or null where nothing says
   * and every one is on. A setting again, taken by an import only where the
   * account has none of its own.
   */
  readonly features: FeaturesOff | null
  /**
   * The language picked on Settings (LANG-3), or null where nothing says and
   * the device's is followed. A setting again, taken by an import only where
   * the account has none of its own.
   */
  readonly language: Language | null
  /**
   * The rules dividing Today into blocks (LIST-30), or null where nothing says
   * and the app's own apply. A setting again, taken by an import only where the
   * account has none of its own.
   */
  readonly todayRules: TodayRules | null
  /**
   * The limit on habits' rests (HAB-36), or null where nothing says and it is
   * off. A setting again, taken by an import only where the account has none
   * of its own.
   */
  readonly habitRests: HabitRests
  /**
   * Where XP stands (LVL-1), or null where it has not begun. A setting again,
   * taken by an import only where the account has not begun its own.
   */
  readonly xpProgress: XpProgress | null
}

/** How many of each kind of record there are. A completion is one entry of the ledger. */
export interface RecordCounts {
  readonly tasks: number
  readonly lists: number
  readonly goals: number
  readonly tags: number
  readonly prizes: number
  readonly categories: number
  readonly areas: number
  readonly activities: number
  readonly journal: number
  readonly notes: number
  readonly completions: number
  readonly redemptions: number
}

/** What an import came to. */
export interface ImportSummary {
  readonly added: RecordCounts
  /** Records the account had already, left as they are. */
  readonly alreadyHere: number
}

/** An import asks the service what the account holds, so it cannot go ahead offline. */
export class NeedsConnectionError extends Error {
  constructor() {
    super('Importing needs a connection: the account has to be asked what it already holds.')
    this.name = 'NeedsConnectionError'
  }
}

/**
 * Where an account's data is read whole and added to whole — the other side of
 * a backup file (./backupFile). Every call site talks to this interface rather
 * than to the service behind it, as with the tasks (./taskRepository).
 */
export interface BackupRepository {
  /** Everything the account holds that the app can read. Offline, what this device has of it. */
  exportAll(): Promise<AccountData>
  /**
   * Adds the records the account does not have yet (`newRecords`) and leaves
   * every one it has as it is. Asks the service rather than the copy in the
   * browser, which on a device new to the account is empty and would let an
   * old file overwrite newer work — so it throws `NeedsConnectionError` offline.
   */
  importAll(data: AccountData, now: Date): Promise<ImportSummary>
}

/** What the account already holds, by id: enough to tell a record in a file from one already here. */
export interface KnownRecords {
  readonly taskIds: ReadonlySet<TaskId>
  readonly listIds: ReadonlySet<ListId>
  readonly goalIds: ReadonlySet<GoalId>
  readonly tagIds: ReadonlySet<TagId>
  /** The names of the tags kept already, readable ones: a tag is found by its name (../core/tag). */
  readonly tagNames: readonly string[]
  readonly prizeIds: ReadonlySet<PrizeId>
  readonly categoryIds: ReadonlySet<CategoryId>
  readonly areaIds: ReadonlySet<AreaId>
  /** Every activity record the account holds, on days it can read. */
  readonly activityIds: ReadonlySet<ActivityEntryId>
  /** The days of the activity log it cannot read, which are left as they are, so nothing is added to them. */
  readonly unreadableActivityDays: ReadonlySet<LocalDay>
  /** Every journal line the account holds, on days it can read. */
  readonly journalIds: ReadonlySet<JournalEntryId>
  /** The days of the journal it cannot read, left as they are like the activity log's. */
  readonly unreadableJournalDays: ReadonlySet<LocalDay>
  readonly noteIds: ReadonlySet<NoteId>
  readonly redemptionIds: ReadonlySet<RedemptionId>
  /** What the account earns for clearing each period already, null where it has no bonus. */
  readonly bonuses: PeriodBonuses
  /** What the account says a point is worth already, or null when it says nothing. */
  readonly pointValue: PointValue | null
  /** What the account asks of Cases already, or null when it says nothing. */
  readonly cases: CaseSettings | null
  /** The reward the account's new tasks start with already, or null when they start with none. */
  readonly newTaskReward: number | null
  /** The warm-up the account has already, or null when it has none. */
  readonly warmUp: WarmUp | null
  /** How the account already asked to be nudged, or null when it says nothing. */
  readonly nudge: NudgePreference | null
  /** How the account already asked to be checked in on, or null when it says nothing. */
  readonly checkIn: CheckInPreference | null
  /** The features the account has switched off already, or null when it says nothing. */
  readonly features: FeaturesOff | null
  /** The language the account has picked already, or null when it says nothing. */
  readonly language: Language | null
  /** The rules for Today's blocks the account has set already, or null when it says nothing. */
  readonly todayRules: TodayRules | null
  /** The limit on rests the account has already, or null when it says nothing. */
  readonly habitRests: HabitRests
  /** Where the account's XP stands already, or null when it has not begun. */
  readonly xpProgress: XpProgress | null
  /**
   * The tasks each saved day holds an entry for, or null for a day the app
   * cannot read — which is left as it is, so nothing is added to it.
   */
  readonly days: ReadonlyMap<LocalDay, ReadonlySet<TaskId> | null>
}

export function countRecords(data: AccountData): RecordCounts {
  return {
    tasks: data.tasks.length,
    lists: data.lists.length,
    goals: data.goals.length,
    tags: data.tags.length,
    prizes: data.prizes.length,
    categories: data.categories.length,
    areas: data.areas.length,
    activities: data.activities.length,
    journal: data.journal.length,
    notes: data.notes.length,
    completions: data.entries.length,
    redemptions: data.redemptions.length,
  }
}

/**
 * The records in `incoming` the account does not have yet, and how many it
 * has already. A record is the account's already when one with its id is there,
 * readable or not, so an import never overwrites anything; a completion is
 * there when its day holds an entry for its task, and an activity record when
 * the account holds its id or cannot read its day. The same record twice in
 * `incoming` is taken once.
 *
 * A task whose time in the trash ran out since the file was made is left out:
 * it would only be purged again the moment it arrived (`purgeExpired`), and so
 * is a journal line about a day the journal no longer keeps (JRN-8). A tag
 * is the account's already when a tag of its name is kept, whatever the case,
 * so an import never makes a second record of one tag. The bonuses and what a
 * point is worth are the things in here that are no records: the file's are
 * taken only where the account has none, and count towards neither what was
 * added nor what was already here. So are Cases' settings, the reward new tasks
 * start with, the warm-up and
 * the nudge, the check-in, the feature switches, the language, the rules
 * for Today's blocks, the limit on rests and where XP stands: a
 * file's is taken only by an account with none of its own, which keeps a restored
 * backup from starting a month that has already been served, or from turning a
 * nudge back on that was turned off since.
 */
export function newRecords(
  incoming: AccountData,
  known: KnownRecords,
  now: Date,
): { fresh: AccountData; alreadyHere: number } {
  let alreadyHere = 0

  function unseen<T>(records: readonly T[], idOf: (record: T) => string, taken: ReadonlySet<string>): T[] {
    const seen = new Set<string>()
    return records.filter((record) => {
      const id = idOf(record)
      if (taken.has(id)) {
        alreadyHere += 1
        return false
      }
      if (seen.has(id)) return false
      seen.add(id)
      return true
    })
  }

  const entryKey = (entry: RewardEntry) => `${entry.day}/${entry.taskId}`
  const takenEntries = new Set<string>()
  for (const entry of incoming.entries) {
    const day = known.days.get(entry.day)
    if (day === null || day?.has(entry.taskId) === true) takenEntries.add(entryKey(entry))
  }

  const takenActivities = new Set(known.activityIds)
  for (const entry of incoming.activities) {
    if (known.unreadableActivityDays.has(entry.day)) takenActivities.add(entry.id)
  }

  const takenJournal = new Set(known.journalIds)
  for (const entry of incoming.journal) {
    if (known.unreadableJournalDays.has(entry.day)) takenJournal.add(entry.id)
  }

  const tagNames = [...known.tagNames]
  const tags = unseen(incoming.tags, (tag) => tag.id, known.tagIds).filter((tag) => {
    if (known.tagNames.some((name) => sameTag(name, tag.name))) {
      alreadyHere += 1
      return false
    }
    if (tagNames.some((name) => sameTag(name, tag.name))) return false
    tagNames.push(tag.name)
    return true
  })

  const bonuses = Object.fromEntries(
    BONUS_PERIODS.map((period) => [period, known.bonuses[period] === null ? incoming.bonuses[period] : null]),
  ) as PeriodBonuses

  return {
    fresh: {
      tasks: unseen(incoming.tasks, (task) => task.id, known.taskIds).filter((task) => !isExpired(task, now)),
      lists: unseen(incoming.lists, (list) => list.id, known.listIds),
      goals: unseen(incoming.goals, (goal) => goal.id, known.goalIds),
      tags,
      prizes: unseen(incoming.prizes, (prize) => prize.id, known.prizeIds),
      categories: unseen(incoming.categories, (category) => category.id, known.categoryIds),
      areas: unseen(incoming.areas, (area) => area.id, known.areaIds),
      activities: unseen(incoming.activities, (entry) => entry.id, takenActivities),
      journal: unseen(incoming.journal, (entry) => entry.id, takenJournal).filter((entry) => isJournalEntryKept(entry, now)),
      notes: unseen(incoming.notes, (note) => note.id, known.noteIds),
      entries: unseen(incoming.entries, entryKey, takenEntries),
      redemptions: unseen(incoming.redemptions, (redemption) => redemption.id, known.redemptionIds),
      bonuses,
      pointValue: known.pointValue === null ? incoming.pointValue : null,
      cases: known.cases === null ? incoming.cases : null,
      newTaskReward: known.newTaskReward === null ? incoming.newTaskReward : null,
      warmUp: known.warmUp === null ? incoming.warmUp : null,
      nudge: known.nudge === null ? incoming.nudge : null,
      checkIn: known.checkIn === null ? incoming.checkIn : null,
      features: known.features === null ? incoming.features : null,
      language: known.language === null ? incoming.language : null,
      todayRules: known.todayRules === null ? incoming.todayRules : null,
      habitRests: known.habitRests === null ? incoming.habitRests : null,
      xpProgress: known.xpProgress === null ? incoming.xpProgress : null,
    },
    alreadyHere,
  }
}
