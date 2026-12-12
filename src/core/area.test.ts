import { describe, expect, it } from 'vitest'
import {
  createArea,
  findArea,
  InvalidAreaError,
  isAreaLimitReached,
  isAreaName,
  isAreaNameTaken,
  isInArea,
  MAX_AREA_NAME_LENGTH,
  MAX_AREAS,
  normalizeAreaName,
  renameArea,
  sortAreas,
  wheelOfLife,
  type Area,
} from './area'
import { bindTag, removeTagFromCategories, renameTagInCategories, unbindTag } from './balance'
import { completeTask, createTask, deleteTask, setDueDate, type Task } from './task'

// Tue 15 September 2026; the week runs Mon 14 to Sun 20.
const TUE_15 = new Date(2026, 8, 15, 9, 0)
const MON_14 = new Date(2026, 8, 14, 8, 0)

function tagged(title: string, tags: readonly string[], now: Date = MON_14): Task {
  return { ...createTask(title, null, now), tags }
}

function area(name: string, tags: readonly string[] = [], createdAt = '2026-09-01T10:00:00.000Z'): Area {
  return { ...createArea(name), tags, createdAt }
}

describe('area names', () => {
  it('takes a short phrase, its spaces squeezed', () => {
    expect(isAreaName('Family & friends')).toBe(true)
    expect(normalizeAreaName('  Family    &  friends ')).toBe('Family & friends')
  })

  it('refuses nothing, two lines, or a name too long to read', () => {
    expect(isAreaName('   ')).toBe(false)
    expect(isAreaName('Health\nBody')).toBe(false)
    expect(isAreaName('x'.repeat(MAX_AREA_NAME_LENGTH))).toBe(true)
    expect(isAreaName('x'.repeat(MAX_AREA_NAME_LENGTH + 1))).toBe(false)
    expect(() => createArea('')).toThrow(InvalidAreaError)
  })

  it('takes a name another area has, whatever its case, as taken — except its own', () => {
    const health = area('Health')

    expect(isAreaNameTaken([health], 'health ')).toBe(true)
    expect(isAreaNameTaken([health], 'HEALTH', health.id)).toBe(false)
    expect(isAreaNameTaken([health], 'Career')).toBe(false)
  })

  it('renames without touching anything else, and hands back the same area for the same name', () => {
    const health = area('Health', ['gym'])

    expect(renameArea(health, ' Body ')).toEqual({ ...health, name: 'Body' })
    expect(renameArea(health, 'Health')).toBe(health)
  })
})

describe('the areas', () => {
  it('starts an area bound to no tag', () => {
    const made = createArea('Health', TUE_15)

    expect(made).toMatchObject({ name: 'Health', tags: [], createdAt: TUE_15.toISOString() })
  })

  it('allows more areas than the wheel has colours, up to as many as it has room to name', () => {
    expect(MAX_AREAS).toBeGreaterThan(8)
    const full = Array.from({ length: MAX_AREAS }, (_, index) => area(`Area ${String(index)}`))

    expect(isAreaLimitReached(full.slice(1))).toBe(false)
    expect(isAreaLimitReached(full)).toBe(true)
  })

  it('lists them in the order they were made', () => {
    const later = area('Career', [], '2026-09-02T10:00:00.000Z')
    const earlier = area('Health', [], '2026-09-01T10:00:00.000Z')

    expect(sortAreas([later, earlier]).map((one) => one.name)).toEqual(['Health', 'Career'])
    expect(findArea([later, earlier], earlier.id)).toBe(earlier)
    expect(findArea([later], 'gone')).toBeNull()
  })

  it('binds and unbinds tags as a Balance category does, following a tag renamed or deleted', () => {
    const health = bindTag(bindTag(area('Health'), 'sleep'), '#Gym', ['gym'])

    expect(health.tags).toEqual(['gym', 'sleep'])
    expect(unbindTag(health, 'GYM').tags).toEqual(['sleep'])
    expect(renameTagInCategories([health], 'gym', 'workout')[0].tags).toEqual(['sleep', 'workout'])
    expect(removeTagFromCategories([health], 'sleep')[0].tags).toEqual(['gym'])
  })
})

describe('isInArea', () => {
  it('takes a task carrying any tag bound to the area, in any case', () => {
    const health = area('Health', ['gym', 'sleep'])

    expect(isInArea(tagged('run', ['GYM']), health)).toBe(true)
    expect(isInArea(tagged('read', ['books']), health)).toBe(false)
    expect(isInArea(tagged('nothing', []), area('Empty'))).toBe(false)
  })
})

describe('wheelOfLife', () => {
  const health = area('Health', ['gym'])
  const career = area('Career', ['job'])

  it('counts each area’s tasks of the period and the ones done, as the progress bars do', () => {
    const run = setDueDate(tagged('run', ['gym']), '2026-09-15')
    const swim = completeTask(setDueDate(tagged('swim', ['gym']), '2026-09-15'), TUE_15)
    const report = setDueDate(tagged('report', ['job']), '2026-09-17')

    const today = wheelOfLife([health, career], [run, swim, report], 'today', TUE_15)
    expect(today.areas.map(({ area: one, progress }) => [one.name, progress.completed, progress.total])).toEqual([
      ['Health', 1, 2],
      ['Career', 0, 0],
    ])

    const week = wheelOfLife([health, career], [run, swim, report], 'week', TUE_15)
    expect(week.areas.map(({ progress }) => [progress.completed, progress.total])).toEqual([
      [1, 2],
      [0, 1],
    ])
  })

  it('counts a task in two areas whole in each', () => {
    const walkToWork = setDueDate(tagged('walk to work', ['gym', 'job']), '2026-09-15')

    const wheel = wheelOfLife([health, career], [walkToWork], 'today', TUE_15)
    expect(wheel.areas.map(({ progress }) => progress.total)).toEqual([1, 1])
    expect(wheel.inAreas.total).toBe(1)
    expect(wheel.outside.total).toBe(0)
  })

  it('counts the period’s tasks in no area apart, and leaves the trash out', () => {
    const untagged = setDueDate(tagged('call mum', []), '2026-09-15')
    const otherTag = setDueDate(tagged('read', ['books']), '2026-09-15')
    const deleted = deleteTask(setDueDate(tagged('old', ['gym']), '2026-09-15'), TUE_15)

    const wheel = wheelOfLife([health], [untagged, otherTag, deleted], 'today', TUE_15)
    expect(wheel.areas[0].progress.total).toBe(0)
    expect(wheel.outside.total).toBe(2)
  })
})
