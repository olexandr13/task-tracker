import { describe, expect, it } from 'vitest'
import { DEFAULT_TODAY_RULES, setBlockList, setBlockTag } from '../core'
import { readTodayRules, TODAY_RULES_SCHEMA_VERSION, toStoredTodayRules } from './todayRulesSchema'

/* The saved rules of Today's blocks (STORE-74 in wiki/storage.md). */

describe('todayRulesSchema', () => {
  it('reads back what it saves', () => {
    const rules = setBlockTag(setBlockList(DEFAULT_TODAY_RULES, 'must', 'work', true), 'spare', 'someday', true)

    expect(readTodayRules(toStoredTodayRules(rules))).toEqual(rules)
  })

  it('does not trust a version, a record or a shape it does not know', () => {
    const stored = toStoredTodayRules(DEFAULT_TODAY_RULES)

    expect(readTodayRules(null)).toBeNull()
    expect(readTodayRules({ ...stored, version: TODAY_RULES_SCHEMA_VERSION + 1 })).toBeNull()
    expect(readTodayRules({ ...stored, name: 'language' })).toBeNull()
    expect(readTodayRules({ ...stored, rules: { must: stored.rules.must } })).toBeNull()
    expect(readTodayRules({ ...stored, rules: { ...stored.rules, spare: { ...stored.rules.spare, lists: [1] } } })).toBeNull()
    expect(readTodayRules({ ...stored, rules: { ...stored.rules, must: { ...stored.rules.must, timed: 'yes' } } })).toBeNull()
  })
})
