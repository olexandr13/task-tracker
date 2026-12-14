import type { Hue } from '../core'

/**
 * What a coloured tag looks like (TAG-26): its label tinted with its hue, the
 * name still in the page's own ink so it reads on every one of them, and its
 * `#` glyph in the hue itself. The hues are the charts' (./chartColors), each
 * with its own step for the dark theme. Written out whole, as Tailwind finds
 * only classes it can read in the source.
 */
interface TagTone {
  /** The background and text of a label carrying the tag. */
  readonly chip: string
  /** The `#` glyph marking the tag. */
  readonly glyph: string
  /** A dot of the hue, beside the tag's name in a list of them. */
  readonly dot: string
}

const INK = 'text-neutral-700 dark:text-neutral-200'

const TAG_TONES: Readonly<Record<Hue, TagTone>> = {
  blue: { chip: `bg-[#2a78d6]/15 dark:bg-[#3987e5]/25 ${INK}`, glyph: 'text-[#2a78d6] dark:text-[#3987e5]', dot: 'bg-[#2a78d6] dark:bg-[#3987e5]' },
  orange: { chip: `bg-[#eb6834]/15 dark:bg-[#d95926]/25 ${INK}`, glyph: 'text-[#eb6834] dark:text-[#d95926]', dot: 'bg-[#eb6834] dark:bg-[#d95926]' },
  teal: { chip: `bg-[#1baf7a]/15 dark:bg-[#199e70]/25 ${INK}`, glyph: 'text-[#1baf7a] dark:text-[#199e70]', dot: 'bg-[#1baf7a] dark:bg-[#199e70]' },
  amber: { chip: `bg-[#eda100]/20 dark:bg-[#c98500]/25 ${INK}`, glyph: 'text-[#eda100] dark:text-[#c98500]', dot: 'bg-[#eda100] dark:bg-[#c98500]' },
  pink: { chip: `bg-[#e87ba4]/20 dark:bg-[#d55181]/25 ${INK}`, glyph: 'text-[#e87ba4] dark:text-[#d55181]', dot: 'bg-[#e87ba4] dark:bg-[#d55181]' },
  green: { chip: `bg-[#008300]/15 dark:bg-[#008300]/30 ${INK}`, glyph: 'text-[#008300] dark:text-[#2fa52f]', dot: 'bg-[#008300] dark:bg-[#008300]' },
  violet: { chip: `bg-[#4a3aa7]/15 dark:bg-[#9085e9]/25 ${INK}`, glyph: 'text-[#4a3aa7] dark:text-[#9085e9]', dot: 'bg-[#4a3aa7] dark:bg-[#9085e9]' },
  red: { chip: `bg-[#e34948]/15 dark:bg-[#e66767]/25 ${INK}`, glyph: 'text-[#e34948] dark:text-[#e66767]', dot: 'bg-[#e34948] dark:bg-[#e66767]' },
}

/** A tag with no colour: the plain grey it always had. */
const PLAIN_GLYPH = 'text-neutral-400 dark:text-neutral-500'

/**
 * The background and text of a label carrying a tag of this colour: `plain`,
 * the label's own grey, while it has none.
 */
export function tagChipTone(color: Hue | null, plain: string): string {
  return color === null ? plain : TAG_TONES[color].chip
}

/** The colour of the `#` glyph marking a tag. */
export function tagGlyphTone(color: Hue | null): string {
  return color === null ? PLAIN_GLYPH : TAG_TONES[color].glyph
}

/** A dot of the tag's colour, or null while it has none. */
export function tagDotTone(color: Hue | null): string | null {
  return color === null ? null : TAG_TONES[color].dot
}
