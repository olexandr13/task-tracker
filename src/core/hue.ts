/**
 * The app's hues, by name: what an area of life (AREA-15) or a tag (TAG-26)
 * can be coloured. A name rather than a place in a list, so what is saved
 * survives the palette being reordered; what each looks like is the screen's
 * business.
 *
 * The first eight are the wheel's (`WHEEL_HUES`), in the order automatic
 * colours are handed out in, chosen to stay apart side by side; the rest are
 * for tags alone, which never sit side by side in a chart.
 */
export const WHEEL_HUES = ['blue', 'orange', 'teal', 'amber', 'pink', 'green', 'violet', 'red'] as const

export const HUES = [...WHEEL_HUES, 'sky', 'cyan', 'lime', 'yellow', 'purple', 'fuchsia', 'brown', 'slate'] as const

export type Hue = (typeof HUES)[number]

export type WheelHue = (typeof WHEEL_HUES)[number]

export function isHue(value: unknown): value is Hue {
  return typeof value === 'string' && (HUES as readonly string[]).includes(value)
}

export function isWheelHue(value: unknown): value is WheelHue {
  return typeof value === 'string' && (WHEEL_HUES as readonly string[]).includes(value)
}
