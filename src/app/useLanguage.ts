import { useCallback, useEffect, useRef, useState } from 'react'
import { resolveLanguage, type LanguageChoice } from '../core'
import { deviceStorage } from '../storage/deviceStorage'
import type { LanguageRepository } from '../storage/languageRepository'
import type { LocalStorageSetting } from '../storage/localStorageSetting'
import { currentLanguage, devicePreferences } from './language'
import { pageSnapshot } from './pageSnapshot'
import { ignoreProblems, type ReportProblem } from './storageProblem'

export interface LanguageSetting {
  /** The language the account picked, or null for the device's (LANG-3). */
  readonly choice: LanguageChoice
  /** Whether the account has yet to say. */
  readonly isLoading: boolean
  /** Picks a language, or none to follow the device; the page is drawn again in it. */
  readonly pick: (choice: LanguageChoice) => void
}

interface LanguageOptions {
  /** This device's copy of the choice, read as the page loads (STORE-73). */
  readonly copy?: LocalStorageSetting<LanguageChoice>
  /** Draws the page again, in the language the copy now says. */
  readonly redraw?: () => void
}

function reloadPage(): void {
  // The picture of the page kept for a reload (UI-86) is in the other language.
  pageSnapshot.drop()
  window.location.reload()
}

/**
 * The language picked on Settings (LANG-3), heard from the account as it
 * changes — here, in another tab or on another device.
 *
 * The page settles its language as it loads (./language), from this device's
 * copy of the choice. Whatever the account says is copied here, and when it
 * makes the page's language a different one the page is drawn again in it.
 * Picking works the same way round: saved to the account, which answers at once
 * with the choice before the service has it, so the page is only drawn again
 * once the choice is safely kept here and will be there after the reload.
 */
export function useLanguage(
  repository: LanguageRepository,
  onProblem: ReportProblem = ignoreProblems,
  { copy = deviceStorage.language, redraw = reloadPage }: LanguageOptions = {},
): LanguageSetting {
  // Boxed, there being nothing to tell none picked from not knowing yet.
  const [saved, setSaved] = useState<{ of: LanguageChoice } | null>(null)
  const redrawn = useRef(false)

  useEffect(() => {
    return repository.subscribe(
      (choice) => {
        setSaved({ of: choice })
        copy.save(choice)
        if (!redrawn.current && resolveLanguage(choice, devicePreferences()) !== currentLanguage()) {
          redrawn.current = true
          redraw()
        }
      },
      (error) => {
        console.error('Could not load the language.', error)
        setSaved({ of: copy.load() })
        onProblem('load')
      },
    )
  }, [repository, onProblem, copy, redraw])

  const pick = useCallback(
    (choice: LanguageChoice) => {
      setSaved({ of: choice })
      repository.save(choice).catch((error: unknown) => {
        console.error('Could not save the language.', error)
        onProblem('save')
      })
    },
    [repository, onProblem],
  )

  return { choice: saved?.of ?? copy.load(), isLoading: saved === null, pick }
}
