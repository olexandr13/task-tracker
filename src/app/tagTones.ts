import type { Hue } from '../core'
import { hueChartColor } from './chartColors'

/**
 * What a coloured tag looks like (TAG-26): its label filled with its hue — the
 * very colour of its swatch in the colour panel — the name in whichever of
 * white or near-black reads on it, and its `#` glyph in the hue itself. The
 * hues are the charts' and the tags' own (./chartColors), each with its own step
 * for the dark theme. The glyphs are written out whole, as Tailwind finds only
 * classes it can read in the source.
 */
const GLYPHS: Readonly<Record<Hue, string>> = {
  blue: 'text-[#2a78d6] dark:text-[#3987e5]',
  orange: 'text-[#eb6834] dark:text-[#d95926]',
  teal: 'text-[#1baf7a] dark:text-[#199e70]',
  amber: 'text-[#eda100] dark:text-[#c98500]',
  pink: 'text-[#e87ba4] dark:text-[#d55181]',
  green: 'text-[#008300] dark:text-[#2fa52f]',
  violet: 'text-[#4a3aa7] dark:text-[#9085e9]',
  red: 'text-[#e34948] dark:text-[#e66767]',
  sky: 'text-[#2f9fe0] dark:text-[#45b0ee]',
  cyan: 'text-[#0f9aae] dark:text-[#1fb3c8]',
  lime: 'text-[#7aad1a] dark:text-[#8cc33a]',
  yellow: 'text-[#e3c02a] dark:text-[#d4b42a]',
  purple: 'text-[#9447c9] dark:text-[#ad78e0]',
  fuchsia: 'text-[#c43aa6] dark:text-[#d665bf]',
  brown: 'text-[#8f5b35] dark:text-[#a8764c]',
  slate: 'text-[#64748b] dark:text-[#8794a8]',
}

/** A tag with no colour: the plain grey it always had. */
const PLAIN_GLYPH = 'text-neutral-400 dark:text-neutral-500'

/**
 * The background and text of a label carrying a tag of this colour: `plain`,
 * the label's own grey, while it has none.
 */
export function tagChipTone(color: Hue | null, plain: string): string {
  if (color === null) return plain
  const { fill, ink } = hueChartColor(color)
  return `${fill} ${ink}`
}

/** The colour of the `#` glyph marking a tag. */
export function tagGlyphTone(color: Hue | null): string {
  return color === null ? PLAIN_GLYPH : GLYPHS[color]
}

/** A dot of the tag's colour, or null while it has none. */
export function tagDotTone(color: Hue | null): string | null {
  return color === null ? null : hueChartColor(color).fill
}
