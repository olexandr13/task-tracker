import { describe, expect, it } from 'vitest'
import { appendList, createGoal, createList, createTask, linkToGoal, moveToList, nestList, setDueDate, toLocalDay } from '../core'
import {
  allDoneMessage,
  doneSpans,
  emptyMessage,
  foldedSpans,
  repeatsStay,
  goalView,
  historyScope,
  isTaskView,
  isUnder,
  keepsRailRoom,
  newTaskDueDay,
  newTaskGoalId,
  oneListView,
  parentView,
  rootView,
  sectionOf,
  showsTask,
  tagView,
  UNDER_SETTINGS,
  upLinkOf,
  viewLabel,
  viewShowingTask,
} from './view'

/* Which view a task is gone to on, which view is above which, and how each draws its
   done tasks. TIME ids refer to wiki/time-goals.md, UI ids to wiki/interface.md, TASK
   ids to wiki/tasks.md, STORE ids to wiki/storage.md, LIST ids to wiki/views.md. */

const NOW = new Date(2026, 8, 16, 9, 0)
const TODAY = toLocalDay(NOW)

describe('parentView', () => {
  it('puts the bar\'s tabs at the top (UI-37, UI-32)', () => {
    for (const view of ['today', 'tomorrow', 'week', 'month', 'tasks', 'habits', 'rewards', 'more', 'reflect'] as const) {
      expect(parentView(view)).toBeNull()
      expect(rootView(view)).toBe(view)
    }
  })

  it('puts Lists and the Trash under Tasks, and the Inbox and each list under Lists (UI-34, UI-43)', () => {
    expect(parentView('lists')).toBe('tasks')
    expect(parentView('trash')).toBe('tasks')
    expect(parentView('inbox')).toBe('lists')
    expect(parentView(oneListView('6f1b2c3d-0f3a-4a1b-9c2e-8d7f6a5b4c3d'))).toBe('lists')
    expect(rootView(oneListView('6f1b2c3d-0f3a-4a1b-9c2e-8d7f6a5b4c3d'))).toBe('tasks')
  })

  it('puts the rewards pages under Rewards (RWD-19)', () => {
    for (const view of ['rewards/history', 'rewards/prizes', 'rewards/wishlist', 'rewards/rules'] as const) {
      expect(parentView(view)).toBe('rewards')
    }
  })

  it('puts Modes, Organize and Settings under More, Tags and the notes under Organize, Balance, the activity log, the journal and the assistant under Reflect, a tag\'s tasks under Tags and a mode\'s page under Modes (UI-45, UI-81, UI-83, UI-88, MODE-1, MODE-7, NOTE-1, BAL-1)', () => {
    expect(parentView('modes')).toBe('more')
    expect(parentView('organize')).toBe('more')
    expect(parentView('settings')).toBe('more')
    for (const page of UNDER_SETTINGS) expect(parentView(page)).toBe('settings')
    expect(parentView('journal')).toBe('reflect')
    expect(parentView('balance')).toBe('reflect')
    expect(parentView('activity')).toBe('reflect')
    expect(parentView('assistant')).toBe('reflect')
    expect(rootView('journal')).toBe('reflect')
    expect(parentView('tags')).toBe('organize')
    expect(parentView('notes')).toBe('organize')
    expect(parentView('modes/check-in')).toBe('modes')
    expect(parentView(tagView('work'))).toBe('tags')
    expect(parentView('modes/procrastination')).toBe('modes')
    expect(parentView('modes/warm-up')).toBe('modes')
    expect(rootView(tagView('work'))).toBe('more')
    expect(rootView('modes/warm-up')).toBe('more')
    expect(rootView('notes')).toBe('more')
  })
})

describe('isUnder', () => {
  it('holds Tags, a tag\'s tasks and the notes under Organize, and not Modes (UI-81, MODE-1)', () => {
    for (const view of ['organize', 'tags', tagView('work'), 'notes'] as const) {
      expect(isUnder(view, 'organize')).toBe(true)
    }
    for (const view of ['modes', 'modes/nudge', 'balance', 'journal', 'more', 'lists', 'rewards'] as const) {
      expect(isUnder(view, 'organize')).toBe(false)
    }
  })

  it('holds each mode\'s page under Modes (MODE-7)', () => {
    for (const view of ['modes', 'modes/procrastination', 'modes/check-in'] as const) {
      expect(isUnder(view, 'modes')).toBe(true)
    }
    expect(isUnder('organize', 'modes')).toBe(false)
  })

  it('holds Balance, the activity log and the journal under Reflect (UI-83)', () => {
    for (const view of ['reflect', 'balance', 'activity', 'journal'] as const) {
      expect(isUnder(view, 'reflect')).toBe(true)
    }
    for (const view of ['organize', 'notes', 'more', 'notifications'] as const) {
      expect(isUnder(view, 'reflect')).toBe(false)
    }
  })

  it('holds Modes, Organize, Settings and everything under them under More, and not Lists or Reflect (UI-45, UI-34, UI-88)', () => {
    for (const view of ['more', 'modes', 'modes/warm-up', 'organize', 'tags', tagView('work'), 'notes', 'settings', 'settings/today'] as const) {
      expect(isUnder(view, 'more')).toBe(true)
    }
    for (const view of ['lists', 'reflect', 'balance', 'activity', 'journal', 'assistant'] as const) {
      expect(isUnder(view, 'more')).toBe(false)
    }
  })
})

describe('sectionOf (UI-84)', () => {
  it('puts each section\'s own page and the pages directly under it in that section', () => {
    const work = createList('Work', NOW)

    for (const view of ['lists', 'inbox', oneListView(work.id)] as const) expect(sectionOf(view)).toBe('lists')
    for (const view of ['rewards', 'rewards/cases', 'rewards/rules'] as const) expect(sectionOf(view)).toBe('rewards')
    expect(sectionOf('modes')).toBe('modes')
    expect(sectionOf('modes/warm-up')).toBe('modes')
    expect(sectionOf('organize')).toBe('organize')
    expect(sectionOf('tags')).toBe('organize')
    expect(sectionOf('notes')).toBe('organize')
    expect(sectionOf('reflect')).toBe('reflect')
    expect(sectionOf('journal')).toBe('reflect')
  })

  it('leaves out a tag\'s tasks, a step further down, and every page of no section', () => {
    for (const view of [tagView('work'), 'today', 'tasks', 'habits', 'level', 'more', 'notifications', 'trash'] as const) {
      expect(sectionOf(view)).toBeNull()
    }
  })
})

describe('upLinkOf (UI-85)', () => {
  it('links a goal\'s tasks back to Goals and a tag\'s back to Tags', () => {
    expect(upLinkOf(goalView(createGoal('Get fit', NOW).id))).toBe('goals')
    expect(upLinkOf(tagView('work'))).toBe('tags')
  })

  it('links nothing above a page with a strip, or of no section', () => {
    const work = createList('Work', NOW)

    for (const view of ['inbox', oneListView(work.id), 'rewards/cases', 'modes/nudge', 'tags', 'journal', 'goals', 'today', 'tasks', 'more', 'settings'] as const) {
      expect(upLinkOf(view)).toBeNull()
    }
  })
})

describe('viewShowingTask', () => {
  it('stays on the view open when it shows the task (TIME-20)', () => {
    const work = createList('Work', NOW)
    const task = moveToList(setDueDate(createTask('report', null, NOW), TODAY), work.id)

    expect(viewShowingTask(task, 'week', NOW, [work])).toBe('week')
    expect(viewShowingTask(task, oneListView(work.id), NOW, [work])).toBe(oneListView(work.id))
  })

  it('stays on Habits for a habit, and leaves it for any other task (TIME-20)', () => {
    const habit = createTask('stretch', { kind: 'daily' }, NOW)
    const task = setDueDate(createTask('report', null, NOW), TODAY)

    expect(viewShowingTask(habit, 'habits', NOW, [])).toBe('habits')
    expect(viewShowingTask(task, 'habits', NOW, [])).toBe('today')
  })

  it('goes to Today when the task is due today and the view open does not show it (TIME-20)', () => {
    const task = setDueDate(createTask('report', null, NOW), TODAY)

    expect(viewShowingTask(task, tagView('home'), NOW, [])).toBe('today')
    expect(viewShowingTask(task, 'settings', NOW, [])).toBe('today')
  })

  it('goes to Tasks for a task due another day (TIME-20)', () => {
    const later = setDueDate(createTask('report', null, NOW), '2026-10-30')

    expect(viewShowingTask(later, 'today', NOW, [])).toBe('tasks')
  })

  it('goes to Tasks for a task with no day, which Today leaves out (TIME-20, LIST-5)', () => {
    const undated = createTask('someday', null, NOW)

    expect(viewShowingTask(undated, 'rewards', NOW, [])).toBe('tasks')
  })
})

describe('doneSpans and foldedSpans', () => {
  const work = oneListView('6f1b2c3d-0f3a-4a1b-9c2e-8d7f6a5b4c3d')

  it('divides the done on Tasks by rolling windows, folding all but today\'s (TASK-56, TASK-73)', () => {
    expect(doneSpans('tasks')).toEqual(['today', 'yesterday', 'last7Days', 'last30Days'])
    expect(foldedSpans('tasks')).toEqual(['yesterday', 'last7Days', 'last30Days', 'earlier'])
  })

  it('shows a list\'s done work of today and folds the week\'s, the month\'s and earlier (TASK-72)', () => {
    for (const view of ['inbox', work, tagView('work')] as const) {
      expect(doneSpans(view)).toEqual(['today', 'last7Days', 'last30Days'])
      expect(foldedSpans(view)).toEqual(['last7Days', 'last30Days', 'earlier'])
    }
  })

  it('keeps done repeating tasks in place in the Inbox and a list, and nowhere else (TASK-80)', () => {
    for (const view of ['inbox', work] as const) expect(repeatsStay(view)).toBe(true)
    for (const view of ['today', 'tomorrow', 'week', 'month', 'tasks', tagView('work')] as const) {
      expect(repeatsStay(view)).toBe(false)
    }
  })

  it('keeps one open run of done tasks on Today, Tomorrow, Week and Month (TASK-69)', () => {
    for (const view of ['today', 'tomorrow', 'week', 'month'] as const) {
      expect(doneSpans(view)).toBeNull()
      expect(foldedSpans(view)).toEqual([])
    }
  })
})

describe('Tomorrow', () => {
  it('shows what is due tomorrow, and nothing gathered up from before (LIST-22)', () => {
    const tomorrow = setDueDate(createTask('call the bank', null, NOW), '2026-09-17')
    const today = setDueDate(createTask('report', null, NOW), TODAY)
    const undated = createTask('someday', null, NOW)

    expect(showsTask('tomorrow', tomorrow, NOW, [])).toBe(true)
    expect(showsTask('tomorrow', today, NOW, [])).toBe(false)
    expect(showsTask('tomorrow', undated, NOW, [])).toBe(false)
    expect(showsTask('week', undated, NOW, [])).toBe(true)
  })

  it('gives a task added there tomorrow as its day (LIST-25)', () => {
    expect(newTaskDueDay('tomorrow', NOW)).toBe('2026-09-17')
    expect(newTaskDueDay('today', NOW)).toBe(TODAY)
  })
})

describe('historyScope', () => {
  it('asks after every task on Tasks, and the tasks in no list for the Inbox (STORE-55)', () => {
    expect(historyScope('tasks')).toEqual({ kind: 'all' })
    expect(historyScope('inbox')).toEqual({ kind: 'list', listId: null })
  })

  it('asks after a list\'s tasks, and a tag\'s as the tag is kept (STORE-55)', () => {
    expect(historyScope(oneListView('6f1b2c3d-0f3a-4a1b-9c2e-8d7f6a5b4c3d'))).toEqual({
      kind: 'list',
      listId: '6f1b2c3d-0f3a-4a1b-9c2e-8d7f6a5b4c3d',
    })
    expect(historyScope(tagView('work'), ['Errands', 'Work'])).toEqual({ kind: 'tag', tag: 'Work' })
  })

  it('asks nothing of a period\'s view, which folds no spans (STORE-55)', () => {
    expect(historyScope('today')).toBeNull()
  })
})

describe('the rail\'s room (UI-90)', () => {
  it('is kept empty beside the other pages of tasks and the Lists page', () => {
    for (const view of ['tasks', 'inbox', 'lists', oneListView('a'), tagView('home'), goalView('b')] as const) {
      expect(keepsRailRoom(view)).toBe(true)
    }
  })

  it('is not kept where the rail itself is, nor on pages of something else', () => {
    for (const view of ['today', 'tomorrow', 'week', 'month', 'habits', 'rewards', 'balance', 'trash'] as const) {
      expect(keepsRailRoom(view)).toBe(false)
    }
  })
})

describe('a goal\'s view', () => {
  const FIT_ID = '0b9e2f4a-6c1d-4e8b-a7f3-2d5c9e1b4a6f'
  const fit = { ...createGoal('Get fit', NOW), id: FIT_ID }
  const view = goalView(FIT_ID)

  it('shows the live tasks serving the goal, and only those (GOAL-10)', () => {
    expect(isTaskView(view)).toBe(true)
    expect(showsTask(view, linkToGoal(createTask('Go for a run'), FIT_ID), NOW, [])).toBe(true)
    expect(showsTask(view, createTask('Buy milk'), NOW, [])).toBe(false)
  })

  it('sits under Goals, which sits under More on a phone (GOAL-10, GOAL-19)', () => {
    expect(parentView(view)).toBe('goals')
    expect(parentView('goals')).toBe('more')
    expect(isUnder(view, 'goals')).toBe(true)
    expect(isUnder(view, 'more')).toBe(true)
    expect(isUnder('goals', 'more')).toBe(true)
    expect(sectionOf(view)).toBeNull()
  })

  it('links a task added there to the goal, with no day (GOAL-11)', () => {
    expect(newTaskGoalId(view)).toBe(FIT_ID)
    expect(newTaskGoalId('inbox')).toBeNull()
    expect(newTaskDueDay(view, NOW)).toBeNull()
  })

  it('divides its done work as a list does, and asks after the goal\'s history (GOAL-10, STORE-55)', () => {
    expect(foldedSpans(view)).toEqual(foldedSpans(oneListView('work')))
    expect(doneSpans(view)).toEqual(doneSpans('inbox'))
    expect(historyScope(view)).toEqual({ kind: 'goal', goalId: FIT_ID })
  })

  it('is named after the goal, and as Goals for one not there (GOAL-6)', () => {
    expect(viewLabel(view, [], [fit])).toBe('Get fit')
    expect(viewLabel(view)).toBe('Goals')
    expect(emptyMessage(view, [], [fit])).toBe('Nothing serves Get fit yet. Add a task to move it forward.')
    expect(allDoneMessage(view, [], [fit])).toBe('Every task for Get fit is done. Goal reached!')
  })
})

describe('a list holding others', () => {
  it('shows in its view the tasks of the lists inside it, and they theirs alone (LST-41)', () => {
    const [work, clients] = appendList(appendList([], createList('Work')), createList('Clients'))
    const lists = nestList([work, clients], clients.id, work.id)
    const call = moveToList(createTask('Call Acme'), clients.id)
    const ship = moveToList(createTask('Ship it'), work.id)
    const now = new Date()

    expect(showsTask(oneListView(work.id), call, now, lists)).toBe(true)
    expect(showsTask(oneListView(work.id), ship, now, lists)).toBe(true)
    expect(showsTask(oneListView(clients.id), ship, now, lists)).toBe(false)
    expect(showsTask('inbox', call, now, lists)).toBe(false)
  })
})
