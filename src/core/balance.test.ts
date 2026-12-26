import { describe, expect, it } from 'vitest'
import {
  appendCategory,
  balanceByDay,
  balanceCompletions,
  balanceSessions,
  balanceShares,
  balanceTotals,
  bindTag,
  chosenCategoryTags,
  completionsByDay,
  completionTotals,
  createCategory,
  filterableCategories,
  findCategory,
  InvalidCategoryError,
  isCategoryName,
  isCategoryLimitReached,
  isCategoryNameTaken,
  isInChosenCategories,
  logCategoryTime,
  MAX_CATEGORIES,
  MAX_CATEGORY_NAME_LENGTH,
  normalizeCategoryName,
  recentCategoryTime,
  removeCategoryTime,
  categoryAges,
  changeCategoryTime,
  removeTagFromCategories,
  renameCategory,
  renameTagInCategories,
  moveCategory,
  sortCategories,
  choicesWithTasks,
  standingChoices,
  unbindTag,
  type Category,
} from './balance'
import { InvalidTagError } from './tag'
import { completeTask, createTask, deleteTask, type Task } from './task'
import { InvalidTimeError, logSeconds, logTime } from './timeLog'

/* BAL ids refer to wiki/balance.md. */

// Wednesday 16 September 2026, mid-morning.
const NOW = new Date(2026, 8, 16, 10, 0)

function category(name: string, tags: readonly string[] = []): Category {
  return tags.reduce((made, tag) => bindTag(made, tag), createCategory(name, NOW))
}

function task(title: string, tags: readonly string[], repeat: Task['repeat'] = null): Task {
  return { ...createTask(title, repeat, NOW), tags }
}

describe('naming a category (BAL-7, BAL-8)', () => {
  it('takes a name and starts bound to no tag', () => {
    const made = createCategory('  Work   time ', NOW)

    expect(made).toMatchObject({ name: 'Work time', tags: [], createdAt: NOW.toISOString() })
    expect(made.id).not.toBe('')
  })

  it('refuses a name that is nothing, too long, or on two lines', () => {
    expect(isCategoryName('   ')).toBe(false)
    expect(isCategoryName('a'.repeat(MAX_CATEGORY_NAME_LENGTH))).toBe(true)
    expect(isCategoryName('a'.repeat(MAX_CATEGORY_NAME_LENGTH + 1))).toBe(false)
    expect(isCategoryName('Work\nRest')).toBe(false)
    expect(() => normalizeCategoryName(' ')).toThrow(InvalidCategoryError)
  })

  it('knows a name taken in any case, but not by the category itself', () => {
    const work = category('Work')

    expect(isCategoryNameTaken([work], ' work ')).toBe(true)
    expect(isCategoryNameTaken([work], 'Rest')).toBe(false)
    expect(isCategoryNameTaken([work], 'WORK', work.id)).toBe(false)
  })

  it('renames, handing the category back as it is when the name does not change', () => {
    const work = category('Work')

    expect(renameCategory(work, 'Deep work').name).toBe('Deep work')
    expect(renameCategory(work, ' Work ')).toBe(work)
    expect(work.name).toBe('Work')
  })

  it('sorts in the order they were made, whatever they are called (BAL-7)', () => {
    const work = createCategory('Work', new Date(2026, 8, 1))
    const rest = createCategory('Rest', new Date(2026, 8, 2))
    const chores = createCategory('Chores', new Date(2026, 8, 3))

    expect(sortCategories([chores, rest, work]).map((made) => made.name)).toEqual(['Work', 'Rest', 'Chores'])
    expect(sortCategories([renameCategory(work, 'Zzz'), rest]).map((made) => made.name)).toEqual(['Zzz', 'Rest'])
    expect(findCategory([work, rest], rest.id)).toBe(rest)
    expect(findCategory([work], 'gone')).toBeNull()
  })
})

describe('the order (BAL-20)', () => {
  const made = (name: string, day: number) => createCategory(name, new Date(2026, 8, day))
  const three = [made('Work', 1), made('Rest', 2), made('Chores', 3)].reduce<Category[]>(appendCategory, [])
  const [work, rest, chores] = three
  const names = (categories: readonly Category[]) => categories.map((category) => category.name)

  it('puts a new category last', () => {
    expect(names(sortCategories(three))).toEqual(['Work', 'Rest', 'Chores'])
    expect(appendCategory(three, made('Sport', 1)).at(-1)?.order).toBeGreaterThan(chores.order)
  })

  it('moves one down to just after another, and up to just before, changing it alone', () => {
    const down = moveCategory(three, work.id, chores.id)
    expect(names(down)).toEqual(['Rest', 'Chores', 'Work'])
    expect(down.slice(0, 2)).toEqual([rest, chores])
    expect(names(sortCategories(down))).toEqual(names(down))

    const up = moveCategory(three, chores.id, rest.id)
    expect(names(up)).toEqual(['Work', 'Chores', 'Rest'])
    expect([up[0], up[2]]).toEqual([work, rest])
  })

  it('numbers them all afresh when there is no room between two', () => {
    const close = [work, { ...rest, order: Number.MIN_VALUE }, chores]
    const moved = moveCategory(close, chores.id, rest.id)

    expect(names(moved)).toEqual(['Work', 'Chores', 'Rest'])
    expect(moved.map((category) => category.order)).toEqual([0, 1024, 2048])
  })

  it('changes nothing for a category onto itself, or one that is not there', () => {
    expect(moveCategory(three, work.id, work.id)).toEqual(three)
    expect(moveCategory(three, 'gone', work.id)).toEqual(three)
  })

  it('keeps each one’s place in the order made, wherever it is moved (BAL-6)', () => {
    const ages = categoryAges(moveCategory(three, chores.id, work.id))

    expect([work, rest, chores].map((category) => ages.get(category.id))).toEqual([0, 1, 2])
  })
})

describe('the limit (BAL-7)', () => {
  it('is reached at eight categories, one for each colour', () => {
    const seven = Array.from({ length: MAX_CATEGORIES - 1 }, (_, index) => category(`C${String(index)}`))

    expect(MAX_CATEGORIES).toBe(8)
    expect(isCategoryLimitReached(seven)).toBe(false)
    expect(isCategoryLimitReached([...seven, category('Eighth')])).toBe(true)
  })
})

describe('binding tags (BAL-9)', () => {
  it('binds a tag once, alphabetically, without its #', () => {
    const rest = bindTag(bindTag(category('Rest'), 'walk'), '#chill')

    expect(rest.tags).toEqual(['chill', 'walk'])
    expect(bindTag(rest, 'WALK')).toBe(rest)
  })

  it('spells a known tag the way it is already spelled', () => {
    expect(bindTag(category('Work'), 'deepwork', ['DeepWork']).tags).toEqual(['DeepWork'])
  })

  it('refuses a name a tag cannot have', () => {
    expect(() => bindTag(category('Work'), 'two words')).toThrow(InvalidTagError)
  })

  it('unbinds in any case, handing back a category without the tag as it is', () => {
    const rest = category('Rest', ['chill', 'walk'])

    expect(unbindTag(rest, 'Chill').tags).toEqual(['walk'])
    expect(unbindTag(rest, 'work')).toBe(rest)
  })
})

describe('tags renamed and deleted (BAL-11)', () => {
  it('renames a tag in every category bound to it, leaving the others as they were', () => {
    const rest = category('Rest', ['chill', 'walk'])
    const work = category('Work', ['job'])

    const [renamedRest, sameWork] = renameTagInCategories([rest, work], 'Walk', 'stroll')

    expect(renamedRest.tags).toEqual(['chill', 'stroll'])
    expect(sameWork).toBe(work)
  })

  it('leaves a category bound to both names with the tag once', () => {
    const [rest] = renameTagInCategories([category('Rest', ['chill', 'walk'])], 'walk', 'chill')

    expect(rest.tags).toEqual(['chill'])
  })

  it('unbinds a deleted tag everywhere, leaving the others as they were', () => {
    const rest = category('Rest', ['chill', 'walk'])
    const work = category('Work', ['job'])

    const [unbound, sameWork] = removeTagFromCategories([rest, work], 'walk')

    expect(unbound.tags).toEqual(['chill'])
    expect(sameWork).toBe(work)
  })
})

describe('balanceTotals (BAL-2 to BAL-5)', () => {
  const work = category('Work', ['job'])
  const rest = category('Rest', ['chill', 'walk'])

  it('adds up the time on tasks carrying a bound tag, in any case', () => {
    const tasks = [
      logTime(task('report', ['job']), 90, NOW),
      logTime(task('walk the dog', ['Walk']), 30, NOW),
      logTime(task('nap', ['chill']), 20, NOW),
    ]

    const totals = balanceTotals([work, rest], tasks, 'today', NOW)

    expect(totals.categories.map(({ category: made, amount }) => [made.name, amount])).toEqual([
      ['Work', 90 * 60],
      ['Rest', 50 * 60],
    ])
    expect(totals.other).toBe(0)
    expect(totals.total).toBe(140 * 60)
  })

  it('divides a task bound to two categories evenly between them, and counts it in the total once (BAL-4)', () => {
    const tasks = [logTime(task('walk to the office', ['job', 'walk']), 30, NOW)]

    const totals = balanceTotals([work, rest], tasks, 'today', NOW)

    expect(totals.categories.map(({ amount }) => amount)).toEqual([15 * 60, 15 * 60])
    expect(totals.total).toBe(30 * 60)
  })

  it('counts a task once in a category it is bound to through two tags (BAL-4)', () => {
    const tasks = [logTime(task('nap in the park', ['chill', 'walk']), 20, NOW)]

    expect(balanceTotals([work, rest], tasks, 'today', NOW).categories[1].amount).toBe(20 * 60)
  })

  it('puts time on tasks bound to no category, or with no tags, under other (BAL-5)', () => {
    const tasks = [
      logTime(task('post office', ['errand']), 15, NOW),
      logTime(task('dishes', []), 10, NOW),
      logTime(task('report', ['job']), 60, NOW),
    ]

    const totals = balanceTotals([work, rest], tasks, 'today', NOW)

    expect(totals.other).toBe(25 * 60)
    expect(totals.total).toBe(85 * 60)
    expect(balanceTotals([], tasks, 'today', NOW).other).toBe(85 * 60)
  })

  it('counts only what was logged in the period, to the second (BAL-2)', () => {
    const report = [
      new Date(2026, 8, 13, 23, 59), // Sunday: last week
      new Date(2026, 8, 14, 0, 0), // Monday: this week
      new Date(2026, 8, 15, 18, 0), // yesterday
      new Date(2026, 8, 16, 0, 0), // today, from midnight
      new Date(2026, 8, 16, 23, 59), // today, to the last minute
      new Date(2026, 8, 1, 0, 0), // the 1st: this month
      new Date(2026, 7, 31, 23, 59), // August
    ].reduce((logged, at) => logSeconds(logged, 100, at), task('report', ['job']))

    const seconds = (period: 'today' | 'week' | 'month') =>
      balanceTotals([work], [report], period, NOW).categories[0].amount

    expect(seconds('today')).toBe(200)
    expect(seconds('week')).toBe(400)
    expect(seconds('month')).toBe(600)
  })

  it('counts sessions from a repeating task’s occurrences gone by (BAL-3)', () => {
    const daily = logTime(logTime(task('walk', ['walk'], { kind: 'daily' }), 30, new Date(2026, 8, 14, 8, 0)), 20, NOW)

    expect(balanceTotals([rest], [daily], 'week', NOW).categories[0].amount).toBe(50 * 60)
    expect(balanceTotals([rest], [daily], 'today', NOW).categories[0].amount).toBe(20 * 60)
  })

  it('counts a task in the trash (BAL-3)', () => {
    const trashed = deleteTask(logTime(task('report', ['job']), 45, NOW), NOW)

    expect(balanceTotals([work], [trashed], 'today', NOW).total).toBe(45 * 60)
  })

  it('lists every category, in the order given, with nothing logged as nothing', () => {
    const totals = balanceTotals([rest, work], [], 'month', NOW)

    expect(totals.categories.map(({ category: made, amount }) => [made.name, amount])).toEqual([
      ['Rest', 0],
      ['Work', 0],
    ])
    expect(totals.total).toBe(0)
  })
})

describe('time logged straight to a category (BAL-14, BAL-15)', () => {
  const rest = category('Rest', ['walk'])

  it('starts with none, and logs whole minutes with what they went on, the latest last', () => {
    expect(rest.timeLog).toEqual([])

    const logged = logCategoryTime(logCategoryTime(rest, 30, NOW, '  read a chapter '), 15, NOW, '   ')

    expect(logged.timeLog.map(({ seconds, loggedAt, comment }) => [seconds, loggedAt, comment])).toEqual([
      [30 * 60, NOW.toISOString(), 'read a chapter'],
      [15 * 60, NOW.toISOString(), null],
    ])
    expect(rest.timeLog).toEqual([])
  })

  it('refuses a length that is not whole minutes from one to a day, or a comment on two lines', () => {
    expect(() => logCategoryTime(rest, 0, NOW)).toThrow(InvalidTimeError)
    expect(() => logCategoryTime(rest, 24 * 60 + 1, NOW)).toThrow(InvalidTimeError)
    expect(() => logCategoryTime(rest, 1.5, NOW)).toThrow(InvalidTimeError)
    expect(() => logCategoryTime(rest, 10, NOW, 'two\nlines')).toThrow(InvalidTimeError)
  })

  it('lets go of sessions older than any period shows as it logs, keeping the month whole', () => {
    const july = logCategoryTime(rest, 10, new Date(2026, 6, 20, 9, 0))
    const firstOfMonth = logCategoryTime(july, 20, new Date(2026, 8, 1, 9, 0))

    const logged = logCategoryTime(firstOfMonth, 5, NOW)

    expect(logged.timeLog.map(({ seconds }) => seconds)).toEqual([20 * 60, 5 * 60])
  })

  it('takes a session back, handing back a category without it as it is', () => {
    const logged = logCategoryTime(logCategoryTime(rest, 30, NOW), 15, NOW)

    expect(removeCategoryTime(logged, logged.timeLog[0].id).timeLog).toEqual([logged.timeLog[1]])
    expect(removeCategoryTime(logged, 'nothing')).toBe(logged)
  })

  it('changes a session’s length and comment, leaving when it was logged (TIME-24)', () => {
    const logged = logCategoryTime(logCategoryTime(rest, 30, NOW, 'read a chapter'), 15, NOW)
    const [first, second] = logged.timeLog

    const changed = changeCategoryTime(logged, first.id, { seconds: 45 * 60, comment: ' read two ' })

    expect(changed.timeLog).toEqual([{ ...first, seconds: 45 * 60, comment: 'read two' }, second])
    expect(changeCategoryTime(logged, first.id, { seconds: first.seconds, comment: 'read a chapter' })).toBe(logged)
    expect(changeCategoryTime(logged, 'nothing', { seconds: 60, comment: null })).toBe(logged)
    expect(() => changeCategoryTime(logged, first.id, { seconds: 0, comment: null })).toThrow(InvalidTimeError)
  })

  it('lists what the page still shows, the latest first', () => {
    const logged = [new Date(2026, 6, 20, 9, 0), new Date(2026, 8, 15, 18, 0), NOW].reduce(
      // Logged one after another as they came, so the July one is still kept until the next.
      (made, at) => ({ ...made, timeLog: [...made.timeLog, ...logCategoryTime(rest, 10, at).timeLog] }),
      rest,
    )

    expect(recentCategoryTime(logged, NOW).map(({ loggedAt }) => loggedAt)).toEqual([
      NOW.toISOString(),
      new Date(2026, 8, 15, 18, 0).toISOString(),
    ])
  })

  it('counts toward its category whole, beside the time on tasks, in the period it was logged', () => {
    const work = category('Work', ['job'])
    const logged = logCategoryTime(logCategoryTime(rest, 40, NOW, 'reading'), 20, new Date(2026, 8, 14, 20, 0))
    const tasks = [logTime(task('walk the dog', ['walk']), 30, NOW), logTime(task('post office', []), 10, NOW)]

    const today = balanceTotals([work, logged], tasks, 'today', NOW)
    expect(today.categories.map(({ amount }) => amount)).toEqual([0, 70 * 60])
    expect(today.other).toBe(10 * 60)
    expect(today.total).toBe(80 * 60)

    expect(balanceTotals([work, logged], tasks, 'week', NOW).categories[1].amount).toBe(90 * 60)
  })

  it('counts on the day it was logged, day by day', () => {
    const logged = logCategoryTime(rest, 20, new Date(2026, 8, 14, 20, 0))

    const week = balanceByDay([logged], [], 'week', NOW)

    expect(week.map(({ total }) => total)).toEqual([20 * 60, 0, 0, 0, 0, 0, 0])
    expect(week[0].categories[0].amount).toBe(20 * 60)
  })
})

describe('balanceSessions (BAL-16)', () => {
  const work = category('Work', ['job'])
  const rest = category('Rest', ['chill', 'walk'])
  const YESTERDAY = new Date(2026, 8, 15, 18, 0)

  it('lists the sessions behind a category in the period, the latest first, adding up to its piece', () => {
    const report = logTime(logTime(task('report', ['job']), 60, YESTERDAY), 30, new Date(2026, 8, 16, 9, 0))
    const walk = logTime(task('walk', ['walk']), 20, NOW)
    const logged = logCategoryTime(rest, 15, new Date(2026, 8, 16, 8, 0), 'reading')

    const sessions = balanceSessions([work, logged], [report, walk], logged.id, 'today', NOW)

    expect(sessions.map(({ task: made, seconds, entry }) => [made?.title ?? entry.comment, seconds])).toEqual([
      ['walk', 20 * 60],
      ['reading', 15 * 60],
    ])
    expect(balanceSessions([work, logged], [report, walk], work.id, 'week', NOW).map(({ seconds }) => seconds)).toEqual([
      30 * 60,
      60 * 60,
    ])
    expect(sessions.reduce((sum, { seconds }) => sum + seconds, 0)).toBe(
      balanceTotals([work, logged], [report, walk], 'today', NOW).categories[1].amount,
    )
  })

  it('counts a session divided between categories at its share, naming the others (BAL-4)', () => {
    const commute = logTime(task('walk to the office', ['job', 'walk']), 30, NOW)

    const [session] = balanceSessions([work, rest], [commute], rest.id, 'today', NOW)

    expect(session.seconds).toBe(15 * 60)
    expect(session.entry.seconds).toBe(30 * 60)
    expect(session.sharedWith.map(({ name }) => name)).toEqual(['Work'])
  })

  it('lists the sessions on tasks bound to no category for Other (BAL-5)', () => {
    const tasks = [
      logTime(task('post office', ['errand']), 15, NOW),
      logTime(task('dishes', []), 10, NOW),
      logTime(task('report', ['job']), 60, NOW),
    ]

    expect(balanceSessions([work, rest], tasks, null, 'today', NOW).map(({ task: made }) => made?.title)).toEqual([
      'post office',
      'dishes',
    ])
  })

  it('has none for a category with nothing logged in the period, or one there is not', () => {
    const report = logTime(task('report', ['job']), 60, YESTERDAY)

    expect(balanceSessions([work], [report], work.id, 'today', NOW)).toEqual([])
    expect(balanceSessions([work], [report], 'gone', 'week', NOW)).toEqual([])
  })
})

describe('balanceByDay (BAL-13)', () => {
  const work = category('Work', ['job'])
  const rest = category('Rest', ['walk'])

  it('has every day of the week, Monday to Sunday, those with nothing too', () => {
    const days = balanceByDay([work, rest], [], 'week', NOW)

    expect(days.map(({ day }) => day)).toEqual([
      '2026-09-14',
      '2026-09-15',
      '2026-09-16',
      '2026-09-17',
      '2026-09-18',
      '2026-09-19',
      '2026-09-20',
    ])
    expect(days.every(({ total }) => total === 0)).toBe(true)
  })

  it('has every day of the month', () => {
    const days = balanceByDay([work], [], 'month', NOW)

    expect(days).toHaveLength(30)
    expect([days[0].day, days[29].day]).toEqual(['2026-09-01', '2026-09-30'])
  })

  it('puts each session on the local day it was logged, split as the period is', () => {
    const report = [new Date(2026, 8, 14, 23, 59), new Date(2026, 8, 15, 0, 0)].reduce(
      (logged, at) => logTime(logged, 30, at),
      task('report', ['job']),
    )
    const walk = deleteTask(logTime(task('walk to the office', ['job', 'walk']), 20, NOW), NOW)

    const [monday, tuesday, wednesday] = balanceByDay([work, rest], [report, walk], 'week', NOW)

    expect(monday.categories.map(({ amount }) => amount)).toEqual([30 * 60, 0])
    expect(tuesday.categories.map(({ amount }) => amount)).toEqual([30 * 60, 0])
    expect(wednesday.categories.map(({ amount }) => amount)).toEqual([10 * 60, 10 * 60])
    expect(wednesday.total).toBe(20 * 60)
  })

  it('has just today for today, and leaves out what was logged outside the period', () => {
    const report = logTime(logTime(task('report', ['job']), 30, new Date(2026, 7, 31, 12, 0)), 10, NOW)

    expect(balanceByDay([work], [report], 'today', NOW)).toEqual([
      { day: '2026-09-16', categories: [{ category: work, amount: 10 * 60 }], other: 0, total: 10 * 60 },
    ])
  })
})

describe('balanceShares (BAL-6)', () => {
  it('adds up to exactly 100, the largest remainders rounded up', () => {
    expect(balanceShares([1, 1, 1], 3)).toEqual([34, 33, 33])
    expect(balanceShares([45, 90, 240], 375)).toEqual([12, 24, 64])
    expect(balanceShares([1, 199], 200)).toEqual([1, 99])
    expect(balanceShares([10, 0], 10)).toEqual([100, 0])
  })

  it('is nothing of nothing', () => {
    expect(balanceShares([0, 0], 0)).toEqual([0, 0])
  })
})

describe('completionTotals (BAL-17)', () => {
  const work = category('Work', ['job'])
  const rest = category('Rest', ['chill', 'walk'])
  const YESTERDAY = new Date(2026, 8, 15, 18, 0)
  const AUGUST = new Date(2026, 7, 31, 23, 59)

  function done(title: string, tags: readonly string[], at: Date = NOW): Task {
    return completeTask(task(title, tags), at)
  }

  it('counts each task completed, divided between its categories as its time is, then Other', () => {
    const totals = completionTotals(
      [work, rest],
      [done('report', ['job']), done('walk to the office', ['job', 'walk']), done('post office', []), task('still to do', ['job'])],
      'today',
      NOW,
    )

    expect(totals.categories.map(({ category: made, amount }) => [made.name, amount])).toEqual([
      ['Work', 1.5],
      ['Rest', 0.5],
    ])
    expect([totals.other, totals.total]).toEqual([1, 3])
  })

  it('counts a task in the period it was completed in', () => {
    const tasks = [done('report', ['job']), done('invoice', ['job'], YESTERDAY), done('taxes', ['job'], AUGUST)]
    const total = (period: 'today' | 'week' | 'month') => completionTotals([work], tasks, period, NOW).total

    expect([total('today'), total('week'), total('month')]).toEqual([1, 2, 2])
  })

  it('counts a repeating task once for every day it was done on', () => {
    const daily = { ...task('walk', ['walk'], { kind: 'daily' }), doneDays: ['2026-08-31', '2026-09-14', '2026-09-15', '2026-09-16'] }
    const total = (period: 'today' | 'week' | 'month') => completionTotals([rest], [daily], period, NOW).total

    expect([total('today'), total('week'), total('month')]).toEqual([1, 3, 3])
  })

  it('counts a task in the trash (BAL-3)', () => {
    expect(completionTotals([work], [deleteTask(done('report', ['job']), NOW)], 'today', NOW).total).toBe(1)
  })
})

describe('completionsByDay (BAL-18)', () => {
  const work = category('Work', ['job'])
  const rest = category('Rest', ['walk'])

  it('puts each completion on the local day it was made, split as the period is', () => {
    const report = completeTask(task('report', ['job']), new Date(2026, 8, 14, 23, 59))
    const walk = { ...task('walk to the office', ['job', 'walk'], { kind: 'daily' }), doneDays: ['2026-09-15', '2026-09-16'] }

    const [monday, tuesday, wednesday, thursday] = completionsByDay([work, rest], [report, walk], 'week', NOW)

    expect(monday.categories.map(({ amount }) => amount)).toEqual([1, 0])
    expect(tuesday.categories.map(({ amount }) => amount)).toEqual([0.5, 0.5])
    expect(wednesday.total).toBe(1)
    expect(thursday.total).toBe(0)
  })
})

describe('balanceCompletions (BAL-19)', () => {
  const work = category('Work', ['job'])
  const rest = category('Rest', ['walk'])

  it('lists the completions behind a category, the latest day first, each with its share', () => {
    const report = completeTask(task('report', ['job']), new Date(2026, 8, 14, 9, 0))
    const walk = { ...task('walk to the office', ['job', 'walk'], { kind: 'daily' }), doneDays: ['2026-09-15', '2026-09-16'] }
    const nap = completeTask(task('nap', ['walk']), NOW)

    const listed = balanceCompletions([work, rest], [report, walk, nap], work.id, 'week', NOW)

    expect(listed.map(({ task: made, day, amount, sharedWith }) => [made.title, day, amount, sharedWith.map(({ name }) => name)])).toEqual([
      ['walk to the office', '2026-09-16', 0.5, ['Rest']],
      ['walk to the office', '2026-09-15', 0.5, ['Rest']],
      ['report', '2026-09-14', 1, []],
    ])
  })

  it('lists the completions of tasks bound to no category under Other', () => {
    const errand = completeTask(task('post office', ['errand']), NOW)

    expect(balanceCompletions([work], [errand, completeTask(task('report', ['job']), NOW)], null, 'today', NOW).map(({ task: made }) => made.title)).toEqual([
      'post office',
    ])
  })
})

describe('filtering tasks by category', () => {
  const work = category('Work', ['job'])
  const rest = category('Rest', ['walk', 'chill'])
  const bare = category('Chores')
  const all = [work, rest, bare]

  it('shows every task with nothing chosen (BAL-22)', () => {
    expect(isInChosenCategories(task('Anything', []), all, [])).toBe(true)
  })

  it('shows a task in any of the chosen categories, whatever case its tag is in (BAL-22)', () => {
    expect(isInChosenCategories(task('Report', ['Job']), all, [work.id])).toBe(true)
    expect(isInChosenCategories(task('Report', ['job']), all, [rest.id])).toBe(false)
    expect(isInChosenCategories(task('Report', ['job']), all, [rest.id, work.id])).toBe(true)
    expect(isInChosenCategories(task('Walk to work', ['job', 'walk']), all, [rest.id])).toBe(true)
  })

  it('shows under Other the tasks in no category (BAL-22)', () => {
    expect(isInChosenCategories(task('Loose', ['misc']), all, ['other'])).toBe(true)
    expect(isInChosenCategories(task('Loose', []), all, [work.id])).toBe(false)
    expect(isInChosenCategories(task('Report', ['job']), all, ['other'])).toBe(false)
  })

  it('offers only the categories with a tag, and lets go of a choice no longer offered (BAL-22)', () => {
    expect(filterableCategories(all)).toEqual([work, rest])
    expect(standingChoices(all, [work.id, bare.id, 'gone', 'other'])).toEqual([work.id, 'other'])
    expect(standingChoices([bare], ['other'])).toEqual([])
  })

  it('knows which choices have a task to show, Other for one in no category (BAL-26)', () => {
    expect(choicesWithTasks([], all)).toEqual(new Set())
    expect(choicesWithTasks([task('Report', ['Job'])], all)).toEqual(new Set([work.id]))
    expect(choicesWithTasks([task('Walk to work', ['job', 'walk']), task('Loose', [])], all)).toEqual(
      new Set([work.id, rest.id, 'other']),
    )
  })

  it('tags a new task only where one category with one tag is chosen (BAL-24)', () => {
    expect(chosenCategoryTags(all, [work.id])).toEqual(['job'])
    expect(chosenCategoryTags(all, [rest.id])).toEqual([])
    expect(chosenCategoryTags(all, [work.id, rest.id])).toEqual([])
    expect(chosenCategoryTags(all, ['other'])).toEqual([])
  })
})
