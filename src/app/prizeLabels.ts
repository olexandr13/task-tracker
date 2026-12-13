import type { PointValue, PrizeKind } from '../core'
import { currencySign } from './rewardLabels'
import { t } from './language'

/**
 * How the two kinds of thing points are spent on read on screen (RWD-40). What
 * each one *is* lives in ../core/prize; wording is presentation, so it stays here.
 */
export interface PrizeKindWords {
  /** What one of them is called, for a button or a message: `prize`, `wish`. */
  readonly one: string
  /** The kind after `of`, which Ukrainian declines: `призу`, `бажання`. */
  readonly oneOf: string
  /** What the box for a new one says. */
  readonly addPlaceholder: string
  /** What this list is for, said in a line under its name. */
  readonly hint: string
  /** What the page says while the list is empty. */
  readonly empty: string
  /** What is said when a name is on either list already. */
  readonly taken: string
}

/** How a price in money works, said on both lists (RWD-47, RWD-49). */
const PRICED_IN_MONEY =
  t({ en: 'Once a point has a value on "Rules", you price each one in money, in any currency set there, and it costs as many points as its money comes to.', uk: 'Щойно бал отримає вартість на сторінці «Правила», кожен можна оцінити в грошах у будь-якій заданій там валюті, і він коштуватиме стільки балів, скільки становить ця сума.' })

export const PRIZE_WORDS: Record<PrizeKind, PrizeKindWords> = {
  prize: {
    one: t({ en: 'prize', uk: 'приз' }),
    oneOf: t({ en: 'prize', uk: 'призу' }),
    addPlaceholder: t({ en: 'Add a prize', uk: 'Додати приз' }),
    hint: t({
      en: `Small things, as often as you can afford them: a square of chocolate, a coffee, five minutes of scrolling. Redeeming one leaves it here for next time. ${PRICED_IN_MONEY}`,
      uk: `Дрібниці — так часто, як можете собі дозволити: шматочок шоколаду, кава, п’ять хвилин гортання стрічки. Обмінений приз лишається тут на наступний раз. ${PRICED_IN_MONEY}`,
    }),
    empty: t({ en: 'No prizes yet. Name one above — a square of chocolate, a coffee — and say what it costs.', uk: 'Призів ще немає. Назвіть один угорі — шматочок шоколаду, каву — і вкажіть ціну.' }),
    taken: t({ en: 'There is a prize called that already.', uk: 'Приз із такою назвою вже є.' }),
  },
  wish: {
    one: t({ en: 'wish', uk: 'бажання' }),
    oneOf: t({ en: 'wish', uk: 'бажання' }),
    addPlaceholder: t({ en: 'Add a wish', uk: 'Додати бажання' }),
    hint: t({
      en: `The big ones, bought once: a new phone, a bicycle, a trip. Buying one takes it off the list and leaves it here as bought. ${PRICED_IN_MONEY}`,
      uk: `Великі речі, які купують один раз: новий телефон, велосипед, подорож. Куплене зникає зі списку й лишається тут як куплене. ${PRICED_IN_MONEY}`,
    }),
    empty: t({ en: 'Nothing wished for yet. Name something big above — a bicycle, a trip — and say what it costs.', uk: 'Бажань ще немає. Назвіть щось велике вгорі — велосипед, подорож — і вкажіть ціну.' }),
    taken: t({ en: 'There is a wish called that already.', uk: 'Бажання з такою назвою вже є.' }),
  },
}

/**
 * What a row priced in money says where no rate counts it in points, so it
 * cannot be bought (RWD-48): why, and what to do about it.
 */
export function describeUncounted(currency: string, value: PointValue | null): string {
  const sign = currencySign(currency)
  return value === null
    ? t({ en: `Priced in ${sign}, and a point has no value yet, so it can't be bought.`, uk: `Ціна в ${sign}, а бал ще не має вартості, тож купити не можна.` })
    : t({
        en: `Priced in ${sign}, which has no rate on "Rules", so it can't be bought. Add one there, or change its price.`,
        uk: `Ціна в ${sign}, для якої немає курсу на сторінці «Правила», тож купити не можна. Додайте курс там або змініть ціну.`,
      })
}

/** The link under such a row, which opens Rules (RWD-48). */
export function describeUncountedLink(currency: string, value: PointValue | null): string {
  return value === null ? t({ en: 'Set what a point is worth', uk: 'Задати вартість бала' }) : t({ en: `Add a rate for ${currencySign(currency)}`, uk: `Додати курс для ${currencySign(currency)}` })
}
