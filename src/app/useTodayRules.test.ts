// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_TODAY_RULES, removeRulesTag, setBlockTag, type TodayRules } from '../core'
import type { TodayRulesRepository } from '../storage/todayRulesRepository'
import { expectConsole } from '../test/consoleGuard'
import { useTodayRules } from './useTodayRules'

/* LIST ids refer to wiki/views.md, STORE ids to wiki/storage.md. */

function account(initial: TodayRules | null, over: Partial<TodayRulesRepository> = {}) {
  const save = vi.fn(() => Promise.resolve())
  const repository: TodayRulesRepository = {
    subscribe(onRules) {
      onRules(initial)
      return () => undefined
    },
    save,
    importRules: () => Promise.resolve(),
    ...over,
  }
  return { repository, save }
}

describe('useTodayRules (STORE-74)', () => {
  it('goes by the app’s own rules for an account with none set', () => {
    const { repository } = account(null)
    const { result } = renderHook(() => useTodayRules(repository))

    expect(result.current).toMatchObject({ rules: DEFAULT_TODAY_RULES, isLoading: false })
  })

  it('builds two changes made together one on the other (STORE-39), and saves none that changes nothing', () => {
    const { repository, save } = account(null)
    const { result } = renderHook(() => useTodayRules(repository))

    act(() => {
      result.current.change((rules) => setBlockTag(rules, 'must', 'health', true))
      result.current.change((rules) => setBlockTag(rules, 'must', 'money', true))
      result.current.change((rules) => removeRulesTag(rules, 'nowhere'))
    })

    expect(result.current.rules.must.tags).toEqual(['health', 'money'])
    expect(save).toHaveBeenCalledTimes(2)
  })

  it('reports a load the account refused, and goes by the app’s own (STORE-13)', () => {
    expectConsole("Could not load the rules for Today's blocks.")
    const { repository } = account(null, {
      subscribe(_, onError) {
        onError(new Error('refused'))
        return () => undefined
      },
    })
    const onProblem = vi.fn()
    const { result } = renderHook(() => useTodayRules(repository, onProblem))

    expect(onProblem).toHaveBeenCalledWith('load')
    expect(result.current.rules).toBe(DEFAULT_TODAY_RULES)
  })
})
