// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { bindTag, createArea, MAX_AREAS, type Area } from '../core'
import type { AreaChanges, AreaRepository } from '../storage/areaRepository'
import { expectConsole } from '../test/consoleGuard'
import type { ReportProblem } from './storageProblem'
import { useAreas } from './useAreas'

/*
 * The areas of life on screen, and what happens when the repository will not
 * play along. AREA ids refer to wiki/areas.md, STORE ids to wiki/storage.md.
 */

const AT = new Date('2026-12-10T09:00:00.000Z')
const LATER = new Date('2026-12-11T09:00:00.000Z')

afterEach(cleanup)

const HEALTH = bindTag(createArea('Health', AT), 'gym')
const CAREER = bindTag(createArea('Career', LATER), 'job')

function fakeAreaRepository({ saveFails = false } = {}) {
  let onAreas: (areas: Area[]) => void = () => {}
  let onError: (error: unknown) => void = () => {}
  const written: AreaChanges[] = []

  const repository: AreaRepository = {
    subscribe(areas, error) {
      onAreas = areas
      onError = error
      return () => {}
    },
    save(changes) {
      written.push(changes)
      return saveFails ? Promise.reject(new Error('insufficient permissions')) : Promise.resolve()
    },
  }

  return {
    repository,
    written,
    arrive: (areas: Area[]) => { act(() => { onAreas(areas) }) },
    fail: (error: unknown) => { act(() => { onError(error) }) },
  }
}

function setUp(saved: Area[] = [], options?: { saveFails?: boolean; onProblem?: ReportProblem }) {
  const fake = fakeAreaRepository({ saveFails: options?.saveFails })
  const { result } = renderHook(() => useAreas(fake.repository, options?.onProblem))
  fake.arrive(saved)
  return { result, ...fake }
}

const names = (areas: readonly Area[]) => areas.map((area) => area.name)

describe('the areas on screen (AREA-2 to AREA-4, AREA-9)', () => {
  it('is loading until the repository answers, then shows what is saved in the order it was made', () => {
    const fake = fakeAreaRepository()
    const { result } = renderHook(() => useAreas(fake.repository))
    expect(result.current.isLoading).toBe(true)

    fake.arrive([CAREER, HEALTH])

    expect(names(result.current.areas)).toEqual(['Health', 'Career'])
    expect(result.current.isLoading).toBe(false)
  })

  it('adds an area and saves it alone, refusing a name taken or one too many', () => {
    const { result, written } = setUp([HEALTH])

    let added = false
    act(() => { added = result.current.add('Career') })
    expect(added).toBe(true)
    expect(names(result.current.areas)).toEqual(['Health', 'Career'])
    expect(written.at(-1)?.saved.map((area) => area.name)).toEqual(['Career'])

    act(() => { added = result.current.add('health') })
    expect(added).toBe(false)

    const full = Array.from({ length: MAX_AREAS }, (_, index) => createArea(`Area ${String(index)}`, AT))
    const crowded = setUp(full)
    act(() => { added = crowded.result.current.add('One more') })
    expect(added).toBe(false)
  })

  it('renames, binds and unbinds, building each change on the one before (STORE-39)', () => {
    const { result } = setUp([HEALTH, CAREER])

    act(() => {
      result.current.rename(HEALTH.id, 'Body')
      result.current.bind(HEALTH.id, 'Sleep', ['sleep'])
      result.current.unbind(HEALTH.id, 'gym')
    })

    expect(result.current.areas[0]).toMatchObject({ name: 'Body', tags: ['sleep'] })
    let renamed = true
    act(() => { renamed = result.current.rename(CAREER.id, 'body') })
    expect(renamed).toBe(false)
  })

  it('moves an area in the order of priority, saving that one alone (AREA-14)', () => {
    const { result, written } = setUp([])
    act(() => {
      result.current.add('Health')
      result.current.add('Career')
      result.current.add('Family')
    })

    const family = result.current.areas[2]
    act(() => { result.current.move(family.id, result.current.areas[0].id) })

    expect(names(result.current.areas)).toEqual(['Family', 'Health', 'Career'])
    expect(written.at(-1)?.saved.map((area) => area.name)).toEqual(['Family'])
  })

  it('gives an area a colour of its own and back to automatic, saving that one alone (AREA-15)', () => {
    const { result, written } = setUp([HEALTH, CAREER])

    act(() => { result.current.recolor(CAREER.id, 'violet') })
    expect(result.current.areas[1].color).toBe('violet')
    expect(written.at(-1)?.saved.map((area) => area.name)).toEqual(['Career'])

    act(() => { result.current.recolor(CAREER.id, null) })
    expect(result.current.areas[1].color).toBeNull()
  })

  it('deletes an area, and puts it back for the undo', () => {
    const { result, written } = setUp([HEALTH, CAREER])

    act(() => { result.current.remove(HEALTH.id) })
    expect(names(result.current.areas)).toEqual(['Career'])
    expect(written.at(-1)?.removed).toEqual([HEALTH.id])

    act(() => { result.current.restore(HEALTH) })
    expect(names(result.current.areas)).toEqual(['Health', 'Career'])
  })

  it('follows a tag renamed or deleted on the Tags page (AREA-12)', () => {
    const { result } = setUp([HEALTH, CAREER])

    act(() => { result.current.renameTag('gym', 'workout') })
    expect(result.current.areas[0].tags).toEqual(['workout'])

    act(() => { result.current.removeTag('job') })
    expect(result.current.areas[1].tags).toEqual([])
  })
})

describe('when the repository refuses (STORE-13)', () => {
  it('says a refused load rather than reading as no areas', () => {
    expectConsole('Could not load the areas of life.')
    const onProblem = vi.fn()
    const { fail, result } = setUp([], { onProblem })

    fail(new Error('denied'))

    expect(onProblem).toHaveBeenCalledWith('load')
    expect(result.current.isLoading).toBe(false)
  })

  it('says a refused save', async () => {
    expectConsole('Could not save the areas of life.')
    const onProblem = vi.fn()
    const { result } = setUp([], { saveFails: true, onProblem })

    act(() => { result.current.add('Health') })
    await act(async () => { await Promise.resolve() })

    expect(onProblem).toHaveBeenCalledWith('save')
  })
})
