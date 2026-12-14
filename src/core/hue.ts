/**
 * The app's eight hues, by name: what an area of life (AREA-15) or a tag
 * (TAG-26) can be coloured. A name rather than a place in a list, so what is
 * saved survives the palette being reordered; what each looks like is the
 * screen's business. The order is the one automatic colours are handed out in.
 */
export const HUES = ['blue', 'orange', 'teal', 'amber', 'pink', 'green', 'violet', 'red'] as const

export type Hue = (typeof HUES)[number]

export function isHue(value: unknown): value is Hue {
  return typeof value === 'string' && (HUES as readonly string[]).includes(value)
}
