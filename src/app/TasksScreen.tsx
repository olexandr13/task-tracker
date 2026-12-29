import { useEffect, useMemo, useState } from 'react'
import {
  allTags,
  CASE_SOURCES,
  canSkipOccurrence,
  choicesWithTasks,
  chosenCategoryTags,
  countInboxOpen,
  distinctTags,
  featuresOn,
  findCategory,
  findGoal,
  goalProgress,
  isModeAvailable,
  pricePoints,
  prizesOfKind,
  removeRulesTag,
  renameRulesTag,
  rulesInPlay,
  groupByCompletion,
  habitTasks,
  isComplete,
  isInChosenCategories,
  liveTasks,
  pinFocusedFirst,
  sameTag,
  secondsSpent,
  skipCost,
  sortForDisplay,
  standingChoices,
  summarizeGoals,
  summarizeLists,
  summarizeTags,
  tagColors,
  todayBlockOf,
  trashedTasks,
  type ActivityEntry,
  type JournalEntry,
  type Note,
  type AreaId,
  type CategoryChoice,
  type CategoryId,
  type GoalId,
  type HourSlot,
  type ListId,
  type LocalDay,
  type LocalTime,
  type Prize,
  type RedemptionId,
  type Repeat,
  type RewardKey,
  type Task,
  type TaskId,
  type TodayBlock,
  type TodayPlan,
} from '../core'
import { createAccountStorage } from '../storage/accountStorage'
import type { Account } from '../storage/authService'
import { deviceStorage } from '../storage/deviceStorage'
import { claudeAssistantSource } from '../storage/claudeAssistantSource'
import { geminiAssistantSource } from '../storage/geminiAssistantSource'
import { foldJournalSection, moveJournalSection } from '../storage/journalLayoutRepository'
import { quotableQuoteSource } from '../storage/quotableQuoteSource'
import type { Theme } from '../storage/themeRepository'
import { ActivityPage } from './components/ActivityPage'
import { AddTaskForm } from './components/AddTaskForm'
import { AddTaskSheet } from './components/AddTaskSheet'
import { AssistantPage } from './components/AssistantPage'
import { BalancePage } from './components/BalancePage'
import { BottomNav } from './components/BottomNav'
import { CategoryFilter } from './components/CategoryFilter'
import { CheckInSettings } from './components/CheckInSettings'
import { CheckInToast } from './components/CheckInToast'
import { FolderIcon } from './components/FolderIcon'
import { HabitList } from './components/HabitList'
import { JournalPage } from './components/JournalPage'
import { LevelPage } from './components/LevelPage'
import { LevelToast } from './components/LevelToast'
import { NotesPage } from './components/NotesPage'
import { WarmUpNoticeToast } from './components/WarmUpNoticeToast'
import { CasesPage } from './components/CasesPage'
import { WarmUpPanel } from './components/WarmUpPanel'
import { WarmUpPause } from './components/WarmUpPause'
import { ProcrastinationPanel } from './components/ProcrastinationMode'
import { GoalHeader } from './components/GoalHeader'
import { AreasPage } from './components/AreasPage'
import { GoalsPage } from './components/GoalsPage'
import { ListsPage } from './components/ListsPage'
import { Loading } from './components/Loading'
import { ModePage } from './components/ModePage'
import { ModesPage } from './components/ModesPage'
import { MorePage } from './components/MorePage'
import { NotificationsPage } from './components/NotificationsPage'
import { OrganizePage } from './components/OrganizePage'
import { ReflectPage } from './components/ReflectPage'
import { PinnedTabs } from './components/PinnedTabs'
import { ProgressPanel } from './components/ProgressPanel'
import { QuoteCard } from './components/QuoteCard'
import { RewardRulesPage } from './components/RewardRulesPage'
import { useCases } from './useCases'
import { RewardsHistoryPage } from './components/RewardsHistoryPage'
import { RewardsPage } from './components/RewardsPage'
import { PrizeListPage } from './components/PrizeListPage'
import { SectionNav } from './components/SectionNav'
import { SettingsPage } from './components/SettingsPage'
import { SideNav } from './components/SideNav'
import { StorageProblemNotice } from './components/StorageProblemNotice'
import { SyncBadge } from './components/SyncBadge'
import { RunningTimerChip } from './components/RunningTimerChip'
import { GoalNoticeToast } from './components/GoalNoticeToast'
import { NudgeSettings } from './components/NudgeSettings'
import { NudgeToast } from './components/NudgeToast'
import { ReminderToast } from './components/ReminderToast'
import { TagList } from './components/TagList'
import { TaskDragAndDrop } from './components/TaskDragAndDrop'
import { TaskList, type ListHistory, type TodayBlocks } from './components/TaskList'
import { TrashIcon } from './components/TrashIcon'
import { TrashList } from './components/TrashList'
import { UndoToast } from './components/UndoToast'
import { UpLink } from './components/UpLink'
import { ViewOptionsMenu } from './components/ViewOptionsMenu'
import { footLink } from './footControls'
import { DEV_FLAGS } from './devFlags'
import { describeEarningTitle } from './rewardLabels'
import { POINTS_NOT_LOADED, TASKS_NOT_LOADED } from './storageProblem'
import { usePageSnapshotScreen } from './pageSnapshot'
import { changePinned, moveTab, pinnedViews, pinTab, unpinTab } from './pinnedTabs'
import type { SkipOutcome, TaskActions } from './taskActions'
import { useLetterShortcut } from './useLetterShortcut'
import { ABOVE_PHONE_BAR, usePhoneLayout } from './usePhoneLayout'
import { useActivities } from './useActivities'
import { useAssistant, type AssistantSources, type AssistantTasks } from './useAssistant'
import { useBackup } from './useBackup'
import { useCheckIn } from './useCheckIn'
import { useAreas } from './useAreas'
import { useCategories } from './useCategories'
import { FeaturesContext, modesShown, nearestViewOn } from './features'
import { GoalsContext } from './goals'
import { HabitRestsContext } from './habitRests'
import { TagColorsContext } from './tagColors'
import { useFeatures } from './useFeatures'
import { useLanguage } from './useLanguage'
import { useHabitRests } from './useHabitRests'
import { useJournal } from './useJournal'
import { useLevelChange } from './useLevelChange'
import { useNotes } from './useNotes'
import { useDeviceSetting } from './useDeviceSetting'
import { useGoalHistory } from './useGoalHistory'
import { useGoals } from './useGoals'
import { useLists } from './useLists'
import { usePrizes } from './usePrizes'
import { useProcrastination } from './useProcrastination'
import { useWarmUp } from './useWarmUp'
import { useQuote } from './useQuote'
import { useRewards } from './useRewards'
import { useStorageProblem } from './useStorageProblem'
import { useSyncNotice } from './useSyncNotice'
import { useTags } from './useTags'
import { useTasks } from './useTasks'
import { useTodayRules } from './useTodayRules'
import { useNudge } from './useNudge'
import { useReminders } from './useReminders'
import { useTaskTimer } from './useTaskTimer'
import { useUndoToast } from './useUndoToast'
import { useLevel, useXp } from './useXp'
import { askToNotify } from './browserNotification'
import { standingNotices, type StandingNotice } from './standingNotices'
import { useNotifyPermission } from './useNotifyPermission'
import { modeStates } from './modes'
import { useView } from './useView'
import { useUnheldHistory } from './useUnheldHistory'
import {
  allDoneMessage,
  emptyMessage,
  doneSpans,
  repeatsStay,
  foldedSpans,
  goalView,
  historyScope,
  isGoalView,
  isModesView,
  isPeriodView,
  keepsRailRoom,
  isRewardsView,
  isSettingsView,
  isTaskView,
  newTaskDueDay,
  newTaskGoalId,
  newTaskListId,
  newTaskTags,
  oneListView,
  sectionOf,
  showsTask,
  tagView,
  upLinkOf,
  VIEW_LABELS,
  viewGoalId,
  viewLabel,
  viewShowingTask,
  type Reveal,
  type RevealPart,
  type View,
} from './view'
import { FILTER_EMPTY, GO_TO_CATEGORY } from './balanceLabels'
import { t } from './language'

interface TasksScreenProps {
  account: Account
  onSignOut: () => void
  /** The theme on this device, kept above the account's screen since it outlives it (UI-63). */
  theme: Theme
  onThemeChange: (theme: Theme) => void
}

/** Where the assistant's answers come from, a source for each service (AI-17): one object, so it never changes. */
const ASSISTANT_SOURCES: AssistantSources = { claude: claudeAssistantSource, gemini: geminiAssistantSource }

/** How wide the rail is beside the work, and the room kept for it where there is none (UI-90). */
const RAIL_WIDTH = 'md:w-64 md:shrink-0'

/**
 * Three areas once there is room for them: navigation down the left, the work —
 * adding tasks and the list — in the middle, and a rail holding how the periods
 * are going, with today's quote below. On a phone there is no room, so they stack:
 * the work, then the bars, then the quote at the very bottom, with the
 * navigation moved to a bar along the bottom of the screen.
 *
 * The rail belongs to the views that show tasks, not to the app, so habits, the
 * rewards pages, More, the lists, the tags, the trash and settings do without it. The habits page is a record of progress already,
 * and how much of the week is cleared says nothing about what was thrown away —
 * nobody needs spurring on to empty a bin.
 *
 * Today, Week, Month, Tasks, the Inbox, each list and each tag are one screen
 * showing different tasks: the part due today, this week or this month, all of
 * them, the ones filed nowhere, the ones filed under one list, or the ones
 * carrying a tag. The bars count every live task whichever it is, being about
 * the periods rather than about what is on screen.
 *
 * There is no view heading over the work: the navigation already marks which view
 * you are on, so a title would say it twice and cost a strip of the screen to do
 * it. The app's mark sits at the top of the sidebar on a wide screen; a phone
 * has none. The account lives on Settings, which has a place in the sidebar and
 * a tab in the phone's bar alike.
 *
 * The tasks, the lists they are filed under and the points they earn are the
 * account's — or, as guest, this browser's alone (`createAccountStorage`). The
 * screen is remade for each account (App), so one set of repositories serves it
 * for as long as it is up.
 */
export function TasksScreen({ account, onSignOut, theme, onThemeChange }: TasksScreenProps) {
  const [storage] = useState(() => createAccountStorage(account))

  // Tasks and other records kept as guest — or from before they belonged to an
  // account — join a signed-in account the first time it is open here online.
  useEffect(() => {
    void storage.moveBrowserDataIn()
  }, [storage])
  // A reload's picture of the page stays over it until nothing here is still loading (UI-86).
  usePageSnapshotScreen()
  // A load or a save the service refused, said on screen until dismissed (STORE-13).
  const storageProblem = useStorageProblem()
  // The points come first: what clearing Today is worth is part of what a change
  // to the tasks earns (RWD-24), so the tasks are held knowing it.
  const rewards = useRewards(storage.rewards, storageProblem.report)
  // XP, ahead of everything that gives it: a change to the tasks, the time or
  // the journal says what it gave and took (LVL-1), Levels switched off or not.
  const xp = useXp(storage.xp, storageProblem.report)
  // The activity log, hour by hour (ACT-1), ahead of the tasks: time logged on
  // a task is written into it as well (ACT-21), switched off or not (FEAT-5).
  const activities = useActivities(storage.activities, storageProblem.report, xp.record)
  // Today's insights, good things, achievements, gratitude, what to improve and thoughts, and the days before (JRN-1).
  const journal = useJournal(storage.journal, storageProblem.report, xp.record)
  // Anything written down to keep (NOTE-1).
  const notes = useNotes(storage.notes, storageProblem.report)
  // The assistant, asked through Claude or Gemini on keys kept on this device alone (AI-1, AI-2, AI-17).
  const assistant = useAssistant(ASSISTANT_SOURCES, deviceStorage.assistant)
  // Which parts of the app are in use, switched on Settings (FEAT-1): the
  // account's, so a feature turned off at the laptop is off at the phone.
  const features = useFeatures(storage.features, storageProblem.report)
  // The language picked on Settings (LANG-3), the account's; the page is drawn again when it changes.
  const language = useLanguage(storage.language, storageProblem.report)
  // Which of today's tasks go in which block of Today (LIST-30), the account's.
  const todayRules = useTodayRules(storage.todayRules, storageProblem.report)
  const featuresOff = features.off
  const on = featuresOn(featuresOff)
  // The limit on habits' rests (HAB-36), the account's. It goes with Habits, as
  // the warm-up does (FEAT-9): switched off, nothing says what a rest is, so
  // nothing is held back for want of one. Ahead of the tasks: a skip a rest
  // pays for costs no points (HAB-36).
  const habitRests = useHabitRests(storage.habitSettings, storageProblem.report)
  const restLimit = on.habits ? habitRests.rests : null
  const {
    tasks,
    heldSince,
    reachBack,
    unheld,
    everywhere,
    isLoading,
    loadFailed: tasksNotLoaded,
    addTask,
    applyChange,
    move,
    complete,
    uncomplete,
    rename,
    changeDescription,
    changeDay,
    changeTime,
    skip,
    unskip,
    changeRepeat,
    changeReward,
    changePriority,
    changeInactive,
    changeTimeGoal,
    logTaskTime,
    logTaskSeconds,
    removeTaskTime,
    changeTaskTime,
    tag,
    untag,
    removeTagEverywhere,
    renameTagEverywhere,
    changeList,
    clearListEverywhere,
    changeGoal,
    clearGoalEverywhere,
    setHabitDay,
    addChecklistItem,
    setChecklistItemDone,
    setChecklistItemOptional,
    renameChecklistItem,
    removeChecklistItem,
    moveChecklistItem,
    remove,
    duplicate,
    restore,
    purge,
    emptyTrash,
  } = useTasks(
    storage.tasks,
    storage.rewards,
    storageProblem.report,
    rewards.bonuses,
    rewards.entries,
    activities.addSessions,
    activities.resizeSessions,
    xp.recordTasks,
    restLimit,
  )
  const lists = useLists(storage.lists, storageProblem.report)
  // What tasks are done for, each with how far it has got (GOAL-1).
  const goals = useGoals(storage.goals, storageProblem.report)
  const prizes = usePrizes(storage.prizes, storageProblem.report)
  const savedTags = useTags(storage.tags, isLoading ? null : tasks, storageProblem.report)
  // The Balance page's categories, each bound to tags (BAL-1).
  const categories = useCategories(storage.categories, storageProblem.report, xp.record)
  // The areas of life, each bound to tags, drawn as a wheel (AREA-1).
  const areas = useAreas(storage.areas, storageProblem.report)
  const backup = useBackup(storage.backup)
  // Where XP stands, once the tasks and the points are in (LVL-3), and the
  // toast when it moves while the app is open (LVL-11).
  const level = useLevel(
    xp,
    isLoading || tasksNotLoaded ? null : tasks,
    rewards.isLoading || rewards.loadFailed ? null : rewards.entries,
  )
  const levelChange = useLevelChange(on.levels && level !== null ? level.level.level : null)
  // The view the address names, and the one shown: a page switched off is not
  // there to show, so its address lands on the nearest page above it that is
  // (FEAT-2), and the address is put right to match below.
  const [addressed, setView] = useView()
  const view = nearestViewOn(addressed, featuresOff)
  useEffect(() => {
    if (view !== addressed) setView(view)
  }, [view, addressed, setView])
  // The hour the activity log opens on — the one a check-in asked about — and a
  // count that starts the page afresh each time it is gone to that way (CHECKIN-4).
  const [activityOpen, setActivityOpen] = useState<{ slot: HourSlot | null; times: number }>({ slot: null, times: 0 })
  // Left, the log is opened on today again the next time it is gone to some other way.
  if (view !== 'activity' && activityOpen.slot !== null) {
    setActivityOpen({ ...activityOpen, slot: null })
  }
  /** Goes to the activity log, on the hour asked about. */
  function openActivityLog(slot: HourSlot) {
    setActivityOpen((open) => ({ slot, times: open.times + 1 }))
    setView('activity')
  }
  // The detailed add sheet (UI-54): open from the Plus, from `N` on a task page
  // (UI-55), or from `H` for a habit (UI-56) — which opens Habits first if needed.
  // `R` opens Rewards (UI-57) and `C` Cases under it (UI-72). `P` starts or
  // ends Procrastination mode (UI-58).
  const [adding, setAdding] = useState(false)
  useLetterShortcut('n', isTaskView(view) && !adding, () => { setAdding(true) })
  // A letter for a page switched off on Settings does nothing (FEAT-2).
  useLetterShortcut('h', on.habits && !adding, () => {
    if (view !== 'habits') setView('habits')
    setAdding(true)
  })
  useLetterShortcut('r', on.rewards, () => {
    setAdding(false)
    if (view !== 'rewards') setView('rewards')
  })
  useLetterShortcut('c', on.cases, () => {
    setAdding(false)
    if (view !== 'rewards/cases') setView('rewards/cases')
  })
  // How the task views are shown: one set for all of them, kept on this device.
  const [viewOptions, setViewOptions] = useDeviceSetting(deviceStorage.viewOptions)
  // The Balance categories the tasks are filtered by (BAL-22): one filter for every
  // page of tasks, and none once the app is opened again, so tasks are never
  // missing for a choice made days ago. It goes with Balance (FEAT-3).
  const [chosenCategories, setChosenCategories] = useState<readonly CategoryChoice[]>([])
  const categoryFilter = on.balance ? standingChoices(categories.categories, chosenCategories) : []
  // How the habits view is shown, set on Settings (HAB-23) and kept on this
  // device too, apart from the task views'.
  const [habitViewOptions, setHabitViewOptions] = useDeviceSetting(deviceStorage.habitViewOptions)
  // Which of the sidebar's groups are folded away, kept on this device too.
  const [sideNav, setSideNav] = useDeviceSetting(deviceStorage.sideNav)
  // The pages pinned as tabs across the top of a wide screen (UI-75), kept on
  // this device as their addresses (STORE-59). Each change is made to the
  // latest tabs (STORE-39), those another window pinned among them (STORE-61).
  const [pinnedTabs, setPinnedTabs] = useDeviceSetting(deviceStorage.pinnedTabs)
  const pinned = pinnedViews(pinnedTabs.pinned)
  function changeTabs(change: (latest: View[]) => View[]) {
    setPinnedTabs((latest) => ({ pinned: changePinned(latest.pinned, change) }))
  }
  const [settingsLayout, setSettingsLayout] = useDeviceSetting(deviceStorage.settingsLayout)
  const [journalLayout, setJournalLayout] = useDeviceSetting(deviceStorage.journalLayout)
  // A phone has no add box and no task View settings (UI-54, UI-41): both are a
  // wide screen's, where a row of details has room under every task.
  const phone = usePhoneLayout()
  const undo = useUndoToast()
  const syncNotice = useSyncNotice(storage.sync)

  // One `now` for the whole render, so the order of the list, what each row
  // draws, which period each bar counts and how long the trash has left all
  // agree with one another.
  const now = new Date()
  const live = liveTasks(tasks)
  const trashed = trashedTasks(tasks, now)
  const todayTasks = live.filter((task) => showsTask('today', task, now, lists.lists))
  // How Today divides its tasks still to do into blocks (LIST-28), by the rules as
  // they apply: one about lists or tags says nothing while those are switched off.
  const todayPlan: TodayPlan = { rules: rulesInPlay(todayRules.rules, featuresOff), lists: lists.lists }
  // Procrastination mode: the account's, so a mode turned on here is on wherever
  // else you are signed in (STORE-45); off tomorrow, and settled against Today's
  // tasks once they have loaded (JUST-7, JUST-10).
  const procrastination = useProcrastination(
    storage.procrastination,
    isLoading ? null : todayTasks,
    now,
    rewards,
    storageProblem.report,
  )
  // The nudge: nothing finished for a while says so and points at Today's leader
  // (NUDGE-1). The same set Procrastination mode works on, and null while it
  // loads. Its setting is the account's (STORE-46); what it has already said
  // here is the device's (NUDGE-6).
  // A mode whose feature is switched off on Settings does nothing, whatever its
  // own switch says, and carries on when the feature is back (FEAT-9).
  const procrastinationOn = isModeAvailable(featuresOff, 'procrastination')
  const warmUpOn = isModeAvailable(featuresOff, 'warmUp')
  const nudgeOn = isModeAvailable(featuresOff, 'nudge')
  const checkInOn = isModeAvailable(featuresOff, 'checkIn')
  const nudge = useNudge(
    storage.nudge,
    deviceStorage.nudge,
    isLoading || !nudgeOn ? null : todayTasks,
    storageProblem.report,
    todayPlan,
  )
  // The check-in: the top of every hour asks what was done in the hour that
  // just ended, unless it is logged already (CHECKIN-1). Its setting is the
  // account's (STORE-52); what it keeps here is the device's (STORE-54).
  const checkIn = useCheckIn(
    storage.checkIn,
    deviceStorage.checkIn,
    activities.isLoading || !checkInOn ? null : activities.entries,
    storageProblem.report,
    { onOpen: openActivityLog },
  )
  // Cases that finishing Today, a block at a time, earns the keys to (CHST-2,
  // CHST-34). Every live task, since "everything in Today" is asked of the whole
  // set the way the bars ask it, divided by the account's own rules — so nothing
  // is ready before those are in, or a case could open by the app's own rules;
  // what it asks and plays for is the account's (CHST-7), and the noise, the
  // last opening are this device's (CHST-24). The Drop's moment is the
  // account's own (CHST-29).
  const casesReady = !rewards.isLoading && !isLoading && !todayRules.isLoading && !lists.isLoading
  const cases = useCases(live, todayPlan, rewards, deviceStorage.cases, account.id, now, casesReady, {
    watching: on.cases,
  })
  // What Rewards names (RWD-20): Payday and the Drop always, a block's case on a
  // day that has one, the Haul on its Monday.
  const caseOffers = CASE_SOURCES.filter((source) => {
    const slot = cases.slots.find((each) => each.source === source)
    if (source === 'week') return slot !== undefined && slot.state !== 'waiting'
    return slot !== undefined || source === 'today' || source === 'daily'
  }).map((source) => ({ source, span: cases.spans[source] }))
  // Cases practice, switched on Settings where the build offers it, and played
  // on Cases' page (CHST-21). Kept nowhere, so it is off whenever the app is opened.
  const [casesPractice, setCasesPractice] = useState(false)
  // A key nobody notices earns nothing, so wherever Cases is navigated from
  // says one is waiting (CHST-22) — while there is a case to open (FEAT-3).
  const keyWaiting = on.cases && cases.blocked === null
  // The hours tasks are due at, watched against the clock: one that comes round
  // on a task still to do says so (REM-1). Every live task, not just Today's —
  // an hour is due at its moment wherever the task is filed — and null while
  // they load.
  const reminders = useReminders(isLoading ? null : live, on.reminders)
  // Whether this browser posts notifications, for the Notifications page (NOTIF-2).
  const notifyPermission = useNotifyPermission()
  // Warm-up mode: the account's, so every device agrees which day it is on, and
  // measured against every habit there is — null while those are still loading
  // (WARM-1, WARM-4).
  const warmUp = useWarmUp(storage.warmUp, isLoading ? null : tasks, now, storageProblem.report)
  const taskTimer = useTaskTimer(
    deviceStorage.taskTimer,
    (taskId) => {
      const task = live.find((candidate) => candidate.id === taskId)
      if (task === undefined) return null
      return { title: task.title, goal: task.timeGoal, spentSeconds: secondsSpent(task, now) }
    },
    { task: logTaskSeconds, category: categories.logSeconds },
  )
  const runningTimer = taskTimer.state.status === 'running' ? taskTimer.state : null
  const runningTimerTaskId = runningTimer?.kind === 'task' ? runningTimer.taskId : null
  const runningTimerTask =
    runningTimerTaskId === null
      ? null
      : live.find((task) => task.id === runningTimerTaskId) ?? null
  // The Balance category it is running on instead, when it is (BAL-21).
  const runningTimerCategoryId = runningTimer?.kind === 'category' ? runningTimer.categoryId : null
  const runningTimerCategory =
    runningTimerCategoryId === null ? null : findCategory(categories.categories, runningTimerCategoryId)
  // The task the nudge is pointing at, as it stands now: gone from the list,
  // there is nothing left to open.
  const nudgeNotice = nudge.notice
  const nudgeTask =
    nudgeNotice === null ? null : live.find((task) => task.id === nudgeNotice.taskId) ?? null
  // The first standing reminder and the task it points at, as it stands now:
  // `standingReminders` has already dropped any whose task was finished or went.
  const reminderNotice = reminders.notices[0] ?? null
  const reminderTask =
    reminderNotice === null ? null : live.find((task) => task.id === reminderNotice.taskId) ?? null
  const { stop: stopTaskTimer } = taskTimer
  // A timer whose task was deleted cannot be shown; stop it so it does not linger.
  useEffect(() => {
    if (isLoading) return
    if (runningTimerTaskId !== null && runningTimerTask === null) {
      stopTaskTimer(null)
    }
  }, [isLoading, runningTimerTaskId, runningTimerTask, stopTaskTimer])
  // The same for a category deleted elsewhere; one deleted here has its run logged first.
  useEffect(() => {
    if (categories.isLoading) return
    if (runningTimerCategoryId !== null && runningTimerCategory === null) {
      stopTaskTimer(null)
    }
  }, [categories.isLoading, runningTimerCategoryId, runningTimerCategory, stopTaskTimer])
  // The task being gone to from the timer's chip (TIME-20), until its row or card has
  // brought itself into view and opened — then let go of, so no row opening later,
  // on another view, takes it for a new request.
  const [reveal, setReveal] = useState<Reveal | null>(null)
  const revealed = () => { setReveal(null) }
  // The category being gone to from the chip instead (BAL-21), until Balance has brought it up.
  const [revealedCategory, setRevealedCategory] = useState<CategoryId | null>(null)

  /** Folds a block of Today away on this device, or brings it back (LIST-29). */
  function foldBlock(block: TodayBlock, folded: boolean) {
    if (viewOptions.foldedBlocks.includes(block) === folded) return
    setViewOptions((latest) => {
      const others = latest.foldedBlocks.filter((other) => other !== block)
      return { ...latest, foldedBlocks: folded ? [...others, block] : others }
    })
  }

  /** Going to a task: the view open if it shows the task, or one that does. */
  function revealTask(task: Task, part: RevealPart = 'task') {
    const shownOn = viewShowingTask(task, view, now, lists.lists)
    // Folded away with its block, the task would be gone to without being seen (LIST-29).
    if (shownOn === 'today' && !isComplete(task, now)) foldBlock(todayBlockOf(task, todayPlan, now), false)
    // Filtered out, it would not be there to go to (BAL-25).
    if (!isInChosenCategories(task, categories.categories, categoryFilter)) setChosenCategories([])
    setView(shownOn)
    setReveal({ taskId: task.id, part })
  }

  // Every notice standing, for the Notifications page and the count beside its
  // entry (NOTIF-3, NOTIF-6). Read from the notices themselves, so nothing is
  // kept for it, and one answered anywhere leaves the page too.
  const notices = standingNotices({
    tasks: live,
    goal: taskTimer.goalNotice,
    reminders: reminders.notices,
    checkIn: checkIn.notice,
    nudge: nudgeNotice,
    on: { checkIn: checkInOn, nudge: nudgeOn },
  })
  // On the Notifications page they are listed, so they are not said over it as
  // well — as the check-in is not over the Activity log (NOTIF-5, CHECKIN-4).
  const noticesOnPage = view === 'notifications'

  /** A notice's row on Notifications does what its own notice's button does (NOTIF-4). */
  function openNotice(notice: StandingNotice) {
    switch (notice.kind) {
      case 'check-in':
        openActivityLog(notice.slot)
        return
      case 'goal':
      case 'reminder':
      case 'nudge': {
        const task = live.find((candidate) => candidate.id === notice.taskId)
        dismissNotice(notice)
        if (task !== undefined) revealTask(task, notice.kind === 'goal' ? 'time' : 'task')
        return
      }
    }
  }

  /** A notice's × on Notifications, the same as its × on the notice (NOTIF-4): one reminder at a time. */
  function dismissNotice(notice: StandingNotice) {
    switch (notice.kind) {
      case 'goal':
        taskTimer.dismissGoalNotice()
        return
      case 'reminder':
        reminders.dismissOne(notice.taskId)
        return
      case 'check-in':
        checkIn.dismiss()
        return
      case 'nudge':
        nudge.dismiss()
        return
    }
  }
  // Every tag there is: the kept ones, whether or not a task carries them, and
  // any a live task carries that is not kept yet.
  const tags = allTags(savedTags.tags, live)
  // Each coloured tag's colour (TAG-26), for whatever draws a tag.
  const colorsOfTags = useMemo(() => tagColors(savedTags.tags), [savedTags.tags])
  // Whether the done work the view folds away includes history not loaded yet
  // (STORE-55), and with it what the view's list needs to load it (TASK-74).
  const unheldHere = useUnheldHistory(isTaskView(view) ? historyScope(view, tags) : null, heldSince, !isLoading, unheld)
  const history: ListHistory | null =
    heldSince === null || unheldHere === 'none' ? null : { heldSince, unheld: unheldHere, onReachBack: reachBack }
  // The done work long ago that each goal on screen counts too (GOAL-9): every goal on Goals, the one on its own view.
  const goalsOnScreen = view === 'goals' ? goals.goals.map((goal) => goal.id) : isGoalView(view) ? [viewGoalId(view)] : null
  const goalHistory = useGoalHistory(goalsOnScreen, heldSince, !isLoading, unheld)
  // The goal whose view is open, if it is one there is (GOAL-10).
  const openGoal = isGoalView(view) ? findGoal(goals.goals, viewGoalId(view)) : null

  // Overdue float to the top — the run the list heads with Overdue — high
  // priority to the top of their run and low to its foot, and done sink to the
  // bottom; on Today each block is sorted so (LIST-28). Sort is stable, so each
  // band keeps the order it was given. A repeating task is only done for its
  // current occurrence. A view dividing its done tasks by when they were
  // finished puts the most recent first, the order its headings come in.
  const inView = isTaskView(view) ? live.filter((task) => showsTask(view, task, now, lists.lists)) : live
  // Procrastination as Today feels it: off, whatever the account says, while the
  // modes are switched off (FEAT-9).
  const focusPhase = procrastinationOn ? procrastination.phase : 'off'
  // Procrastination mode picks from all of Today, so no filter is there to hide what it picked (BAL-25).
  const filterOffered = on.balance && !(view === 'today' && focusPhase !== 'off')
  const passesFilter = (task: Task) =>
    !filterOffered || isInChosenCategories(task, categories.categories, categoryFilter)
  const shown = isTaskView(view) ? inView.filter(passesFilter) : inView
  // Whether the filter keeps anything out: the list is then not praised as done, being only part of the page (BAL-23).
  const isFiltered = shown.length < inView.length
  const spans = isTaskView(view) ? doneSpans(view) : null
  // The Inbox and a list keep their repeating tasks in place, done or not (TASK-80).
  const keepRepeats = isTaskView(view) && repeatsStay(view)
  const ordered = spans !== null
    ? groupByCompletion(sortForDisplay(shown, now, null, keepRepeats), spans, now, keepRepeats).flatMap((group) => group.tasks)
    : sortForDisplay(shown, now, view === 'today' ? todayPlan : null)
  const todayBlocks: TodayBlocks | null =
    view === 'today' ? { plan: todayPlan, folded: viewOptions.foldedBlocks, onFoldChange: foldBlock, filtered: isFiltered } : null

  // Habits are the tasks themselves, in the order of the task list (HAB-2).
  const allHabits = habitTasks(tasks)
  const habits = allHabits.filter(passesFilter)
  // What a drag can pick up on the page open, in the order it is drawn: the habit
  // cards on Habits, the rows anywhere else. Which side of a target a dropped one
  // lands on is read from this order (`dropOutcome`), and it is the place a screen
  // reader hears as one is carried, so it has to be the order on screen.
  const draggable = view === 'habits' ? habits : ordered

  // Focus dims every other row; a win keeps the finished task highlighted until Rest / next.
  const focusId = view === 'today' && focusPhase !== 'off' ? procrastination.taskId : null
  // A finished focused task would sink with done work; keep it above the dimmed rows.
  const listed = pinFocusedFirst(ordered, focusId)
  const dimChrome = focusPhase !== 'off'

  // The modes, as the Modes pages read them: on or off, where each stands, and
  // the one way to turn it either way (MODE-2). Starting Procrastination opens
  // Today, there being nothing to focus on anywhere else (JUST-1).
  const modes = modeStates({
    procrastination: {
      phase: procrastination.phase,
      available: procrastination.available,
      loading: procrastination.isLoading,
      onStart: () => {
        procrastination.start()
        setView('today')
      },
      onEnd: procrastination.end,
    },
    warmUp: {
      progress: warmUp.progress,
      loading: warmUp.isLoading,
      onStart: warmUp.start,
      onEnd: warmUp.end,
    },
    nudge: {
      on: nudge.preference.on,
      quietHours: nudge.preference.quietHours,
      window: nudge.preference.window,
      loading: nudge.isLoading,
      onTurnOn: nudge.turnOn,
    },
    checkIn: {
      on: checkIn.preference.on,
      window: checkIn.preference.window,
      loading: checkIn.isLoading,
      onTurnOn: checkIn.turnOn,
    },
  })
  // Only the modes there are count: one hidden with its feature is not on to anyone (FEAT-9).
  const modesOn = modesShown(featuresOff).filter((mode) => modes[mode].on).length
  // The section whose strip runs across the top of this page, if it is in one (UI-84).
  const section = sectionOf(view)
  const upLink = upLinkOf(view)
  // How much is still to do in the Inbox and each list, beside its pill in the Lists strip (LST-18).
  const listCounts: Partial<Record<View, number>> | undefined = section === 'lists'
    ? Object.fromEntries([
        ['inbox', countInboxOpen(live, lists.lists, now)],
        ...summarizeLists(lists.lists, live, now).map(({ list, open }) => [oneListView(list.id), open]),
      ])
    : undefined

  // Same as the Procrastination switch on Modes (JUST-1, JUST-8): start when off, end when on.
  useLetterShortcut('p', procrastinationOn && view === 'today' && procrastination.available && !adding, () => {
    if (procrastination.phase === 'off') procrastination.start()
    else procrastination.end()
  })

  function handleComplete(id: TaskId) {
    const task = tasks.find((candidate) => candidate.id === id)
    const wasDone = task !== undefined && isComplete(task, now)
    complete(id)
    if (task !== undefined && !wasDone) {
      undo.show({ kind: 'completion', taskId: id })
    }
  }

  /**
   * A habit skipped costs twice its reward (HAB-34), and the toast says how much,
   * with the way back: undoing takes the skip back and the points with it. A skip
   * that costs nothing — a rest paid for it (HAB-36), no reward, or not a habit —
   * says nothing, and neither
   * does one while Rewards is switched off, which still costs (FEAT-5) but shows
   * no points anywhere (FEAT-3). A skip turned down for want of a rest (HAB-38)
   * changed nothing, so there is nothing to undo: the control pressed says why.
   * The cost is weighed before the skip, while the rest it would spend is there.
   */
  function handleSkip(id: TaskId): SkipOutcome {
    const task = tasks.find((candidate) => candidate.id === id)
    const cost = task !== undefined && canSkipOccurrence(task, now) ? skipCost(task, restLimit, now) : 0
    const outcome = skip(id)
    if (outcome === 'skipped' && task !== undefined && cost > 0 && on.rewards) {
      undo.show({ kind: 'skip', taskId: id, title: task.title, points: cost })
    }
    return outcome
  }

  // The same `now` once more: which quote is today's is derived from the day it
  // falls in, so the quote and the bars can't disagree about which day it is.
  const quote = useQuote(quotableQuoteSource, deviceStorage.quote, now, on.quote)
  /** What each ledger row is named after, the trash included: a purged task has no title left. */
  const taskTitles = new Map(tasks.map((task) => [task.id, task.title]))

  function handleRemove(id: TaskId) {
    const deleted = remove(id)
    if (deleted !== null) {
      undo.show({ kind: 'task', task: deleted })
    }
  }

  /**
   * A day picked for a repeating task ends its rule (DUE-12), which is easy to
   * do by accident from a row or a menu and lets go of more than the rule — the
   * ticks and sessions of occurrences gone by go with it. So it offers to put
   * the task back exactly as it was, for the few seconds the toast is up (DUE-17).
   */
  function handleRemoveEarning(key: RewardKey) {
    const deleted = rewards.removeEarning(key)
    if (deleted === null) return
    undo.show({ kind: 'earning', entry: deleted, title: describeEarningTitle(deleted.taskId, taskTitles) })
  }

  function handleRemoveRedemption(id: RedemptionId) {
    const deleted = rewards.removeRedemption(id)
    if (deleted !== null) {
      undo.show({ kind: 'redemption', redemption: deleted })
    }
  }

  /**
   * Spends points on something that is on neither list (RWD-15). The toast is
   * the confirmation as well as the way back: nothing else on the page changes
   * but the balance.
   */
  function handleRedeem(points: number, note: string) {
    const spent = rewards.redeem(points, note)
    if (spent !== null) {
      undo.show({ kind: 'redeem', redemption: spent, wishId: null })
    }
  }

  /**
   * Spends a prize's or a wish's price on it (RWD-36): a prize is left to come
   * round again, a wish is marked bought and leaves what the points can buy
   * (RWD-40). Undoing gives the points back and puts a bought wish back with them.
   */
  function handleRedeemPrize(prize: Prize) {
    // What it costs at the rate as it stands, for one priced in money (RWD-47).
    const points = pricePoints(prize, rewards.pointValue)
    if (points === null) return
    const spent = rewards.redeem(points, prize.name)
    if (spent === null) return

    if (prize.kind === 'wish') prizes.buy(prize.id)
    undo.show({ kind: 'redeem', redemption: spent, wishId: prize.kind === 'wish' ? prize.id : null })
  }

  function handleUndo() {
    if (undo.pending === null) return
    switch (undo.pending.kind) {
      case 'task':
        restore(undo.pending.task.id)
        break
      case 'earning':
        rewards.saveEarning(undo.pending.entry)
        break
      case 'redemption':
        rewards.restoreRedemption(undo.pending.redemption)
        break
      case 'redeem':
        rewards.removeRedemption(undo.pending.redemption.id)
        if (undo.pending.wishId !== null) prizes.restore(undo.pending.wishId)
        break
      case 'completion':
        uncomplete(undo.pending.taskId)
        break
      case 'skip':
        unskip(undo.pending.taskId)
        break
      case 'category':
        categories.restore(undo.pending.category)
        break
      case 'area':
        areas.restore(undo.pending.area)
        break
      case 'activity':
        activities.restore(undo.pending.entry)
        break
      case 'journal':
        journal.restore(undo.pending.entry)
        break
      case 'note':
        notes.restore(undo.pending.note)
        break
    }
    undo.dismiss()
  }

  /**
   * Deleting a list is two changes: its tasks back to the Inbox, then the list
   * itself. The tasks go first, so a list is never left holding tasks nothing can
   * reach — and if the second write is lost, a task naming a list that is gone
   * reads as being in the Inbox anyway (`listOf`).
   */
  function handleDeleteList(id: ListId) {
    clearListEverywhere(id)
    lists.remove(id)
    // Leaving the view of a list that has gone: it would show as the Inbox otherwise.
    if (view === oneListView(id)) setView('lists')
  }

  /**
   * Leaving a list someone else shared (LST-30) takes it out of the lists and
   * no more: its tasks are its owner's, and stay filed under it, so they go
   * from here with it rather than back into this account's Inbox.
   */
  function handleLeaveList(id: ListId) {
    lists.remove(id)
    if (view === oneListView(id)) setView('lists')
  }

  /**
   * Deleting a goal is two changes, as deleting a list is: its tasks unlinked,
   * then the goal itself (GOAL-17). The tasks go first, and a task left naming a
   * goal that is gone serves none anyway (`goalOf`).
   */
  function handleDeleteGoal(id: GoalId) {
    clearGoalEverywhere(id)
    goals.remove(id)
    // Leaving the view of a goal that has gone: nothing would serve it.
    if (view === goalView(id)) setView('goals')
  }

  /** Makes a goal and opens it, so the next thing typed goes into it (GOAL-18). */
  function handleAddGoal(name: string): boolean {
    const made = goals.add(name)
    if (made === null) return false

    setView(goalView(made.id))
    return true
  }

  /**
   * Deleting a tag is two changes, as deleting a list is: off every task, then
   * no longer kept. The tasks go first, so a tag no record keeps is never left on
   * a task to be kept all over again — the history too, which is why both wait
   * until every task is held (`everywhere`, STORE-55).
   */
  function handleDeleteTag(name: string) {
    everywhere(() => {
      removeTagEverywhere(name)
      savedTags.remove(name)
      // Unbound from every Balance category too, rather than left naming a tag that has gone (BAL-11).
      categories.removeTag(name)
      // And from every area of life (AREA-12).
      areas.removeTag(name)
      // And from the rules of Today's blocks (LIST-31).
      todayRules.change((rules) => removeRulesTag(rules, name))
    })
  }

  /** Makes a tag no task carries yet, unless there is one of that name already. */
  function handleAddTag(name: string): boolean {
    return !tags.some((tag) => sameTag(tag, name)) && savedTags.add(name) !== null
  }

  /**
   * Renaming a tag is two changes, as deleting one is: on every task carrying
   * it, then its record (TAG-24). The tasks go first for the same reason. A name
   * another tag has is refused, and the page says so; the old name in another
   * case is the same tag respelled, which is allowed (TAG-4).
   */
  function handleRenameTag(from: string, to: string): boolean {
    if (tags.some((tag) => sameTag(tag, to) && !sameTag(tag, from))) return false

    // On every task, the history too, so the change waits until every task is held (STORE-55).
    everywhere(() => {
      renameTagEverywhere(from, to)
      // The categories bound to it stay bound under the new name (BAL-11).
      categories.renameTag(from, to)
      // So do the areas of life (AREA-12).
      areas.renameTag(from, to)
      // And the rules of Today's blocks name it as it is now (LIST-31).
      todayRules.change((rules) => renameRulesTag(rules, from, to))
      savedTags.rename(from, to)
    })
    return true
  }

  /**
   * Binds a tag to a Balance category (BAL-9). A tag named for the first time
   * here is kept, as one made on the Tags page is, so it is there to give a task.
   */
  function handleBindTag(id: CategoryId, name: string) {
    if (!tags.some((tag) => sameTag(tag, name))) savedTags.add(name)
    categories.bind(id, name, tags)
  }

  /**
   * Binds a tag to an area of life (AREA-9), keeping a tag named for the first
   * time here, as binding one to a Balance category does.
   */
  function handleBindAreaTag(id: AreaId, name: string) {
    if (!tags.some((tag) => sameTag(tag, name))) savedTags.add(name)
    areas.bind(id, name, tags)
  }

  /** Deletes an area of life, with a few seconds to take it back (AREA-4). */
  function handleDeleteArea(id: AreaId) {
    const deleted = areas.areas.find((area) => area.id === id)
    if (deleted === undefined) return

    areas.remove(id)
    undo.show({ kind: 'area', area: deleted })
  }

  /** Deletes a Balance category, with a few seconds to take it back (BAL-10). */
  function handleDeleteCategory(id: CategoryId) {
    // A timer running on it is logged first, so Undo brings the category back with the run (BAL-21).
    if (runningTimerCategoryId === id) stopTaskTimer(null)
    const deleted = categories.remove(id)
    if (deleted === null) return

    undo.show({ kind: 'category', category: deleted })
  }

  /** Takes a record out of the activity log, with a few seconds to take it back (ACT-11). */
  function handleRemoveActivity(entry: ActivityEntry) {
    activities.remove(entry.id)
    undo.show({ kind: 'activity', entry })
  }

  /**
   * Asks the assistant (AI-1) about everything the screen holds, less the parts
   * switched off on Settings (AI-5): what is hidden here is not sent away either.
   */
  function handleAskAssistant(question: string): Promise<boolean> {
    // The tasks it may change when asked (AI-15): every change made as one, earned as usual.
    const assistantTasks: AssistantTasks = { change: applyChange, tags, reward: rewards.newTaskReward }
    return assistant.ask(
      {
        tasks,
        lists: on.lists ? lists.lists : [],
        goals: on.goals ? goals.goals : [],
        journal: on.journal ? journal.entries : [],
        activities: on.activity ? activities.entries : [],
        notes: on.notes ? notes.notes : [],
      },
      question,
      now,
      assistantTasks,
    )
  }

  /** Takes back what an answer changed (AI-16), if nothing has changed those tasks since. */
  function handleUndoAssistantEdits(chatId: string, at: string): boolean {
    return assistant.undoEdits(chatId, at, { change: applyChange, tags, reward: rewards.newTaskReward })
  }

  /** Takes a line out of the journal, with a few seconds to take it back (JRN-5). */
  function handleRemoveJournalLine(entry: JournalEntry) {
    journal.remove(entry.id)
    undo.show({ kind: 'journal', entry })
  }

  /** Deletes a note, with a few seconds to take it back (NOTE-6). */
  function handleRemoveNote(note: Note) {
    notes.remove(note.id)
    undo.show({ kind: 'note', note })
  }

  /**
   * What a row, a habit card or a task's sheet can do to its task: the rules
   * from useTasks, with completing, deleting and ending a repeat offering their
   * undo, and tags spelled the way they already are.
   */
  const taskActions: TaskActions = {
    complete: handleComplete,
    uncomplete,
    rename,
    changeDescription,
    changeDay,
    // Setting an hour is asking to be told when it comes round, so that is the
    // moment to ask the browser whether it may say so (REM-7).
    changeTime: (id, time) => {
      if (time !== null && on.reminders) reminders.ask()
      changeTime(id, time)
    },
    skip: handleSkip,
    unskip,
    // A rule that would make one habit more is held to the warm-up's allowance,
    // the same as adding one; turning a habit's own rule over is no new habit.
    changeRepeat: (id, repeat) => {
      const task = tasks.find((candidate) => candidate.id === id)
      if (warmUpOn && warmUp.holdsBack(repeat, task?.repeat ?? null)) return
      changeRepeat(id, repeat)
    },
    changeReward,
    changePriority,
    changeInactive,
    changeTimeGoal,
    logTime: logTaskTime,
    // A session taken back was logged by mistake, so the hours it filled in the
    // activity log were not spent on it either (ACT-21).
    removeTimeEntry: (id, entryId) => {
      removeTaskTime(id, entryId)
      activities.removeSession(entryId)
    },
    // A length changed rewrites the session's hours in the activity log, as
    // useTasks tells it (TIME-24, ACT-21).
    changeTimeEntry: changeTaskTime,
    changeList,
    changeGoal,
    addTag: (id, name) => { tag(id, name, tags) },
    removeTag: untag,
    remove: handleRemove,
    // A copy of a habit is another habit (WARM-4).
    duplicate: (id) => {
      const task = tasks.find((candidate) => candidate.id === id)
      if (warmUpOn && warmUp.holdsBack(task?.repeat ?? null)) return
      duplicate(id)
    },
    addSubtask: addChecklistItem,
    setSubtaskDone: setChecklistItemDone,
    setSubtaskOptional: setChecklistItemOptional,
    renameSubtask: renameChecklistItem,
    removeSubtask: removeChecklistItem,
    moveSubtask: moveChecklistItem,
    goTo: (id) => {
      const task = live.find((candidate) => candidate.id === id)
      if (task !== undefined) revealTask(task)
    },
  }

  /**
   * Adds a task, unless a warm-up holds the habit it would be back (WARM-4).
   * Every way of adding goes through here, so the one-line box, the detailed
   * sheet and Habits' own box are all held to the same allowance, and all start
   * a task at the reward set for new tasks (RWD-45) — unless the sheet says what
   * it is worth, none included. Says whether the task was added, so a sheet
   * knows whether to close.
   */
  function handleAddTask(
    title: string,
    repeat: Repeat | null,
    day: LocalDay | null,
    time: LocalTime | null,
    taskTags: readonly string[],
    listId: ListId | null,
    details?: Parameters<typeof addTask>[6],
  ): boolean {
    if (warmUpOn && warmUp.holdsBack(repeat)) return false

    if (time !== null && on.reminders) reminders.ask()
    addTask(title, repeat, day, time, taskTags, listId, { reward: rewards.newTaskReward, ...details })
    // Out of the filter's sight, a task just added would look lost (BAL-24).
    if (!isInChosenCategories({ tags: taskTags }, categories.categories, categoryFilter)) setChosenCategories([])
    return true
  }

  /** Makes a list and opens it, so the next thing typed goes into it. */
  function handleAddList(name: string): boolean {
    const made = lists.add(name)
    if (made === null) return false

    setView(oneListView(made.id))
    return true
  }

  // What a task added under the filter is tagged with (BAL-24).
  const filterTags = filterOffered ? chosenCategoryTags(categories.categories, categoryFilter) : []
  const categoryStrip = filterOffered && (
    <CategoryFilter
      categories={categories.categories}
      chosen={categoryFilter}
      // What the page would list with no filter; not known while the tasks could not be loaded.
      withTasks={tasksNotLoaded ? null : choicesWithTasks(view === 'habits' ? allHabits : inView, categories.categories)}
      onChange={setChosenCategories}
    />
  )

  // The pages with the add box also have the Plus floating in the corner (UI-54).
  const hasPlus = isTaskView(view) || view === 'habits'

  return (
    // What is switched off on Settings, for whatever is drawn below to ask (FEAT-3),
    // and the limit on habits' rests, for every card, row and sheet that reads it (HAB-36).
    <FeaturesContext value={featuresOff}>
    <GoalsContext value={goals.goals}>
    <HabitRestsContext value={restLimit}>
    <TagColorsContext value={colorsOfTags}>
      {/* A big screen gives the page more width, most of it to the work (UI-89). On a phone the page keeps clear of the notch and the rounded corners (UI-61), and its
          end scrolls clear of the bar — and of the Plus, where there is one — so nothing is left
          under them (UI-4). */}
      <main
        className={`mx-auto flex min-h-dvh w-full max-w-[88rem] flex-col pt-[max(1.5rem,calc(env(safe-area-inset-top)+0.75rem))] pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] md:px-4 md:pt-6 md:pb-8 ${
          hasPlus ? 'pb-[calc(10rem+env(safe-area-inset-bottom))]' : 'pb-[calc(6rem+env(safe-area-inset-bottom))]'
        }`}
      >
        {/* Which view this is, for a screen reader only: on screen the navigation marks it. */}
        <h1 className="sr-only">{viewLabel(view, lists.lists, goals.goals)}</h1>

        {/* Around the navigation as well as the rows: a task can be dropped on a list in the sidebar to file it. */}
        <TaskDragAndDrop tasks={draggable} onMove={move} onFile={changeList}>
          <div className="flex flex-col gap-5 md:flex-row md:items-start md:gap-6">
            <SideNav
              view={view}
              lists={lists.lists}
              listsOpen={sideNav.listsOpen}
              rewardsOpen={sideNav.rewardsOpen}
              modesOpen={sideNav.modesOpen}
              organizeOpen={sideNav.organizeOpen}
              reflectOpen={sideNav.reflectOpen}
              settingsOpen={sideNav.settingsOpen}
              keyWaiting={keyWaiting}
              notices={notices.length}
              dimmed={dimChrome}
              onChange={setView}
              onListsOpenChange={(listsOpen) => { setSideNav({ ...sideNav, listsOpen }) }}
              onRewardsOpenChange={(rewardsOpen) => { setSideNav({ ...sideNav, rewardsOpen }) }}
              onModesOpenChange={(modesOpen) => { setSideNav({ ...sideNav, modesOpen }) }}
              onOrganizeOpenChange={(organizeOpen) => { setSideNav({ ...sideNav, organizeOpen }) }}
              onReflectOpenChange={(reflectOpen) => { setSideNav({ ...sideNav, reflectOpen }) }}
              onSettingsOpenChange={(settingsOpen) => { setSideNav({ ...sideNav, settingsOpen }) }}
            />

            {/* The work and its rail under the pinned tabs, which only a wide screen has (UI-75). */}
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              <PinnedTabs
                view={view}
                pinned={pinned}
                lists={lists.lists}
                tags={tags}
                keyWaiting={keyWaiting}
                dimmed={dimChrome}
                onChange={setView}
                onPin={(tab) => { changeTabs((latest) => pinTab(latest, tab)) }}
                onUnpin={(tab) => { changeTabs((latest) => unpinTab(latest, tab)) }}
                onMove={(from, over) => { changeTabs((latest) => moveTab(latest, from, over)) }}
              />

              <div className="flex flex-col gap-5 md:flex-row md:items-start md:gap-6">
                <div className="flex min-w-0 flex-1 flex-col gap-5">
                  {/* The pages of the section this one is in, to step between them without the sidebar (UI-84). */}
                  {section !== null && (
                    <SectionNav
                      section={section}
                      view={view}
                      lists={lists.lists}
                      counts={listCounts}
                      keyWaiting={keyWaiting}
                      onChange={setView}
                    />
                  )}
                  {/* A goal's or a tag's tasks have no strip: a link back to the page they were opened from (UI-85). */}
                  {upLink !== null && <UpLink to={upLink} onChange={setView} />}
                  {isSettingsView(view) ? (
                    <section aria-label={viewLabel(view)}>
                      <SettingsPage
                        page={view}
                        onOpen={setView}
                        account={account}
                        onSignOut={onSignOut}
                        backup={backup.status}
                        onExport={() => { void backup.exportAll() }}
                        onImport={(file) => { void backup.importFile(file) }}
                        theme={theme}
                        onThemeChange={onThemeChange}
                        language={{ choice: language.choice, loading: language.isLoading }}
                        onLanguageChange={language.pick}
                        view={viewOptions}
                        onViewChange={setViewOptions}
                        habitView={habitViewOptions}
                        onHabitViewChange={setHabitViewOptions}
                        habitRests={{ on: habitRests.rests !== null, loading: habitRests.isLoading }}
                        onHabitRestsChange={habitRests.turn}
                        casesCounting={{ countUnpaid: cases.settings.countUnpaid, loading: rewards.isLoading }}
                        onCasesCountUnpaidChange={(countUnpaid) => { cases.setSettings({ ...cases.settings, countUnpaid }) }}
                        casesPractice={
                          DEV_FLAGS.casesPractice ? { practising: casesPractice, onChange: setCasesPractice } : undefined
                        }
                        assistantKeys={assistant.keys}
                        onAssistantKeyChange={assistant.setKey}
                        features={{ off: featuresOff, loading: features.isLoading }}
                        onFeatureChange={features.turn}
                        today={{
                          rules: todayRules.rules,
                          loading: todayRules.isLoading || lists.isLoading || savedTags.isLoading,
                          lists: lists.lists,
                          knownTags: tags,
                          onChange: todayRules.change,
                          onNewTag: savedTags.add,
                        }}
                        layout={settingsLayout}
                        onFoldChange={(part, open) => { setSettingsLayout((latest) => ({ ...latest, [part]: open })) }}
                      />
                    </section>
                  ) : view === 'level' ? (
                    <section aria-label={viewLabel(view)}>
                      <LevelPage
                        standing={level}
                        failed={xp.status === 'failed'}
                        startedOn={xp.progress?.startedOn ?? null}
                        now={now}
                      />
                    </section>
                  ) : view === 'more' ? (
                    <section aria-label={VIEW_LABELS.more}>
                      <MorePage onOpen={setView} notices={notices.length} modesOn={modesOn} />
                    </section>
                  ) : view === 'organize' ? (
                    <section aria-label={VIEW_LABELS.organize}>
                      <OrganizePage onOpen={setView} />
                    </section>
                  ) : view === 'reflect' ? (
                    <section aria-label={VIEW_LABELS.reflect}>
                      <ReflectPage onOpen={setView} />
                    </section>
                  ) : view === 'modes' ? (
                    <section aria-label={VIEW_LABELS.modes}>
                      <ModesPage modes={modes} onOpen={setView} />
                    </section>
                  ) : isModesView(view) ? (
                    <section aria-label={viewLabel(view)} className="flex flex-col gap-5">
                      <ModePage
                        mode={modes[view]}
                        settings={
                          // The nudge is the one mode with something to set (MODE-12),
                          // and it is set whether it is on or off: a span and the hours
                          // to keep to are what someone decides before turning it on.
                          view === 'modes/nudge' ? (
                            <NudgeSettings
                              quietHours={nudge.preference.quietHours}
                              window={nudge.preference.window}
                              permission={nudge.permission}
                              now={now}
                              onQuietHoursChange={nudge.changeQuietHours}
                              onWindowChange={nudge.changeWindow}
                            />
                          ) : view === 'modes/check-in' ? (
                            // The check-in's hours, set whether it is on or off: they are also
                            // the hours the activity log counts as meant to be logged (ACT-17).
                            <CheckInSettings
                              window={checkIn.preference.window}
                              permission={checkIn.permission}
                              now={now}
                              onWindowChange={checkIn.changeWindow}
                            />
                          ) : undefined
                        }
                      />
                      {/* Pause only while one is under way: there is nothing to freeze before it starts (WARM-11). */}
                      {view === 'modes/warm-up' && warmUp.progress !== null && (
                        <WarmUpPause paused={warmUp.progress.paused} onChange={warmUp.setPaused} />
                      )}
                    </section>
                  ) : isRewardsView(view) ? (
                    <section aria-label={viewLabel(view)} className="flex flex-col gap-5">
                      {rewards.isLoading ? (
                        <Loading />
                      ) : rewards.loadFailed ? (
                        // Zeros here would read as points lost, rather than as points unread (RWD-22).
                        <p className="py-10 text-center text-neutral-500 dark:text-neutral-400">{POINTS_NOT_LOADED}</p>
                      ) : view === 'rewards/cases' ? (
                        <CasesPage cases={cases} practising={casesPractice} onPractisingChange={setCasesPractice} />
                      ) : view === 'rewards/history' ? (
                        <RewardsHistoryPage
                          entries={rewards.entries}
                          redemptions={rewards.redemptions}
                          taskTitles={taskTitles}
                          now={now}
                          onRemoveEarning={handleRemoveEarning}
                          onRemoveRedemption={handleRemoveRedemption}
                        />
                      ) : view === 'rewards/prizes' || view === 'rewards/wishlist' ? (
                        <PrizeListPage
                          // Keyed by the list, so the add box starts empty on each.
                          key={view}
                          kind={view === 'rewards/wishlist' ? 'wish' : 'prize'}
                          prizes={prizesOfKind(prizes.prizes, view === 'rewards/wishlist' ? 'wish' : 'prize', rewards.pointValue)}
                          balance={rewards.balance}
                          pointValue={rewards.pointValue}
                          now={now}
                          onAdd={prizes.add}
                          onRename={prizes.rename}
                          onReprice={prizes.reprice}
                          onDelete={prizes.remove}
                          onRedeem={handleRedeemPrize}
                          onRedeemOther={view === 'rewards/prizes' ? handleRedeem : undefined}
                          onOpenRules={() => { setView('rewards/rules') }}
                        />
                      ) : view === 'rewards/rules' ? (
                        <RewardRulesPage
                          bonuses={rewards.bonuses}
                          entries={rewards.entries}
                          now={now}
                          pointValue={rewards.pointValue}
                          newTaskReward={rewards.newTaskReward}
                          onChangeBonus={rewards.setBonus}
                          onChangePointValue={rewards.setPointValue}
                          onChangeNewTaskReward={rewards.setNewTaskReward}
                        />
                      ) : (
                        <RewardsPage
                          entries={rewards.entries}
                          redemptions={rewards.redemptions}
                          prizes={prizes.prizes}
                          bonuses={rewards.bonuses}
                          pointValue={rewards.pointValue}
                          now={now}
                          cases={
                            on.cases
                              ? {
                                  offers: caseOffers,
                                  waiting: cases.blocked === null,
                                  gave:
                                    cases.openings.length === 0
                                      ? null
                                      : cases.openings.reduce((sum, { points }) => sum + points, 0),
                                }
                              : null
                          }
                          onOpenPrizes={() => { setView('rewards/prizes') }}
                          onOpenWishlist={() => { setView('rewards/wishlist') }}
                          onOpenCases={() => { setView('rewards/cases') }}
                          onOpenRules={() => { setView('rewards/rules') }}
                        />
                      )}
                    </section>
                  ) : isLoading ? (
                    <Loading />
                  ) : isTaskView(view) ? (
                    <>
                      {/* A goal's view is headed with the goal and how far it has got (GOAL-10). */}
                      {openGoal !== null && (
                        <GoalHeader
                          goal={openGoal}
                          progress={goalProgress(openGoal.id, live, now, goalHistory.get(openGoal.id) ?? 0)}
                        />
                      )}
                      {/* The View button beside the box rather than in it: the box's own controls are
                          for the task being added, the button is for how the tasks below are shown.
                          A phone has neither — it adds from the Plus (UI-54), and its details belong
                          to the sheet (UI-42) — so only the Plus is left of the form.
                          Keyed by the view, so switching views starts the box on that view's day. */}
                      <AddTaskForm
                        key={view}
                        now={now}
                        defaultDueDate={newTaskDueDay(view, now)}
                        onOpenSheet={() => { setAdding(true) }}
                        viewButton={phone ? null : <ViewOptionsMenu options={viewOptions} onChange={setViewOptions} />}
                        onAdd={(title, repeat, dueDate, dueTime) => {
                          handleAddTask(title, repeat, dueDate, dueTime, [...newTaskTags(view), ...filterTags], newTaskListId(view), {
                            goalId: newTaskGoalId(view),
                          })
                        }}
                      />

                      {categoryStrip}

                      {view === 'today' && focusPhase !== 'off' && (
                        <ProcrastinationPanel
                          phase={focusPhase}
                          wonTask={procrastination.wonTask}
                          canPick={procrastination.canPick}
                          hasOtherTask={procrastination.hasOtherTask}
                          pointsEarned={procrastination.pointsEarned}
                          onOtherTask={procrastination.pickNext}
                          onCreateTask={() => { setAdding(true) }}
                          onMoreInfo={() => { setView('modes/procrastination') }}
                          onEnd={procrastination.end}
                          onRest={procrastination.rest}
                          onGetOneMore={procrastination.pickNext}
                          onGrantPoints={procrastination.grantPoints}
                        />
                      )}

                      <section aria-label={viewLabel(view, lists.lists, goals.goals)}>
                        <TaskList
                          tasks={listed}
                          now={now}
                          knownTags={tags}
                          lists={lists.lists}
                          showDetails={viewOptions.showDetails}
                          focusId={focusId}
                          dimAll={focusPhase === 'idle'}
                          doneSpans={spans}
                          repeatsStay={keepRepeats}
                          foldedSpans={foldedSpans(view)}
                          history={history}
                          blocks={todayBlocks}
                          emptyMessage={tasksNotLoaded ? TASKS_NOT_LOADED : isFiltered ? FILTER_EMPTY : emptyMessage(view, lists.lists, goals.goals)}
                          allDoneMessage={isFiltered ? null : allDoneMessage(view, lists.lists, goals.goals)}
                          actions={taskActions}
                          timer={taskTimer}
                          reveal={reveal}
                          onRevealed={revealed}
                        />
                      </section>

                      {/* A phone's bar has no room for the lists or the trash, so they are kept at
                          the foot of every task. The tags are on its More page. */}
                      {view === 'tasks' && (
                        <nav aria-label={t({ en: 'Under Tasks', uk: 'Під завданнями' })} className="flex flex-wrap gap-1 md:hidden">
                          {on.lists && (
                            <button type="button" onClick={() => { setView('lists') }} className={footLink}>
                              <FolderIcon />
                              {VIEW_LABELS.lists}
                            </button>
                          )}
                          <button type="button" onClick={() => { setView('trash') }} className={footLink}>
                            <TrashIcon />
                            {VIEW_LABELS.trash}
                          </button>
                        </nav>
                      )}
                    </>
                  ) : view === 'lists' ? (
                    <section aria-label={VIEW_LABELS.lists}>
                      {lists.isLoading ? (
                        <Loading />
                      ) : (
                        <ListsPage
                          lists={summarizeLists(lists.lists, live, now)}
                          inboxOpen={countInboxOpen(live, lists.lists, now)}
                          onOpenInbox={() => { setView('inbox') }}
                          onOpen={(id) => { setView(oneListView(id)) }}
                          onAdd={handleAddList}
                          onRename={lists.rename}
                          onMove={lists.move}
                          onNest={lists.nest}
                          onDelete={handleDeleteList}
                          ownEmail={storage.canShare ? account.email : null}
                          onShare={lists.share}
                          onUnshare={lists.unshare}
                          onLeave={handleLeaveList}
                          onHandOver={lists.handOver}
                          onKeep={lists.keep}
                        />
                      )}
                    </section>
                  ) : view === 'goals' ? (
                    <section aria-label={VIEW_LABELS.goals}>
                      {goals.isLoading ? (
                        <Loading />
                      ) : (
                        <GoalsPage
                          goals={summarizeGoals(goals.goals, live, now, goalHistory)}
                          onOpen={(id) => { setView(goalView(id)) }}
                          onAdd={handleAddGoal}
                          onRename={goals.rename}
                          onDelete={handleDeleteGoal}
                        />
                      )}
                    </section>
                  ) : view === 'tags' ? (
                    <section aria-label={VIEW_LABELS.tags}>
                      {savedTags.isLoading ? (
                        <Loading />
                      ) : (
                        <TagList
                          tags={summarizeTags(tags, live, now)}
                          onOpen={(name) => { setView(tagView(name)) }}
                          onAdd={handleAddTag}
                          onRename={handleRenameTag}
                          onDelete={handleDeleteTag}
                          onRecolor={savedTags.recolor}
                        />
                      )}
                    </section>
                  ) : view === 'balance' ? (
                    <section aria-label={VIEW_LABELS.balance}>
                      {categories.isLoading ? (
                        <Loading />
                      ) : (
                        <BalancePage
                          categories={categories.categories}
                          // Every task, the trash too: deleted time still counts until it is purged (BAL-3).
                          tasks={tasks}
                          knownTags={tags}
                          now={now}
                          onAdd={categories.add}
                          onRename={categories.rename}
                          onMove={categories.move}
                          onBind={handleBindTag}
                          onUnbind={categories.unbind}
                          onLogTime={categories.logTime}
                          onRemoveTime={categories.removeTime}
                          onChangeTime={categories.changeTime}
                          onDelete={handleDeleteCategory}
                          timer={taskTimer}
                          revealed={revealedCategory}
                          onRevealed={() => { setRevealedCategory(null) }}
                        />
                      )}
                    </section>
                  ) : view === 'areas' ? (
                    <section aria-label={VIEW_LABELS.areas}>
                      {areas.isLoading ? (
                        <Loading />
                      ) : (
                        <AreasPage
                          areas={areas.areas}
                          tasks={tasks}
                          knownTags={tags}
                          now={now}
                          onAdd={areas.add}
                          onRename={areas.rename}
                          onMove={areas.move}
                          onRecolor={areas.recolor}
                          onBind={handleBindAreaTag}
                          onUnbind={areas.unbind}
                          onDelete={handleDeleteArea}
                        />
                      )}
                    </section>
                  ) : view === 'activity' ? (
                    <section aria-label={VIEW_LABELS.activity}>
                      {activities.isLoading || checkIn.isLoading ? (
                        <Loading />
                      ) : (
                        <ActivityPage
                          // Opened afresh from a check-in, on the hour it asked about.
                          key={activityOpen.times}
                          entries={activities.entries}
                          window={checkIn.preference.window}
                          now={now}
                          checkIn={checkInOn ? modes['modes/check-in'] : null}
                          initialSlot={activityOpen.slot}
                          onAdd={(activity, seconds, slot) => { activities.add(activity, seconds, slot) }}
                          onChange={activities.change}
                          onRemove={handleRemoveActivity}
                          onOpenCheckIn={() => { setView('modes/check-in') }}
                        />
                      )}
                    </section>
                  ) : view === 'notes' ? (
                    <section aria-label={VIEW_LABELS.notes}>
                      {notes.isLoading ? (
                        <Loading />
                      ) : (
                        <NotesPage
                          notes={notes.notes}
                          now={now}
                          onAdd={(text) => { notes.add(text) }}
                          onChange={notes.change}
                          onRemove={handleRemoveNote}
                        />
                      )}
                    </section>
                  ) : view === 'journal' ? (
                    <section aria-label={VIEW_LABELS.journal}>
                      {journal.isLoading ? (
                        <Loading />
                      ) : (
                        <JournalPage
                          entries={journal.entries}
                          now={now}
                          layout={journalLayout}
                          onMove={(section, over) => {
                            setJournalLayout((latest) => moveJournalSection(latest, section, over))
                          }}
                          onFold={(section, folded) => {
                            setJournalLayout((latest) => foldJournalSection(latest, section, folded))
                          }}
                          onAdd={(section, text, day) => { journal.add(section, text, day) }}
                          onChange={journal.change}
                          onRemove={handleRemoveJournalLine}
                        />
                      )}
                    </section>
                  ) : view === 'assistant' ? (
                    <section aria-label={VIEW_LABELS.assistant}>
                      <AssistantPage
                        hasKey={assistant.hasKey}
                        model={assistant.model}
                        effort={assistant.effort}
                        keys={assistant.keys}
                        onChooseModel={assistant.setModel}
                        onChooseEffort={assistant.setEffort}
                        chats={assistant.chats}
                        pending={assistant.pending}
                        problem={assistant.problem}
                        now={now}
                        onAsk={handleAskAssistant}
                        onNewChat={assistant.clear}
                        onOpenChat={assistant.open}
                        onRemoveChat={assistant.remove}
                        onRestoreChat={assistant.restore}
                        onUndoEdits={handleUndoAssistantEdits}
                        onOpenSettings={() => { setView('settings/features') }}
                      />
                    </section>
                  ) : view === 'notifications' ? (
                    <section aria-label={VIEW_LABELS.notifications}>
                      <NotificationsPage
                        permission={notifyPermission}
                        onAllow={() => { void askToNotify() }}
                        notices={notices}
                        onOpen={openNotice}
                        onDismiss={dismissNotice}
                      />
                    </section>
                  ) : view === 'habits' ? (
                    <>
                      {/* Where the warm-up is felt, so where it says where it stands (WARM-6). */}
                      {warmUpOn && (
                        <WarmUpPanel
                          progress={warmUp.progress}
                          onMoreInfo={() => { setView('modes/warm-up') }}
                        />
                      )}

                      {/* The box alone, for a new habit: how the cards below start is set on
                          Settings (HAB-23), so no View button stands beside it. */}
                      <AddTaskForm
                        now={now}
                        defaultDueDate={null}
                        defaultRepeat={{ kind: 'daily' }}
                        label={t({ en: 'Add habit', uk: 'Додати звичку' })}
                        onOpenSheet={() => { setAdding(true) }}
                        onAdd={(title, repeat, dueDate, dueTime) => {
                          handleAddTask(title, repeat ?? { kind: 'daily' }, dueDate, dueTime, filterTags, null)
                        }}
                      />

                      {categoryStrip}

                      <section aria-label={VIEW_LABELS.habits}>
                        <HabitList
                          emptyMessage={habits.length < allHabits.length ? FILTER_EMPTY : undefined}
                          habits={habits}
                          now={now}
                          showDetails={habitViewOptions.showDetails}
                          knownTags={tags}
                          lists={lists.lists}
                          actions={taskActions}
                          onSetDay={setHabitDay}
                          timer={taskTimer}
                          reveal={reveal}
                          onRevealed={revealed}
                        />
                      </section>
                    </>
                  ) : (
                    <section aria-label={VIEW_LABELS.trash}>
                      <TrashList
                        tasks={trashed}
                        onRestore={restore}
                        onPurge={purge}
                        onEmpty={emptyTrash}
                      />
                    </section>
                  )}
                </div>

                {/* Only beside Today, Tomorrow, Week and Month, the views a period's bars speak to (UI-2).
                    The bars above the quote everywhere: on a phone the rail follows the work and the quote ends the page.
                    With both switched off on Settings there is no rail, and the work takes its width (FEAT-3). */}
                {isPeriodView(view) && (on.progress || on.quote) && (
                  <div className={`flex flex-col gap-5 ${RAIL_WIDTH}`}>
                    {on.progress && (
                      <aside aria-label={t({ en: 'Progress', uk: 'Прогрес' })}>
                        {!isLoading && <ProgressPanel tasks={live} plan={todayPlan} now={now} dimmed={dimChrome} />}
                      </aside>
                    )}

                    {/* Not beside a list still loading, as the bars are not: alone, it reads as the page.
                        Nor before the switches have said it is on, so a quote switched off never flashes (QUOTE-11). */}
                    {on.quote && !isLoading && !features.isLoading && <QuoteCard quote={quote} dimmed={dimChrome} />}
                  </div>
                )}

                {/* The rail's room, left empty, so a list's rows are as wide as Today's (UI-90). */}
                {keepsRailRoom(view) && (on.progress || on.quote) && (
                  <div aria-hidden="true" className={`hidden md:block ${RAIL_WIDTH}`} />
                )}
              </div>
            </div>
          </div>
        </TaskDragAndDrop>

        <BottomNav view={view} lists={lists.lists} keyWaiting={keyWaiting} dimmed={dimChrome} onChange={setView} />

        {adding && (isTaskView(view) || view === 'habits') && (
          <AddTaskSheet
            key={view}
            now={now}
            label={view === 'habits' ? t({ en: 'Add habit', uk: 'Додати звичку' }) : t({ en: 'Add task', uk: 'Додати завдання' })}
            defaultDueDate={isTaskView(view) ? newTaskDueDay(view, now) : null}
            defaultRepeat={view === 'habits' ? { kind: 'daily' } : undefined}
            defaultTags={distinctTags([...(isTaskView(view) ? newTaskTags(view) : []), ...filterTags])}
            defaultListId={isTaskView(view) ? newTaskListId(view) : null}
            defaultGoalId={isTaskView(view) ? newTaskGoalId(view) : null}
            newTaskReward={rewards.newTaskReward}
            knownTags={tags}
            lists={lists.lists}
            onClose={() => { setAdding(false) }}
            onAdd={(title, repeat, dueDate, dueTime, taskTags, listId, details) => {
              // Held back by the warm-up, the sheet stays open with everything
              // typed still in it, so the rule can be changed instead (WARM-8).
              if (handleAddTask(title, repeat, dueDate, dueTime, taskTags, listId, details)) setAdding(false)
            }}
          />
        )}

        {/* A habit held back is said at the top of the window, above the add sheet
            (z-40) rather than under it: the sheet is left open with everything
            typed still in it, so the notice has to be readable over it (WARM-8). */}
        {warmUpOn && warmUp.notice !== null && (
          <div className="pointer-events-none fixed inset-x-0 top-[max(1rem,env(safe-area-inset-top))] z-50 flex justify-center px-4">
            <WarmUpNoticeToast progress={warmUp.notice} onDismiss={warmUp.dismissNotice} />
          </div>
        )}

        {/* What the screen has to say, stacked: above a phone's navigation bar — beside the Plus
            rather than under it — and at the foot of the window where there is no bar. */}
        <div
          className={`pointer-events-none fixed inset-x-0 ${ABOVE_PHONE_BAR} z-30 flex flex-col items-center gap-2 px-4 md:bottom-4 ${
            hasPlus ? 'pr-20 md:pr-4' : ''
          }`}
        >
          {storageProblem.problem !== null && (
            <StorageProblemNotice problem={storageProblem.problem} onDismiss={storageProblem.dismiss} />
          )}
          {syncNotice !== null && <SyncBadge notice={syncNotice} />}
          {runningTimerCategory !== null && runningTimer !== null && (
            <RunningTimerChip
              title={runningTimerCategory.name}
              startedAt={runningTimer.startedAt}
              clock={taskTimer.clock}
              openHint={GO_TO_CATEGORY}
              onOpen={() => {
                setView('balance')
                setRevealedCategory(runningTimerCategory.id)
              }}
              onStop={() => { taskTimer.stop(null) }}
            />
          )}
          {runningTimerTask !== null && runningTimer !== null && (
            <RunningTimerChip
              title={runningTimerTask.title}
              startedAt={runningTimer.startedAt}
              clock={taskTimer.clock}
              openHint={t({ en: 'Go to the task', uk: 'Перейти до завдання' })}
              onOpen={() => { revealTask(runningTimerTask, 'time') }}
              onStop={() => { taskTimer.stop(null) }}
            />
          )}
          {!noticesOnPage && taskTimer.goalNotice !== null && (
            <GoalNoticeToast
              title={taskTimer.goalNotice.title}
              onDismiss={taskTimer.dismissGoalNotice}
            />
          )}
          {!noticesOnPage && reminderTask !== null && reminderNotice !== null && (
            <ReminderToast
              title={reminderNotice.title}
              more={reminders.notices.length - 1}
              onOpen={() => { revealTask(reminderTask); reminders.dismiss() }}
              onDismiss={reminders.dismiss}
            />
          )}
          {!noticesOnPage && checkInOn && checkIn.notice !== null && view !== 'activity' && (
            <CheckInToast
              checkIn={checkIn.notice}
              onLog={() => {
                const asked = checkIn.notice
                if (asked !== null) openActivityLog(asked.slot)
              }}
              onDismiss={checkIn.dismiss}
            />
          )}
          {!noticesOnPage && nudgeOn && nudgeTask !== null && nudgeNotice !== null && (
            <NudgeToast
              title={nudgeNotice.title}
              quietHours={nudgeNotice.quietHours}
              onOpen={() => { revealTask(nudgeTask); nudge.dismiss() }}
              onDismiss={nudge.dismiss}
            />
          )}
          {!noticesOnPage && levelChange.change !== null && view !== 'level' && (
            <LevelToast
              from={levelChange.change.from}
              to={levelChange.change.to}
              onOpen={() => { setView('level'); levelChange.dismiss() }}
              onDismiss={levelChange.dismiss}
            />
          )}
          {undo.pending !== null && (
            // In the middle of the screen, not of the room beside the Plus: it gives back on the
            // right what the Plus takes, and keeps as clear of the left edge as of the Plus.
            <div className={hasPlus ? '-mr-16 max-w-[calc(100%-4rem)] md:mr-0 md:max-w-full' : 'max-w-full'}>
              <UndoToast pending={undo.pending} onUndo={handleUndo} onDismiss={undo.dismiss} />
            </div>
          )}
        </div>
      </main>
    </TagColorsContext>
    </HabitRestsContext>
    </GoalsContext>
    </FeaturesContext>
  )
}
