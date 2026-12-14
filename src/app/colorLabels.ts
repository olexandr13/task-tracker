import type { Hue } from '../core'
import { t } from './language'

/** What each of the app's hues is called, for a colour picker and a screen reader (AREA-15, TAG-26). */
export const HUE_NAMES: Readonly<Record<Hue, string>> = {
  blue: t({ en: 'Blue', uk: 'Синій' }),
  orange: t({ en: 'Orange', uk: 'Помаранчевий' }),
  teal: t({ en: 'Teal', uk: 'Бірюзовий' }),
  amber: t({ en: 'Amber', uk: 'Бурштиновий' }),
  pink: t({ en: 'Pink', uk: 'Рожевий' }),
  green: t({ en: 'Green', uk: 'Зелений' }),
  violet: t({ en: 'Violet', uk: 'Фіолетовий' }),
  red: t({ en: 'Red', uk: 'Червоний' }),
  sky: t({ en: 'Sky', uk: 'Блакитний' }),
  cyan: t({ en: 'Cyan', uk: 'Ціановий' }),
  lime: t({ en: 'Lime', uk: 'Лаймовий' }),
  yellow: t({ en: 'Yellow', uk: 'Жовтий' }),
  purple: t({ en: 'Purple', uk: 'Пурпуровий' }),
  fuchsia: t({ en: 'Fuchsia', uk: 'Фуксія' }),
  brown: t({ en: 'Brown', uk: 'Коричневий' }),
  slate: t({ en: 'Slate', uk: 'Сірий' }),
}

/** What a colour picker's button and panel are called, for what it colours. */
export function colorOf(name: string): string {
  return t({ en: `Color of ${name}`, uk: `Колір «${name}»` })
}
