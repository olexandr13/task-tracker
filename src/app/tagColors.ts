import { createContext, useContext } from 'react'
import type { Hue } from '../core'

/**
 * The colour of every tag that has one (TAG-26), by its name in lower case, as
 * `tagColors` gives them — for whatever draws a tag deep inside a row, a panel
 * or a page to ask without every list between handing it down. The screen
 * provides it; drawn on its own, as in a test, no tag has a colour.
 */
export const TagColorsContext = createContext<ReadonlyMap<string, Hue>>(new Map())

/** The tags' colours, as the screen it is drawn on has them. */
export function useTagColors(): ReadonlyMap<string, Hue> {
  return useContext(TagColorsContext)
}

/** The colour of the tag of this name, whatever its case, or null for none. */
export function tagColorOf(colors: ReadonlyMap<string, Hue>, name: string): Hue | null {
  return colors.get(name.toLowerCase()) ?? null
}
