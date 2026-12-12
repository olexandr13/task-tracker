// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { Language, LanguageChoice } from '../core'
import type { LanguageRepository } from '../storage/languageRepository'
import type { LocalStorageSetting } from '../storage/localStorageSetting'
import { expectConsole } from '../test/consoleGuard'
import { useLanguage } from './useLanguage'

/* LANG ids refer to wiki/language.md. The page is drawn in English here (src/test/language.ts), on an English device. */

/** The account's choice, answering at once as a device already holding it does. */
function account(initial: LanguageChoice = null): LanguageRepository & { saved: () => LanguageChoice } {
  let saved = initial
  const listeners = new Set<(choice: LanguageChoice) => void>()
  return {
    subscribe(onLanguage) {
      listeners.add(onLanguage)
      onLanguage(saved)
      return () => listeners.delete(onLanguage)
    },
    async save(next) {
      saved = next
      for (const listener of listeners) listener(next)
    },
    async importLanguage(language: Language) {
      saved ??= language
    },
    saved: () => saved,
  }
}

/** This device's copy, in memory. */
function deviceCopy(initial: LanguageChoice = null): LocalStorageSetting<LanguageChoice> & { held: () => LanguageChoice } {
  let held = initial
  return {
    load: () => held,
    save: (next) => { held = next },
    subscribe: () => () => {},
    held: () => held,
  }
}

describe('the language picked on Settings (LANG-3)', () => {
  it('leaves the page as it is while the account picks the language it is drawn in', () => {
    const repository = account('en')
    const copy = deviceCopy()
    const redraw = vi.fn()
    const options = { copy, redraw }
    const { result } = renderHook(() => useLanguage(repository, undefined, options))

    expect(result.current.choice).toBe('en')
    expect(result.current.isLoading).toBe(false)
    expect(copy.held()).toBe('en')
    expect(redraw).not.toHaveBeenCalled()
  })

  it('draws the page again when the account has picked another language', () => {
    const repository = account('uk')
    const copy = deviceCopy()
    const redraw = vi.fn()
    const options = { copy, redraw }
    renderHook(() => useLanguage(repository, undefined, options))

    expect(copy.held()).toBe('uk')
    expect(redraw).toHaveBeenCalledTimes(1)
  })

  it('keeps a pick in the account and on the device before drawing the page again in it', () => {
    const repository = account()
    const copy = deviceCopy()
    const redraw = vi.fn(() => {
      expect(copy.held()).toBe('uk')
    })
    const options = { copy, redraw }
    const { result } = renderHook(() => useLanguage(repository, undefined, options))

    act(() => { result.current.pick('uk') })

    expect(repository.saved()).toBe('uk')
    expect(redraw).toHaveBeenCalledTimes(1)
  })

  it('follows the device again once none is picked', () => {
    const repository = account('en')
    const copy = deviceCopy('en')
    const redraw = vi.fn()
    const options = { copy, redraw }
    const { result } = renderHook(() => useLanguage(repository, undefined, options))

    act(() => { result.current.pick(null) })

    expect(repository.saved()).toBeNull()
    expect(copy.held()).toBeNull()
    // The device here is English, as the page already is.
    expect(redraw).not.toHaveBeenCalled()
  })

  it('reports a load the account refuses, keeping the language the page is in', () => {
    const copy = deviceCopy('en')
    const redraw = vi.fn()
    const options = { copy, redraw }
    const onProblem = vi.fn()
    const refusing: LanguageRepository = {
      subscribe(_onLanguage, onError) {
        onError(new Error('denied'))
        return () => {}
      },
      save: async () => {},
      importLanguage: async () => {},
    }
    expectConsole('error', 'Could not load the language.')

    const { result } = renderHook(() => useLanguage(refusing, onProblem, options))

    expect(result.current.choice).toBe('en')
    expect(onProblem).toHaveBeenCalledWith('load')
    expect(redraw).not.toHaveBeenCalled()
  })
})
