import {
  bonusPeriod,
  CASE_DAILY_ID,
  CASE_MUST_ID,
  CASE_NICE_ID,
  CASE_TODAY_ID,
  CASE_WEEK_ID,
  isSkipPenalty,
  moneyFor,
  toLocalDay,
  type CurrencyRate,
  type LocalDay,
  type Money,
  type Period,
  type PointValue,
  type Redemption,
  type Repeat,
  type TaskId,
} from '../core'
import { describeDueDate } from './dueLabels'
import { plural, t } from './language'

/**
 * How points read on screen. The rules for earning and spending them live in
 * ../core; wording is presentation, so it stays here.
 */

/** What each period's bonus reads as, where a task's title would be (RWD-28). */
export const BONUS_TITLES: Record<Period, string> = {
  today: t({ en: 'All of Today done', uk: 'Усе в «Сьогодні» виконано' }),
  week: t({ en: 'All of this week done', uk: 'Усе на цей тиждень виконано' }),
  month: t({ en: 'All of this month done', uk: 'Усе на цей місяць виконано' }),
}

/** What each period is called in a sentence about it: `clearing This week`. */
export const PERIOD_NAMES: Record<Period, string> = {
  today: t({ en: 'Today', uk: 'Сьогодні' }),
  week: t({ en: 'This week', uk: 'Цей тиждень' }),
  month: t({ en: 'This month', uk: 'Цей місяць' }),
}

/** What each period's bonus is called where it is set, and on the tiles (RWD-30). */
export const BONUS_LABELS: Record<Period, string> = {
  today: t({ en: `${PERIOD_NAMES.today} cleared`, uk: '«Сьогодні» виконано' }),
  week: t({ en: `${PERIOD_NAMES.week} cleared`, uk: 'Тиждень виконано' }),
  month: t({ en: `${PERIOD_NAMES.month} cleared`, uk: 'Місяць виконано' }),
}

/** What each bonus is for, said in full under its name. */
export const BONUS_HINTS: Record<Period, string> = {
  today: t({ en: 'Earned once a day, the moment everything in Today is done.', uk: 'Нараховується раз на день, щойно все в «Сьогодні» виконано.' }),
  week: t({ en: 'Earned once a week, the moment everything this week asks for is done.', uk: 'Нараховується раз на тиждень, щойно виконано все, що вимагає цей тиждень.' }),
  month: t({ en: 'Earned once a month, the moment everything this month asks for is done.', uk: 'Нараховується раз на місяць, щойно виконано все, що вимагає цей місяць.' }),
}

/** What a bonus row on Rules says beside its name once the period has paid it (RWD-39). */
export const BONUS_EARNED_TAGS: Record<Period, string> = {
  today: t({ en: 'Earned today', uk: 'Отримано сьогодні' }),
  week: t({ en: 'Earned this week', uk: 'Отримано цього тижня' }),
  month: t({ en: 'Earned this month', uk: 'Отримано цього місяця' }),
}

/** What the reward for new tasks does, under its name on Rules (RWD-45). */
export const NEW_TASK_REWARD_HINT =
  t({ en: 'Every task you add starts with these points. You can still change them on the task. Tasks you already have keep theirs.', uk: 'Кожне нове завдання починається з цими балами. Їх можна змінити на самому завданні. Наявні завдання зберігають свої.' })

/** The Must do case, where a task's title would be: called a case, so it is not read as a task (RWD-44). */
export const CASE_MUST_TITLE = t({ en: 'Must do case', uk: 'Кейс «Обов’язкові»' })

/** The Nice to do case, where a task's title would be (RWD-44). */
export const CASE_NICE_TITLE = t({ en: 'Nice to do case', uk: 'Кейс «Гарно зробити»' })

/** What an opened case reads as, where a task's title would be (RWD-44). */
export const CASE_TODAY_TITLE = t({ en: 'Payday', uk: 'Зарплата' })

/** The Drop, where a task's title would be (RWD-44). */
export const CASE_DAILY_TITLE = t({ en: 'Drop', uk: 'Сюрприз' })

/** The Haul, where a task's title would be (RWD-44). */
export const CASE_WEEK_TITLE = t({ en: 'Haul', uk: 'Улов' })

/**
 * The title a ledger row carries: the task's, what the bonus was for (RWD-28),
 * or Cases a cleared day earned the key to (RWD-44).
 */
export function describeEarningTitle(taskId: TaskId, taskTitles: ReadonlyMap<TaskId, string>): string {
  const period = bonusPeriod(taskId)
  if (period !== null) return BONUS_TITLES[period]
  if (taskId === CASE_MUST_ID) return CASE_MUST_TITLE
  if (taskId === CASE_NICE_ID) return CASE_NICE_TITLE
  if (taskId === CASE_TODAY_ID) return CASE_TODAY_TITLE
  if (taskId === CASE_DAILY_ID) return CASE_DAILY_TITLE
  if (taskId === CASE_WEEK_ID) return CASE_WEEK_TITLE
  return taskTitles.get(taskId) ?? t({ en: 'Deleted task', uk: 'Видалене завдання' })
}

/**
 * Where a number's thousands are set apart: a space that a line never breaks
 * at, so `1 000 000` stays one number — read the same whichever way the reader's
 * country writes a decimal point, as a comma or a dot would not be. A whole
 * space, not the narrow one typesetting asks for: in the system font that is
 * under two pixels, and the figures run back together.
 */
const THOUSANDS = '\u00A0'

/**
 * An amount, its thousands set apart: `1 730`, `1 000 000`, and the pennies
 * only when there are any — `62.50`. Every number the rewards spell out —
 * points, money, what is still to go — is written this way (RWD-46).
 */
export function describeAmount(amount: number): string {
  const pennies = Number.isInteger(amount) ? 0 : 2
  return amount
    .toLocaleString('en-US', { minimumFractionDigits: pennies, maximumFractionDigits: pennies })
    .replaceAll(',', THOUSANDS)
}

/** `1 point`, `5 points`, `-3 points`, `1 000 points`. */
export function describePoints(points: number): string {
  return `${describeAmount(points)} ${plural(Math.abs(points), { en: ['point', 'points'], uk: ['бал', 'бали', 'балів'] })}`
}

/**
 * What the reward panel says the points are for, on the line above the number
 * (RWD-43). A task that comes round earns them again on every completion; a
 * task that happens once earns them the once, so it is not told about times
 * there will not be.
 */
export function describeRewardHint(repeat: Repeat | null): string {
  return repeat === null ? t({ en: 'Points when it is done', uk: 'Бали, коли виконано' }) : t({ en: 'Points each time it is done', uk: 'Бали щоразу, коли виконано' })
}

/** What a completion earns, as a row spells it out under its star: `+5`. */
export function describeReward(points: number): string {
  return `+${String(points)}`
}

/**
 * What skipping a habit costs, as the Skip button spells it out beside its name
 * (HAB-34): `−2`, with a minus sign rather than a hyphen.
 */
export function describeSkipCost(points: number): string {
  return `−${describeAmount(points)}`
}

/**
 * What a History row says points were taken for, where they were taken for a
 * skip (HAB-34): `Skipped “stretch”`, from the title the record keeps. A
 * redemption reads as its note.
 */
export function describeRedemptionTitle(redemption: Redemption): string {
  return isSkipPenalty(redemption) ? t({ en: `Skipped “${redemption.note}”`, uk: `Пропущено «${redemption.note}»` }) : redemption.note
}

/** What the toast says once a skip has cost points (HAB-34): `Skipped “stretch” and lost 2 points`. */
export function describeSkipCharged(title: string, points: number): string {
  return t({ en: `Skipped “${title}” and lost ${describePoints(points)}`, uk: `Пропущено «${title}», втрачено ${describePoints(points)}` })
}

/** What a skip button says it will cost, for its tooltip and a screen reader: `It costs 2 points`. */
export function describeSkipCostHint(points: number): string {
  return t({ en: `It costs ${describePoints(points)}`, uk: `Коштує ${describePoints(points)}` })
}

/** The day something was redeemed: Today, Yesterday, or a short date, as a due date reads. */
export function describeRedeemedAt(redeemedAt: string, now: Date): string {
  return describeDueDate(toLocalDay(new Date(redeemedAt)), now)
}

/** The day a wish was bought: `Bought today`, `Bought 12 Sep` (RWD-40). */
export function describeBoughtOn(boughtAt: string, now: Date): string {
  const day = describeDueDate(toLocalDay(new Date(boughtAt)), now)
  return t({ en: `Bought ${day.toLowerCase()}`, uk: `Куплено ${day.toLowerCase()}` })
}

/** The day a completion earned its points: Today, Yesterday, or a short date. */
export function describeEarnedOn(day: LocalDay, now: Date): string {
  return describeDueDate(day, now)
}

/** Each currency's sign, worked out once: asking `Intl` for it is not free. */
const signs = new Map<string, string>()

/**
 * The sign a currency is written with (RWD-50): `₴` for UAH, `$` for USD, `€`
 * for EUR, `zł` for PLN — whichever currency code the browser knows one for —
 * or the currency as it was written where it is no code, or a code with no
 * sign of its own: `CHF`, `hours`, `€`.
 */
export function currencySign(currency: string): string {
  const written = currency.trim()
  if (!/^[a-z]{3}$/iu.test(written)) return written

  let sign = signs.get(written)
  if (sign === undefined) {
    try {
      sign =
        new Intl.NumberFormat('en', { style: 'currency', currency: written, currencyDisplay: 'narrowSymbol' })
          .formatToParts(1)
          .find((part) => part.type === 'currency')?.value ?? written
    } catch {
      // A code no currency has.
      sign = written
    }
    signs.set(written, sign)
  }
  return sign
}

/**
 * A number with its currency (RWD-50): a sign of one character goes in front,
 * as on a price tag — `$1 000`, `₴62.50`, `-$5` — and anything longer after it,
 * as a word would — `100 zł`, `30 CHF`, `3 hours`.
 */
function withCurrency(amount: string, currency: string): string {
  const sign = currencySign(currency)
  if ([...sign].length !== 1) return `${amount} ${sign}`
  return amount.startsWith('-') ? `-${sign}${amount.slice(1)}` : `${sign}${amount}`
}

/**
 * What this many points come to in money, in the main currency: `₴25`,
 * `₴0.21`, `₴1 730`. Null while nothing says what a point is worth, which is
 * where the money is left unsaid rather than shown as nothing (RWD-32).
 * Pennies are only spelled out when there are any.
 */
export function describeMoney(points: number, value: PointValue | null): string | null {
  const money = moneyFor(points, value)
  if (money === null || value === null) return null
  return describeMoneyAmount({ amount: money, currency: value.currency })
}

/** An amount of money with its currency: `₴30 000`, `$62.50`, `100 zł` (RWD-46, RWD-50). */
export function describeMoneyAmount(money: Money): string {
  return withCurrency(describeAmount(money.amount), money.currency)
}

/**
 * What one of another currency is worth in the main one, to as many as four
 * places where it has them: `₴41.50`, `$0.0241`.
 */
function describeRateAmount(amount: number, currency: string): string {
  const places = Number.isInteger(amount) ? 0 : 2
  const written = amount
    .toLocaleString('en-US', { minimumFractionDigits: places, maximumFractionDigits: 4 })
    .replaceAll(',', THOUSANDS)
  return withCurrency(written, currency)
}

/** The rate itself, as the rules page says it: `1 point = ₴2.50`. */
export function describePointValue(value: PointValue): string {
  return t({ en: `1 point = ${describeMoney(1, value) ?? ''}`, uk: `1 бал = ${describeMoney(1, value) ?? ''}` })
}

/** What one of another currency is worth, as Rules and the lists say it: `$1 = ₴41.50` (RWD-49). */
export function describeCurrencyRate(rate: CurrencyRate, value: PointValue): string {
  return `${withCurrency('1', rate.currency)} = ${describeRateAmount(rate.amount, value.currency)}`
}
