import { describe, expect, it } from 'vitest'
import { isLanguage, languageFromPreferences, resolveLanguage } from './language'

describe('languageFromPreferences (LANG-2)', () => {
  it('takes the first preferred language the app is written in', () => {
    expect(languageFromPreferences(['uk-UA', 'en-US'])).toBe('uk')
    expect(languageFromPreferences(['de-DE', 'uk', 'en'])).toBe('uk')
    expect(languageFromPreferences(['en-GB', 'uk-UA'])).toBe('en')
  })

  it('reads the language part alone, in any case', () => {
    expect(languageFromPreferences(['UK-ua'])).toBe('uk')
  })

  it('falls back to English when none is known', () => {
    expect(languageFromPreferences(['de-DE', 'pl'])).toBe('en')
    expect(languageFromPreferences([])).toBe('en')
  })
})

describe('resolveLanguage (LANG-2)', () => {
  it('follows the account’s choice over the device', () => {
    expect(resolveLanguage('en', ['uk-UA'])).toBe('en')
    expect(resolveLanguage('uk', ['en-US'])).toBe('uk')
  })

  it('follows the device while the account has no choice', () => {
    expect(resolveLanguage(null, ['uk-UA'])).toBe('uk')
    expect(resolveLanguage(null, ['en-US'])).toBe('en')
  })
})

describe('isLanguage', () => {
  it('knows only the languages the app is written in', () => {
    expect(isLanguage('uk')).toBe(true)
    expect(isLanguage('en')).toBe(true)
    expect(isLanguage('ru')).toBe(false)
    expect(isLanguage(1)).toBe(false)
  })
})
