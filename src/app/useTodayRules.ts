import { useCallback, useEffect, useRef, useState } from 'react'
import { DEFAULT_TODAY_RULES, type TodayRules } from '../core'
import type { TodayRulesRepository } from '../storage/todayRulesRepository'
import { ignoreProblems, type ReportProblem } from './storageProblem'

export interface TodayRulesSetting {
  /** Which of today's tasks go in which block (LIST-30); the app's own until the account has said. */
  readonly rules: TodayRules
  /** Whether the account has yet to say. */
  readonly isLoading: boolean
  /** Changes the rules from how they stand; a change that leaves them as they were saves nothing. */
  readonly change: (change: (latest: TodayRules) => TodayRules) => void
}

/**
 * The rules dividing Today into blocks, the account's (STORE-74), heard as they
 * change here, in another tab or on another device.
 */
export function useTodayRules(
  repository: TodayRulesRepository,
  onProblem: ReportProblem = ignoreProblems,
): TodayRulesSetting {
  // Boxed, there being nothing to tell the app's own rules from not knowing yet.
  const [saved, setSaved] = useState<{ of: TodayRules } | null>(null)
  // The rules as they stand, so two changes in a row both count (STORE-39).
  const latest = useRef<TodayRules>(DEFAULT_TODAY_RULES)

  useEffect(() => {
    return repository.subscribe(
      (rules) => {
        latest.current = rules ?? DEFAULT_TODAY_RULES
        setSaved({ of: latest.current })
      },
      (error) => {
        console.error("Could not load the rules for Today's blocks.", error)
        setSaved({ of: latest.current })
        onProblem('load')
      },
    )
  }, [repository, onProblem])

  const change = useCallback(
    (make: (latest: TodayRules) => TodayRules) => {
      const next = make(latest.current)
      if (next === latest.current) return
      latest.current = next
      setSaved({ of: next })
      repository.save(next).catch((error: unknown) => {
        console.error("Could not save the rules for Today's blocks.", error)
        onProblem('save')
      })
    },
    [repository, onProblem],
  )

  return { rules: saved?.of ?? DEFAULT_TODAY_RULES, isLoading: saved === null, change }
}
