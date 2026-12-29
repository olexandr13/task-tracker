import { describe, expect, it } from 'vitest'
import {
  bonusKeyAvailable,
  dailyKeyTime,
  isCaseOpened,
  KEY_HOUR_EARLIEST,
  KEY_HOUR_LATEST,
  nextKeyTime,
} from './caseKey'
import { CASE_DAILY_ID, CASE_TODAY_ID, DEFAULT_CASES } from './cases'
import type { RewardEntry } from './reward'

/** The account the Drop's moment is worked out for: 12:25 on THU_17. */
const ACCOUNT = 'account-a'
const THU_17 = new Date(2026, 8, 17, 9, 0)

function earned(taskId: string, day: string, points: number): RewardEntry {
  return { taskId, day, points }
}

describe('dailyKeyTime', () => {
  it('is deterministic: the same day and account always yield the same time', () => {
    const a = dailyKeyTime('2026-09-17', ACCOUNT)
    const b = dailyKeyTime('2026-09-17', ACCOUNT)
    expect(a.getTime()).toBe(b.getTime())
  })

  it('falls within the allowed hour range', () => {
    for (let i = 0; i < 100; i++) {
      const day = `2026-09-${String((i % 28) + 1).padStart(2, '0')}`
      const time = dailyKeyTime(day, ACCOUNT)
      expect(time.getHours()).toBeGreaterThanOrEqual(KEY_HOUR_EARLIEST)
      expect(time.getHours()).toBeLessThanOrEqual(KEY_HOUR_LATEST)
    }
  })

  it('is different for different days', () => {
    const times = new Set<number>()
    for (let i = 0; i < 30; i++) {
      const day = `2026-09-${String(i + 1).padStart(2, '0')}`
      times.add(dailyKeyTime(day, ACCOUNT).getTime())
    }
    // Most days should have different times (not guaranteed all, but highly likely)
    expect(times.size).toBeGreaterThan(15)
  })

  it('does not move on by the same step from one day to the next', () => {
    // The date alone, hashed plainly, moved the Drop an hour later every day.
    const steps = new Set<number>()
    for (let i = 1; i < 30; i++) {
      const day = (date: number) => `2026-09-${String(date).padStart(2, '0')}`
      steps.add(dailyKeyTime(day(i + 1), ACCOUNT).getTime() - dailyKeyTime(day(i), ACCOUNT).getTime())
    }
    expect(steps.size).toBeGreaterThan(15)
  })

  it('is the account’s own: other accounts wait for other moments on the same day (CHST-29)', () => {
    const times = new Set<number>()
    for (let i = 0; i < 30; i++) {
      times.add(dailyKeyTime('2026-09-17', `account-${String(i)}`).getTime())
    }
    expect(times.size).toBeGreaterThan(15)
  })

  it('returns a Date at the correct day', () => {
    const time = dailyKeyTime('2026-09-17', ACCOUNT)
    expect(time.getFullYear()).toBe(2026)
    expect(time.getMonth()).toBe(8) // September (0-indexed)
    expect(time.getDate()).toBe(17)
  })
})

describe('isCaseOpened', () => {
  it('is asked of one case and one day', () => {
    const entries = [earned(CASE_TODAY_ID, '2026-09-16', 8), earned(CASE_DAILY_ID, '2026-09-17', 5)]

    expect(isCaseOpened('daily', entries, THU_17)).toBe(true)
    expect(isCaseOpened('today', entries, THU_17)).toBe(false)
  })
})

describe('bonusKeyAvailable', () => {
  it('is false before the bonus time has passed', () => {
    const before = new Date(2026, 8, 17, 5, 0) // Before KEY_HOUR_EARLIEST
    expect(bonusKeyAvailable([], ACCOUNT, before)).toBe(false)
  })

  it('is true after the bonus time has passed and bonus not opened', () => {
    const day = '2026-09-17'
    const bonusTime = dailyKeyTime(day, ACCOUNT)
    const after = new Date(bonusTime.getTime() + 60_000) // One minute after
    expect(bonusKeyAvailable([], ACCOUNT, after)).toBe(true)
  })

  it('is false when both keys have been opened', () => {
    const entries = [
      earned(CASE_TODAY_ID, '2026-09-17', 12),
      earned(CASE_DAILY_ID, '2026-09-17', 5),
    ]
    const after = new Date(2026, 8, 17, 23, 0)
    expect(bonusKeyAvailable(entries, ACCOUNT, after)).toBe(false)
  })
})

describe('nextKeyTime', () => {
  it('returns null when the daily case has been opened', () => {
    const entries = [earned(CASE_DAILY_ID, '2026-09-17', 5)]
    const result = nextKeyTime([], entries, DEFAULT_CASES, ACCOUNT, THU_17)
    expect(result).toBeNull()
  })

  it('returns the bonus time when no keys opened and bonus time has not passed', () => {
    const before = new Date(2026, 8, 17, 5, 0)
    const result = nextKeyTime([], [], DEFAULT_CASES, ACCOUNT, before)
    expect(result).not.toBeNull()
    expect(result?.way).toBe('daily')
  })

  it('returns the bonus time when one key opened', () => {
    const entries = [earned(CASE_TODAY_ID, '2026-09-17', 12)]
    const result = nextKeyTime([], entries, DEFAULT_CASES, ACCOUNT, THU_17)
    expect(result).not.toBeNull()
    expect(result?.way).toBe('daily')
  })

  it('returns null once the daily case can be opened, there being nothing left to count', () => {
    const after = new Date(2026, 8, 17, 23, 0)
    expect(nextKeyTime([], [], DEFAULT_CASES, ACCOUNT, after)).toBeNull()
  })
})
