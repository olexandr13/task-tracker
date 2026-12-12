import { describe, expect, it } from 'vitest'
import {
  appendArea,
  AREA_COLORS,
  areaColors,
  isAreaColor,
  createArea,
  findArea,
  InvalidAreaError,
  isAreaLimitReached,
  isAreaName,
  isAreaNameTaken,
  isInArea,
  MAX_AREA_NAME_LENGTH,
  MAX_AREAS,
  moveArea,
  normalizeAreaName,
  recolorArea,
  renameArea,
  sortAreas,
  wheelOfLife,
  type Area,
} from './area'
import { ORDER_STEP } from './order'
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

  it('puts a new area last in the order of priority (AREA-2, AREA-14)', () => {
    const first = appendArea([], area('Health'))
    const both = appendArea(first, area('Career'))

    expect(both.map((one) => one.order)).toEqual([0, ORDER_STEP])
    expect(sortAreas(both).map((one) => one.name)).toEqual(['Health', 'Career'])
  })

  it('lists them by their order before when they were made (AREA-14)', () => {
    const older = { ...area('Health', [], '2026-09-01T10:00:00.000Z'), order: 2048 }
    const newer = { ...area('Career', [], '2026-09-02T10:00:00.000Z'), order: 1024 }

    expect(sortAreas([older, newer]).map((one) => one.name)).toEqual(['Career', 'Health'])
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

describe('moveArea (AREA-14)', () => {
  const [health, career, family, money] = ['Health', 'Career', 'Family', 'Money'].reduce<Area[]>(
    (areas, name) => appendArea(areas, area(name)),
    [],
  )
  const all = [health, career, family, money]
  const order = (areas: readonly Area[]) => areas.map((one) => one.name)

  it('moves an area down to just after the one it is dropped on, changing only it', () => {
    const moved = moveArea(all, health.id, family.id)

    expect(order(moved)).toEqual(['Career', 'Family', 'Health', 'Money'])
    expect(moved.filter((one) => !all.includes(one)).map((one) => one.name)).toEqual(['Health'])
  })

  it('moves an area up to just before the one it is dropped on, to the top as well', () => {
    expect(order(moveArea(all, money.id, career.id))).toEqual(['Health', 'Money', 'Career', 'Family'])
    expect(order(moveArea(all, family.id, health.id))).toEqual(['Family', 'Health', 'Career', 'Money'])
    expect(order(moveArea(all, health.id, money.id))).toEqual(['Career', 'Family', 'Money', 'Health'])
  })

  it('changes nothing dropped on itself or on an area not there', () => {
    expect(moveArea(all, health.id, health.id)).toEqual(all)
    expect(moveArea(all, health.id, 'gone')).toEqual(all)
  })

  it('numbers them afresh once neighbours are too close to split', () => {
    const crowded = [{ ...health, order: 0 }, { ...career, order: Number.MIN_VALUE }, { ...family, order: 2 * Number.MIN_VALUE }]
    const moved = moveArea(crowded, family.id, career.id)

    expect(order(moved)).toEqual(['Health', 'Family', 'Career'])
    expect(moved.map((one) => one.order)).toEqual([0, ORDER_STEP, 2 * ORDER_STEP])
    expect(moved[0]).toBe(crowded[0])
  })

  it('never modifies the areas passed in', () => {
    const before = structuredClone(all)
    moveArea(all, health.id, money.id)
    expect(all).toEqual(before)
  })
})

describe('area colours (AREA-15)', () => {
  it('starts an area on automatic, and takes a colour of its own or gives it back', () => {
    const health = area('Health')
    expect(health.color).toBeNull()

    const pink = recolorArea(health, 'pink')
    expect(pink.color).toBe('pink')
    expect(recolorArea(pink, 'pink')).toBe(pink)
    expect(recolorArea(pink, null).color).toBeNull()
    expect(health.color).toBeNull()
  })

  it('knows the wheel’s hues by name', () => {
    expect(AREA_COLORS).toHaveLength(8)
    expect(isAreaColor('teal')).toBe(true)
    expect(isAreaColor('#2a78d6')).toBe(false)
    expect(isAreaColor(3)).toBe(false)
  })

  it('hands automatic areas the hues in order, as before any was chosen', () => {
    const areas = ['A', 'B', 'C'].map((name) => area(name))
    expect(areaColors(areas)).toEqual(['blue', 'orange', 'teal'])
  })

  it('keeps a chosen colour and skips it for the automatic ones', () => {
    const areas = [area('A'), { ...area('B'), color: 'blue' as const }, area('C')]
    expect(areaColors(areas)).toEqual(['orange', 'blue', 'teal'])
  })

  it('comes round again once every hue is spoken for, two areas choosing alike as they please', () => {
    const chosen = AREA_COLORS.slice(0, 7).map((color) => ({ ...area(color), color }))
    const areas = [...chosen, { ...area('Twin'), color: 'red' as const }, area('X'), area('Y')]

    expect(areaColors(areas).slice(7)).toEqual(['red', 'blue', 'orange'])
  })
})
