import { resolveLanguage, type Language } from '../core'
import { deviceStorage } from '../storage/deviceStorage'

/**
 * The language the page is drawn in (LANG-1), and how its words are said in it.
 *
 * It is settled once, as the page loads — from this device's copy of the
 * account's choice, or else the device's own languages (LANG-2) — and stays for
 * the life of the page: picking another draws the page again (LANG-3). So the
 * words can stay what they are, constants and plain functions, with nothing to
 * re-render when the language changes.
 *
 * Every module with words imports this one, so it is settled before any of them
 * is: a constant such as `t({ en: 'Today', uk: 'Сьогодні' })` is already in it.
 */

/** What this device says it prefers, most wanted first. */
export function devicePreferences(): readonly string[] {
  if (typeof navigator === 'undefined') return []
  return navigator.languages.length > 0 ? navigator.languages : [navigator.language]
}

let current: Language = resolveLanguage(deviceStorage.language.load(), devicePreferences())

/** The language the page is drawn in. */
export function currentLanguage(): Language {
  return current
}

/**
 * Draws whatever is said from now on in `language`. Only for the tests, which
 * are written in English whatever the machine running them prefers
 * (`src/test/language.ts`), and for a test of the Ukrainian itself; the app
 * settles its language as it loads, and reloads to change it.
 */
export function setLanguageForTests(language: Language): void {
  current = language
}

/** The locale dates, times and numbers are written in (LANG-5): `en` or `uk`. */
export function locale(): string {
  return current
}

/** A piece of the app's wording, in every language it is written in. */
export interface Words {
  readonly en: string
  readonly uk: string
}

/** The words in the page's language. */
export function t(words: Words): string {
  return words[current]
}

/**
 * A noun's forms for counting, in every language: English has one and many,
 * Ukrainian one (`1 завдання`), a few (`2 завдання`) and many (`5 завдань`).
 */
export interface Counted {
  readonly en: readonly [one: string, other: string]
  readonly uk: readonly [one: string, few: string, many: string]
}

/** The form of the noun that goes with `count` in the page's language: `task`, `tasks`; `завдання`, `завдань`. */
export function plural(count: number, forms: Counted): string {
  const rule = new Intl.PluralRules(current).select(count)
  if (current === 'uk') {
    const [one, few, many] = forms.uk
    // A fraction is `other`, said as a few are: `1,5 години`.
    return rule === 'one' ? one : rule === 'many' ? many : few
  }
  const [one, other] = forms.en
  return rule === 'one' ? one : other
}
