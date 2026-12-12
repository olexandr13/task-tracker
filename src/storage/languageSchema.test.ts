import { describe, expect, it } from 'vitest'
import { LANGUAGE_SCHEMA_VERSION, readLanguage, toStoredLanguage } from './languageSchema'

describe('languageSchema (LANG-3)', () => {
  it('reads back what it saves', () => {
    expect(readLanguage(toStoredLanguage('uk'))).toBe('uk')
    expect(readLanguage(toStoredLanguage('en'))).toBe('en')
  })

  it('keeps no record while none is picked', () => {
    expect(toStoredLanguage(null)).toBeNull()
  })

  it('reads an unknown version or language as none picked', () => {
    expect(readLanguage({ version: LANGUAGE_SCHEMA_VERSION + 1, name: 'language', language: 'uk' })).toBeNull()
    expect(readLanguage({ version: LANGUAGE_SCHEMA_VERSION, name: 'language', language: 'ru' })).toBeNull()
    expect(readLanguage('uk')).toBeNull()
  })
})
