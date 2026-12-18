import {
  hasTag,
  isHabit,
  servesGoal,
  isInListOrNested,
  isDueTomorrow,
  isInPeriod,
  isInInbox,
  isTagName,
  lastDayOf,
  ROLLING_SPANS,
  sameTag,
  tomorrowDueDay,
  type CompletionSpan,
  type CompletionSpans,
  type Goal,
  type GoalId,
  type List,
  type ListId,
  type LocalDay,
  type Task,
  type TaskId,
} from '../core'
import type { TaskScope } from '../storage/taskRepository'
import { t } from './language'

/**
 * The screens the app has, and where another would be added.
 *
 * Most of them show tasks — the ones for today, tomorrow, this week and this
 * month, every task, the Inbox, one list's and the ones carrying a tag — and share everything
 * but which tasks they show, what a task added to them starts with, whether
 * their done tasks are divided by when they were finished and which of those
 * spans are folded away. Habits, the rewards pages, the level, More, Organize, Reflect,
 * the modes, the lists, the tags, the notes, the balance of time, the activity
 * log, the journal, the notifications, the trash and settings are screens of
 * their own.
 *
 * Rewards is six screens rather than one: how the points stand, and under it the
 * cases, the history, the prizes, the wishlist and the rules (RWD-19, RWD-30).
 * They are named `rewards/…`, which
 * is what their addresses read as and what marks them as belonging under Rewards.
 * Modes is five in the same way (MODE-1): the list of them, and a page for each
 * mode explaining what it does, named `modes/…`. Organize holds Tags and the
 * notes (UI-81), and Reflect the balance, the activity log and the journal
 * (UI-83); they keep their own names, being addressed long before either.
 * Settings is a list of its pages and a page for each thing there is to set,
 * named `settings/…` (UI-35).
 *
 * "View" is this file's word for a screen. What the owner calls a **list** is
 * somewhere tasks are filed (`../core/list`), which is a different thing: Today
 * and Week are views, Work and Home are lists.
 */
export type FixedView =
  | 'today'
  | 'tomorrow'
  | 'week'
  | 'month'
  | 'tasks'
  | 'inbox'
  | 'habits'
  | 'rewards'
  | 'rewards/cases'
  | 'rewards/history'
  | 'rewards/prizes'
  | 'rewards/wishlist'
  | 'rewards/rules'
  | 'level'
  | 'lists'
  | 'goals'
  | 'tags'
  | 'notes'
  | 'balance'
  | 'areas'
  | 'activity'
  | 'journal'
  | 'assistant'
  | 'more'
  | 'organize'
  | 'reflect'
  | 'modes'
  | 'modes/procrastination'
  | 'modes/warm-up'
  | 'modes/nudge'
  | 'modes/check-in'
  | 'notifications'
  | 'trash'
  | 'settings'
  | 'settings/account'
  | 'settings/today'
  | 'settings/features'
  | 'settings/appearance'
  | 'settings/contact'

/**
 * One list's tasks. There is one for every list there could be, so it is named
 * by the list rather than listed. Named by the list's **id**, not its name, so
 * renaming a list does not change its address, and no name has to be kept free
 * of slashes.
 */
export type OneListView = `list/${ListId}`

/**
 * The tasks carrying one tag. There is one for every tag there could be, so it
 * is named by the tag rather than listed; a tag name holds no slash, so the name
 * is never mistaken for anything else.
 */
export type TagView = `tag/${string}`

/**
 * The tasks serving one goal (GOAL-10). Named by the goal's **id**, as a list's
 * view is, so renaming a goal does not change its address.
 */
export type GoalView = `goal/${GoalId}`

export type View = FixedView | OneListView | TagView | GoalView

/** The views that show tasks: the box to add one and the rows. Only the period views have the rail beside them (UI-2). */
export type TaskView = Exclude<
  View,
  | 'habits'
  | RewardsView
  | 'level'
  | 'lists'
  | 'goals'
  | 'tags'
  | 'notes'
  | 'balance'
  | 'areas'
  | 'activity'
  | 'journal'
  | 'assistant'
  | 'more'
  | 'organize'
  | 'reflect'
  | ModesView
  | 'notifications'
  | 'trash'
  | SettingsView
>

/**
 * The pages under Rewards, in the order they are listed: Cases a cleared day
 * earns a key to, what was earned and spent, the prizes points buy again and
 * again, the wishlist they are saved up for, and what earns them (RWD-30).
 * Rewards itself is how the points stand, and heads them.
 *
 * Cases comes first of them, ahead of the history: a key nobody notices
 * earns nothing, and the one page here with something waiting on it should be
 * the one the eye reaches first (CHST-22).
 */
export const UNDER_REWARDS = [
  'rewards/cases',
  'rewards/history',
  'rewards/prizes',
  'rewards/wishlist',
  'rewards/rules',
] as const satisfies readonly FixedView[]

/** Rewards and the pages under it: the one section of the app that is more than a page. */
export type RewardsView = 'rewards' | (typeof UNDER_REWARDS)[number]

export function isRewardsView(view: View): view is RewardsView {
  return view === 'rewards' || (UNDER_REWARDS as readonly View[]).includes(view)
}

/**
 * The modes and what they do, in the order the Modes page lists them: the one
 * that picks a single task out of Today, the one that allows one more habit
 * with each of its thirty days, the one that speaks up when nothing is getting
 * done, and the one that asks every hour what was done (MODE-2). Each is a page of its own, so a mode can say what it
 * does rather than being a switch whose name has to carry the whole idea.
 */
export const UNDER_MODES = [
  'modes/procrastination',
  'modes/warm-up',
  'modes/nudge',
  'modes/check-in',
] as const satisfies readonly FixedView[]

/** One mode, as the view of its own page. */
export type ModeView = (typeof UNDER_MODES)[number]

/** Modes and the pages under it: the list of the modes, and each mode's own page. */
export type ModesView = 'modes' | ModeView

export function isModesView(view: View): view is ModesView {
  return view === 'modes' || (UNDER_MODES as readonly View[]).includes(view)
}

/**
 * The pages under Organize, in the order it lists them (UI-81): Tags and the
 * notes (NOTE-1). What files the work, kept apart from the work itself. Modes
 * was once here too, and is a section of its own now (MODE-1): what changes how
 * the work goes is not a way of filing it.
 */
export const UNDER_ORGANIZE = ['tags', 'notes'] as const satisfies readonly FixedView[]

/**
 * The pages under Reflect, in the order it lists them (UI-83): Balance, where
 * the time logged divides between work and rest (BAL-1), the areas of life,
 * where the tasks are drawn as a wheel of the areas they serve (AREA-1), the activity log,
 * where each hour of the day is written down (ACT-1), the journal, where
 * the day's good things are (JRN-1), and the assistant, which reads all of it
 * and suggests what to do next (AI-1). Looking back at the day, kept apart from
 * the work itself.
 */
export const UNDER_REFLECT = ['balance', 'areas', 'activity', 'journal', 'assistant'] as const satisfies readonly FixedView[]

/**
 * The pages under Settings, in the order it lists them (UI-35): the account and
 * its backup, what Today asks for first (LIST-30), which parts of the app are in
 * use (FEAT-1), how it looks, and how to write to the author (UI-87).
 */
export const UNDER_SETTINGS = [
  'settings/account',
  'settings/today',
  'settings/features',
  'settings/appearance',
  'settings/contact',
] as const satisfies readonly FixedView[]

/** One of the pages under Settings, as its own view. */
export type SettingsPageView = (typeof UNDER_SETTINGS)[number]

/** Settings and the pages under it: the list of them, and a page for each. */
export type SettingsView = 'settings' | SettingsPageView

export function isSettingsView(view: View): view is SettingsView {
  return view === 'settings' || (UNDER_SETTINGS as readonly View[]).includes(view)
}

/**
 * The pages More's own page lists — the ones a phone's bar has no tab for — in
 * the order the sidebar lists them (UI-30, UI-45): Lists (UI-34), Goals
 * (GOAL-19), the Level (LVL-10), Modes, with each mode's page under it (MODE-1), Organize,
 * with Tags and the notes under it (UI-81), Reflect, with Balance, the
 * activity log, the journal and the assistant under it (UI-83), Notifications,
 * with the notices waiting (NOTIF-1), and Settings (UI-35). The sidebar has an
 * entry for every one of them, and so none for More.
 */
export const ON_MORE = ['lists', 'goals', 'level', 'modes', 'organize', 'reflect', 'notifications', 'settings'] as const satisfies readonly FixedView[]

/**
 * The pages the More tab stands for while one of them is open — the ones on its
 * page (`ON_MORE`) the bar reaches from nowhere else, and so everything under
 * Goals, Modes and Organize too. Lists and Reflect are listed on More but left
 * out here: Tasks is the tab marked while Lists is open (UI-34), and Reflect has
 * a tab of its own (UI-88), so More standing for them too would mark two at
 * once. Adding a page to More's page is deciding both: whether it is listed
 * there, and whether it is reached only from there.
 */
export const UNDER_MORE = ['goals', 'level', 'modes', 'organize', 'notifications', 'settings'] as const satisfies readonly FixedView[]

/** The views named after a period, which a phone keeps behind a single tab. */
export type PeriodView = 'today' | 'tomorrow' | 'week' | 'month'

export const PERIOD_VIEWS: readonly PeriodView[] = ['today', 'tomorrow', 'week', 'month']

export function isTaskView(view: View): view is TaskView {
  return (
    view === 'tasks' || view === 'inbox' || isPeriodView(view) || isOneListView(view) || isTagView(view) || isGoalView(view)
  )
}

export function isPeriodView(view: View): view is PeriodView {
  return view === 'today' || view === 'tomorrow' || view === 'week' || view === 'month'
}

/**
 * Whether a view without the rail leaves its room empty, so the work is as wide
 * as on Today (UI-90): the other views that show tasks, and the Lists page,
 * which shares a strip with the lists and would widen it on the way through.
 */
export function keepsRailRoom(view: View): boolean {
  return view === 'lists' || (isTaskView(view) && !isPeriodView(view))
}

export function isOneListView(view: View): view is OneListView {
  return view.startsWith('list/')
}

export function isTagView(view: View): view is TagView {
  return view.startsWith('tag/')
}

export function isGoalView(view: View): view is GoalView {
  return view.startsWith('goal/')
}

export function oneListView(id: ListId): OneListView {
  return `list/${id}`
}

export function goalView(id: GoalId): GoalView {
  return `goal/${id}`
}

export function tagView(tag: string): TagView {
  return `tag/${tag}`
}

/**
 * Whether being on `view` is being somewhere under `menu` in the navigation: on
 * it, or on one of the screens opened from it — a list or the Inbox under Lists,
 * a tag's tasks under Tags, a goal's under Goals, the history, the wishlist and the rules under
 * Rewards, each mode's page under Modes, Tags, the notes and a tag's tasks
 * under Organize, Balance, the activity log and the journal under Reflect, and
 * Goals, Modes, Organize, Settings, whatever is under them and Notifications under More.
 */
export function isUnder(view: View, menu: View): boolean {
  if (view === menu) return true
  if (menu === 'lists') return isOneListView(view) || view === 'inbox'
  if (menu === 'tags') return isTagView(view)
  if (menu === 'goals') return isGoalView(view)
  if (menu === 'rewards') return isRewardsView(view)
  if (menu === 'modes') return isModesView(view)
  if (menu === 'organize') return (UNDER_ORGANIZE as readonly View[]).includes(view) || isTagView(view)
  if (menu === 'reflect') return (UNDER_REFLECT as readonly View[]).includes(view)
  if (menu === 'settings') return isSettingsView(view)
  if (menu === 'more') {
    return (
      (UNDER_MORE as readonly View[]).includes(view) ||
      isUnder(view, 'goals') ||
      isUnder(view, 'modes') ||
      isUnder(view, 'organize') ||
      isUnder(view, 'settings')
    )
  }
  return false
}

/**
 * The parts of the app that are more than a page: an entry in the sidebar with
 * pages under it (UI-30), and a strip across the top of each of those pages to
 * step between them (UI-84).
 */
export type SectionView = 'lists' | 'rewards' | 'modes' | 'organize' | 'reflect' | 'settings'

/**
 * The section whose strip `view` is drawn under (UI-84): the one it heads, or
 * the one it is a page directly under — the Inbox and each list under Lists,
 * the rewards pages under Rewards, each mode under Modes, Tags and the notes
 * under Organize, Balance, the activity log and the journal under Reflect, and
 * each page of Settings under it. A
 * tag's tasks are a step further down, under Tags, and have none; nor has a
 * page of no section.
 */
export function sectionOf(view: View): SectionView | null {
  if (view === 'lists' || view === 'inbox' || isOneListView(view)) return 'lists'
  if (isRewardsView(view)) return 'rewards'
  if (isModesView(view)) return 'modes'
  if (view === 'organize' || (UNDER_ORGANIZE as readonly View[]).includes(view)) return 'organize'
  if (view === 'reflect' || (UNDER_REFLECT as readonly View[]).includes(view)) return 'reflect'
  if (isSettingsView(view)) return 'settings'
  return null
}

/**
 * The page linked atop `view` to go back to (UI-85): Goals above a goal's tasks
 * and Tags above a tag's — the pages a step below a section's that have no strip
 * of their own (UI-84), opened from a page listing them. Null elsewhere: a
 * section's pages step between themselves on the strip, and a page of no section
 * is reached from the bar or the sidebar.
 */
export function upLinkOf(view: View): View | null {
  return isGoalView(view) || isTagView(view) ? parentView(view) : null
}

/**
 * The view one level above `view`, or null at the top (UI-37). The views make a
 * tree whose top is the bar's tabs — the periods, Tasks, Habits, Rewards, More
 * and Reflect (UI-32). Under Tasks are Lists and the Trash, its two buttons (UI-34);
 * under Lists the Inbox and each list; under Rewards its five pages (RWD-19);
 * under More Goals, the Level, Modes, Organize, Notifications and Settings (UI-45); under
 * Goals each goal's tasks (GOAL-10); under Modes each mode's page (MODE-7); under
 * Organize Tags and the notes (UI-81); under Reflect Balance, the activity log, the
 * journal and the assistant (UI-83); under Settings its pages (UI-35); and under Tags each tag's tasks. This is what the back button climbs,
 * so a page is left the way it was reached rather than the way it happened to
 * be arrived at.
 */
export function parentView(view: View): View | null {
  if (isOneListView(view) || view === 'inbox') return 'lists'
  if (isTagView(view)) return 'tags'
  if (isGoalView(view)) return 'goals'
  if (view === 'lists' || view === 'trash') return 'tasks'
  if ((UNDER_MORE as readonly View[]).includes(view)) return 'more'
  if ((UNDER_ORGANIZE as readonly View[]).includes(view)) return 'organize'
  if ((UNDER_REFLECT as readonly View[]).includes(view)) return 'reflect'
  if ((UNDER_REWARDS as readonly View[]).includes(view)) return 'rewards'
  if ((UNDER_MODES as readonly View[]).includes(view)) return 'modes'
  if ((UNDER_SETTINGS as readonly View[]).includes(view)) return 'settings'
  return null
}

/** The view at the top of `view`'s branch: itself when nothing is above it. */
export function rootView(view: View): View {
  let root = view
  for (let above = parentView(root); above !== null; above = parentView(root)) root = above
  return root
}

/** The list one list's view is of. */
export function viewListId(view: OneListView): ListId {
  return view.slice('list/'.length)
}

/** The goal a goal's view is of. */
export function viewGoalId(view: GoalView): GoalId {
  return view.slice('goal/'.length)
}

/** The tag a tag's view is of. */
export function viewTag(view: TagView): string {
  return view.slice('tag/'.length)
}

/**
 * Whether a live task is one the view shows. Today, Week and Month are named
 * after the periods the progress bars count, and each shows its own; Tomorrow
 * shows what is due tomorrow and nothing gathered up from before; a list's
 * view shows what is filed under it or under a list inside it (LST-41), the Inbox what is filed nowhere, a
 * tag's the tasks carrying it, whatever case it is named in, and a goal's the
 * tasks serving it.
 *
 * `lists` is every list there is, which the Inbox needs: a task naming a list
 * that has gone is in the Inbox, so nothing is out of reach of every view at once.
 */
export function showsTask(view: TaskView, task: Task, now: Date, lists: readonly List[]): boolean {
  if (view === 'tasks') return true
  if (view === 'inbox') return isInInbox(task, lists)
  if (isOneListView(view)) return isInListOrNested(task, viewListId(view), lists)
  if (isTagView(view)) return hasTag(task, viewTag(view))
  if (isGoalView(view)) return servesGoal(task, viewGoalId(view))
  if (view === 'tomorrow') return isDueTomorrow(task, now)
  return isInPeriod(task, view, now)
}

/**
 * What going to a task from elsewhere opens (TIME-20): the task, as a tap on it
 * would, or its time as well — what the running timer's chip is about.
 */
export type RevealPart = 'task' | 'time'

/** A task being gone to from elsewhere (TIME-20), and what of it opens. */
export interface Reveal {
  readonly taskId: TaskId
  readonly part: RevealPart
}

/**
 * Where to go to see a live task: the view already open when it shows the
 * task — Habits does for a habit — or else Today when Today shows it, or else
 * Tasks, which shows every task there is.
 */
export function viewShowingTask(task: Task, current: View, now: Date, lists: readonly List[]): View {
  const shownHere = isTaskView(current) ? showsTask(current, task, now, lists) : current === 'habits' && isHabit(task)
  if (shownHere) return current
  return showsTask('today', task, now, lists) ? 'today' : 'tasks'
}

/**
 * A list's spans — the Inbox's, one list's, one tag's or one goal's: today's work apart,
 * then the week and the month back from it. Yesterday is part of the week here
 * rather than a span of its own.
 */
const LIST_SPANS: CompletionSpans = ['today', 'last7Days', 'last30Days']

/** Everything a list has done before today. */
const LIST_FOLDED: readonly CompletionSpan[] = ['last7Days', 'last30Days', 'earlier']

/** Everything done before today, on Tasks. */
const TASKS_FOLDED: readonly CompletionSpan[] = ['yesterday', 'last7Days', 'last30Days', 'earlier']

const NONE_FOLDED: readonly CompletionSpan[] = []

/** The views that are a list of tasks kept together, rather than a period's: the Inbox, a list's, a tag's and a goal's. */
function isListLike(view: TaskView): boolean {
  return view === 'inbox' || isOneListView(view) || isTagView(view) || isGoalView(view)
}

/**
 * How the view divides its done tasks by when they were finished, or null for
 * one run of them. Tasks holds every done task there is, however long ago, and
 * one run of them would bury today's work under last month's, so it counts back
 * in rolling windows. The Inbox, a list and a tag keep today's work apart from
 * the week's and the month's. Today, Tomorrow, Week and Month keep one run,
 * being one period's work already.
 */
export function doneSpans(view: TaskView): CompletionSpans | null {
  if (view === 'tasks') return ROLLING_SPANS
  if (isListLike(view)) return LIST_SPANS
  return null
}

/**
 * Whether the view keeps a done repeating task in its place, ticked, rather than
 * with the done work (TASK-80): the Inbox and a list do, being where the owner
 * arranges what comes round again.
 */
export function repeatsStay(view: TaskView): boolean {
  return view === 'inbox' || isOneListView(view)
}

/**
 * The spans of done work the view draws folded away behind their headings until
 * one is opened: everywhere it divides them, all of it bar today's (TASK-72,
 * TASK-73), so a list shows what was done today and says what was done before —
 * and what was done long before is not loaded until it is asked for (TASK-74).
 */
export function foldedSpans(view: TaskView): readonly CompletionSpan[] {
  if (view === 'tasks') return TASKS_FOLDED
  if (isListLike(view)) return LIST_FOLDED
  return NONE_FOLDED
}

/**
 * The tasks a view's done spans are drawn from, as the server counts them, to
 * ask whether any of them is history not loaded yet (STORE-55): every task on
 * Tasks, the ones in no list for the Inbox, a list's own, a tag's — spelled as
 * the tag is kept, `known` being every tag there is — and a goal's. Null for a
 * view with no spans to fold.
 */
export function historyScope(view: TaskView, known: readonly string[] = []): TaskScope | null {
  if (view === 'tasks') return { kind: 'all' }
  if (view === 'inbox') return { kind: 'list', listId: null }
  if (isOneListView(view)) return { kind: 'list', listId: viewListId(view) }
  if (isTagView(view)) {
    const tag = viewTag(view)
    return { kind: 'tag', tag: known.find((name) => sameTag(name, tag)) ?? tag }
  }
  if (isGoalView(view)) return { kind: 'goal', goalId: viewGoalId(view) }
  return null
}

/** The day a task added to the view starts on: tomorrow on Tomorrow, else the last day of its period, if it has one. */
export function newTaskDueDay(view: TaskView, now: Date): LocalDay | null {
  if (view === 'tomorrow') return tomorrowDueDay(now)
  return isPeriodView(view) ? lastDayOf(view, now) : null
}

/** The tags a task added to the view starts with: a tag's view gives it its tag. */
export function newTaskTags(view: TaskView): readonly string[] {
  return isTagView(view) ? [viewTag(view)] : []
}

/**
 * The list a task added to the view is filed under: a list's view files it
 * there. Everywhere else — the Inbox included — it starts in no list.
 */
export function newTaskListId(view: TaskView): ListId | null {
  return isOneListView(view) ? viewListId(view) : null
}

/** The goal a task added to the view serves: a goal's view links it there (GOAL-11). Everywhere else, none. */
export function newTaskGoalId(view: TaskView): GoalId | null {
  return isGoalView(view) ? viewGoalId(view) : null
}

export const VIEW_LABELS: Record<FixedView, string> = {
  today: t({ en: 'Today', uk: 'Сьогодні' }),
  tomorrow: t({ en: 'Tomorrow', uk: 'Завтра' }),
  week: t({ en: 'Week', uk: 'Тиждень' }),
  month: t({ en: 'Month', uk: 'Місяць' }),
  tasks: t({ en: 'Tasks', uk: 'Завдання' }),
  inbox: t({ en: 'Inbox', uk: 'Вхідні' }),
  habits: t({ en: 'Habits', uk: 'Звички' }),
  rewards: t({ en: 'Rewards', uk: 'Нагороди' }),
  'rewards/cases': t({ en: 'Cases', uk: 'Кейси' }),
  'rewards/history': t({ en: 'History', uk: 'Історія' }),
  'rewards/prizes': t({ en: 'Prizes', uk: 'Призи' }),
  'rewards/wishlist': t({ en: 'Wishlist', uk: 'Список бажань' }),
  'rewards/rules': t({ en: 'Rules', uk: 'Правила' }),
  level: t({ en: 'Level', uk: 'Рівень' }),
  lists: t({ en: 'Lists', uk: 'Списки' }),
  goals: t({ en: 'Goals', uk: 'Цілі' }),
  tags: t({ en: 'Tags', uk: 'Теги' }),
  notes: t({ en: 'Notes', uk: 'Нотатки' }),
  balance: t({ en: 'Balance', uk: 'Баланс' }),
  areas: t({ en: 'Areas of life', uk: 'Сфери життя' }),
  activity: t({ en: 'Activity log', uk: 'Журнал активності' }),
  journal: t({ en: 'Journal', uk: 'Щоденник' }),
  assistant: t({ en: 'Assistant', uk: 'Асистент' }),
  more: t({ en: 'More', uk: 'Більше' }),
  organize: t({ en: 'Organize', uk: 'Організація' }),
  reflect: t({ en: 'Reflect', uk: 'Рефлексія' }),
  modes: t({ en: 'Modes', uk: 'Режими' }),
  'modes/procrastination': t({ en: 'Procrastination', uk: 'Прокрастинація' }),
  'modes/warm-up': t({ en: 'Warm-up', uk: 'Розминка' }),
  'modes/nudge': t({ en: 'Nudge', uk: 'Поштовх' }),
  'modes/check-in': t({ en: 'Check-in', uk: 'Чек-ін' }),
  notifications: t({ en: 'Notifications', uk: 'Сповіщення' }),
  trash: t({ en: 'Trash', uk: 'Кошик' }),
  settings: t({ en: 'Settings', uk: 'Налаштування' }),
  'settings/account': t({ en: 'Account', uk: 'Акаунт' }),
  // Not 'Today' alone, which a pinned tab could not tell from the page of the day.
  'settings/today': t({ en: 'Today’s blocks', uk: 'Блоки «Сьогодні»' }),
  'settings/features': t({ en: 'Features', uk: 'Функції' }),
  'settings/appearance': t({ en: 'Appearance', uk: 'Вигляд' }),
  'settings/contact': t({ en: 'Contact', uk: 'Контакт' }),
}

/**
 * What a view is called: its name, for a tag's view the tag, and for a list's
 * the list's name — which only the lists themselves can say, so a view of a
 * list not among them is named as the Inbox it shows as. A goal's is the goal's
 * name, which only the goals can say, and Goals for one not among them.
 */
export function viewLabel(view: View, lists: readonly List[] = [], goals: readonly Goal[] = []): string {
  if (isTagView(view)) return viewTag(view)
  if (isOneListView(view)) {
    const id = viewListId(view)
    return lists.find((list) => list.id === id)?.name ?? VIEW_LABELS.inbox
  }
  if (isGoalView(view)) {
    const id = viewGoalId(view)
    return goals.find((goal) => goal.id === id)?.name ?? VIEW_LABELS.goals
  }
  return VIEW_LABELS[view]
}

/** The view the app opens on when the address names none. */
export const DEFAULT_VIEW: View = 'today'

function isFixedView(name: string): name is FixedView {
  return Object.hasOwn(VIEW_LABELS, name)
}

/**
 * Where a view lives in the address — `#/week`, `#/list/8f3…`, `#/goal/2c9…`, `#/tag/work` — so
 * a reload, a bookmark or the back button lands on it. After the `#`, so any
 * host serves it as the one page the app is. A tag is escaped, being whatever
 * was typed; a list's or a goal's id needs no escaping, being a UUID.
 */
export function viewHash(view: View): string {
  return isTagView(view) ? `#/tag/${encodeURIComponent(viewTag(view))}` : `#/${view}`
}

/** The view an address's hash names, or null when it names none. */
export function viewFromHash(hash: string): View | null {
  const name = hash.replace(/^#\/?/, '')
  // Cases was addressed as the chest. A bookmark from then still opens it.
  if (name === 'rewards/chest') return 'rewards/cases'
  if (isFixedView(name)) return name

  if (name.startsWith('list/')) {
    const id = decoded(name.slice('list/'.length))
    return id !== null && id !== '' ? oneListView(id) : null
  }

  if (name.startsWith('goal/')) {
    const id = decoded(name.slice('goal/'.length))
    return id !== null && id !== '' ? goalView(id) : null
  }

  if (!name.startsWith('tag/')) return null

  const tag = decoded(name.slice('tag/'.length))
  return tag !== null && isTagName(tag) ? tagView(tag) : null
}

/** An escaped part of an address, or null when it was escaped wrongly. */
function decoded(part: string): string | null {
  try {
    return decodeURIComponent(part)
  } catch {
    return null
  }
}

/** What each view says when it has nothing in it. */
export function emptyMessage(view: TaskView, lists: readonly List[] = [], goals: readonly Goal[] = []): string {
  switch (view) {
    case 'today':
      return t({ en: 'A fresh day. Add a task to get going.', uk: 'Новий день. Додайте завдання, щоб почати.' })
    case 'tomorrow':
      return t({ en: 'Nothing due tomorrow yet. Add a task to plan it.', uk: 'На завтра ще нічого немає. Додайте завдання, щоб спланувати день.' })
    case 'week':
      return t({ en: 'Nothing due this week yet. Add a task to plan it.', uk: 'На цей тиждень ще нічого немає. Додайте завдання, щоб спланувати його.' })
    case 'month':
      return t({ en: 'Nothing due this month yet. Add a task to plan it.', uk: 'На цей місяць ще нічого немає. Додайте завдання, щоб спланувати його.' })
    case 'tasks':
      return t({ en: 'Start small: add your first task.', uk: 'Почніть з малого: додайте перше завдання.' })
    case 'inbox':
      return t({ en: 'Nothing unfiled. Add a task, or find one in a list.', uk: 'Тут порожньо. Додайте завдання або знайдіть його в списку.' })
    default:
      if (isGoalView(view)) {
        const goal = viewLabel(view, lists, goals)
        return t({ en: `Nothing serves ${goal} yet. Add a task to move it forward.`, uk: `Для цілі «${goal}» ще немає завдань. Додайте завдання, щоб просунутися.` })
      }
      if (isOneListView(view)) {
        const list = viewLabel(view, lists)
        return t({ en: `Nothing in ${list} yet. Add a task to put it there.`, uk: `У «${list}» ще нічого немає. Додайте завдання, щоб покласти його туди.` })
      }
      return t({ en: `Nothing tagged ${viewTag(view)} yet. Add a task to tag it.`, uk: `З тегом ${viewTag(view)} ще нічого немає. Додайте завдання з цим тегом.` })
  }
}

/** What each view says once everything in it is done. */
export function allDoneMessage(view: TaskView, lists: readonly List[] = [], goals: readonly Goal[] = []): string {
  switch (view) {
    case 'today':
      return t({ en: 'Everything for today is done. Great work!', uk: 'На сьогодні все виконано. Чудова робота!' })
    case 'tomorrow':
      return t({ en: 'Everything for tomorrow is done already. Great work!', uk: 'На завтра вже все виконано. Чудова робота!' })
    case 'week':
      return t({ en: 'Everything for this week is done. Great work!', uk: 'На цей тиждень усе виконано. Чудова робота!' })
    case 'month':
      return t({ en: 'Everything for this month is done. Great work!', uk: 'На цей місяць усе виконано. Чудова робота!' })
    case 'tasks':
      return t({ en: 'Every task is done. Great work!', uk: 'Усі завдання виконано. Чудова робота!' })
    case 'inbox':
      return t({ en: 'The Inbox is clear. Great work!', uk: 'Вхідні порожні. Чудова робота!' })
    default:
      if (isGoalView(view)) {
        const goal = viewLabel(view, lists, goals)
        return t({ en: `Every task for ${goal} is done. Goal reached!`, uk: `Усі завдання для цілі «${goal}» виконано. Мети досягнуто!` })
      }
      if (isOneListView(view)) {
        const list = viewLabel(view, lists)
        return t({ en: `Everything in ${list} is done. Great work!`, uk: `У «${list}» усе виконано. Чудова робота!` })
      }
      return t({ en: `Everything tagged ${viewTag(view)} is done. Great work!`, uk: `Усе з тегом ${viewTag(view)} виконано. Чудова робота!` })
  }
}
