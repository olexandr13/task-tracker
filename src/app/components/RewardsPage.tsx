import {
  affordablePrizes,
  nextPrize,
  pointsBalance,
  pointsShort,
  prizesOfKind,
  rewardTotals,
  type PeriodBonuses,
  type PointValue,
  type Prize,
  type Redemption,
  type RewardEntry,
} from '../../core'
import { describeCasesOffer } from '../caseLabels'
import { describeAmount, describeMoney, describePoints } from '../rewardLabels'
import { VIEW_LABELS } from '../view'
import { BonusTiles } from './BonusTiles'
import { CasesIcon } from './CasesIcon'
import { GiftIcon } from './GiftIcon'
import { InfoButton } from './InfoButton'
import { RewardTotals } from './RewardTotals'
import { StarIcon } from './StarIcon'
import { TrophyIcon } from './TrophyIcon'
import { plural, t } from '../language'

interface RewardsPageProps {
  entries: readonly RewardEntry[]
  redemptions: readonly Redemption[]
  /** Both lists of what points are spent on (RWD-40), for what the balance reaches. */
  prizes: readonly Prize[]
  /** What clearing each period earns (RWD-24, RWD-29). */
  bonuses: PeriodBonuses
  /** What one point is worth, or null while nothing says (RWD-31). */
  pointValue: PointValue | null
  /** The moment the totals are counted for: which day, week, month and year it is. */
  now: Date
  /**
   * What a cleared day's key plays for, and where Cases stands (CHST-22);
   * null while Cases is switched off on Settings (FEAT-3).
   */
  cases: {
    readonly today: { readonly least: number; readonly most: number }
    readonly daily: { readonly least: number; readonly most: number }
    /** The Haul’s range on Monday, or null while that case is only planned (CHST-30). */
    readonly share: { readonly least: number; readonly most: number } | null
    readonly waiting: boolean
    readonly gave: number | null
  } | null
  onOpenPrizes: () => void
  onOpenWishlist: () => void
  /** Opens Cases, a cleared day's key in hand. */
  onOpenCases: () => void
  /** Opens the rules, to set what a period is worth. */
  onOpenRules: () => void
}

const heading = 'text-sm font-medium text-neutral-700 dark:text-neutral-300'
const card = 'rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900'
const link =
  'rounded-lg text-sm text-blue-600 underline-offset-2 transition-colors hover:underline dark:text-blue-400'
const note = 'text-xs text-neutral-500 dark:text-neutral-400'

/**
 * How the points stand, which is what Rewards opens on: the balance and what it
 * comes to in money, what each period has earned, what finishing a whole period
 * pays on top and whether it has paid out yet, and what the balance reaches on
 * each of the two lists (RWD-30).
 *
 * Nothing is spent here and nothing is set here: spending is the prizes' and the
 * wishlist's (RWD-36), the rows behind the totals are the history's (RWD-38),
 * and the amounts are the rules' (RWD-39). This page is the answer to "where am I?".
 */
export function RewardsPage({
  entries,
  redemptions,
  prizes,
  bonuses,
  pointValue,
  now,
  cases,
  onOpenPrizes,
  onOpenWishlist,
  onOpenCases,
  onOpenRules,
}: RewardsPageProps) {
  const balance = pointsBalance(entries, redemptions)
  const worth = describeMoney(balance, pointValue)
  const withinReach = affordablePrizes(prizesOfKind(prizes, 'prize', pointValue), balance, pointValue)
  const wishes = prizesOfKind(prizes, 'wish', pointValue)
  const saving = nextPrize(wishes, balance, pointValue) ?? nextPrize(prizesOfKind(prizes, 'prize', pointValue), balance, pointValue)

  return (
    <div className="flex flex-col gap-6">
      <section aria-label={t({ en: 'Balance', uk: 'Баланс' })} className={`${card} flex flex-col gap-1 px-4 py-3.5`}>
        <div className="flex items-start justify-between gap-2">
          <p className="flex items-baseline gap-2">
            <span className="text-3xl font-semibold text-neutral-900 tabular-nums dark:text-neutral-100">{describeAmount(balance)}</span>
            <span className="text-sm text-neutral-500 dark:text-neutral-400">
              {t({ en: `${plural(Math.abs(balance), { en: ['point', 'points'], uk: ['бал', 'бали', 'балів'] })} to spend`, uk: `${plural(Math.abs(balance), { en: ['point', 'points'], uk: ['бал', 'бали', 'балів'] })} на витрати` })}
            </span>
          </p>
          <InfoButton label={t({ en: 'Rewards', uk: 'Нагороди' })}>
            <p className="flex items-center gap-1.5">
              <StarIcon className="size-3.5 shrink-0" />
              {t({ en: 'Give a task a reward with its star, and every time it is done earns its points here.', uk: 'Дайте завданню нагороду зірочкою, і кожне його виконання приноситиме сюди бали.' })}
            </p>
            <h3 className="mt-1 text-sm font-medium text-neutral-900 dark:text-neutral-100">
              {t({ en: 'Finish everything, earn extra', uk: 'Виконайте все — отримайте більше' })}
            </h3>
            <p>{t({ en: 'An extra bonus on top of what the tasks themselves earn, paid once everything in the period is done.', uk: 'Додатковий бонус понад те, що дають самі завдання, — нараховується, щойно все за період виконано.' })}</p>
          </InfoButton>
        </div>
        {worth !== null && (
          <p className="text-sm text-neutral-500 tabular-nums dark:text-neutral-400">{t({ en: `worth ${worth}`, uk: `це ${worth}` })}</p>
        )}
      </section>

      <section aria-label={t({ en: 'Earned', uk: 'Зароблено' })} className="flex flex-col gap-2">
        <h2 className={heading}>{t({ en: 'Earned', uk: 'Зароблено' })}</h2>
        <RewardTotals totals={rewardTotals(entries, redemptions, now)} />
      </section>

      <section aria-label={t({ en: 'Bonuses', uk: 'Бонуси' })} className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className={heading}>{t({ en: 'Finish everything, earn extra', uk: 'Виконайте все — отримайте більше' })}</h2>
          <button type="button" onClick={onOpenRules} className={link}>
            {bonuses.today === null && bonuses.week === null && bonuses.month === null ? t({ en: 'Set a bonus', uk: 'Задати бонус' }) : t({ en: 'Change', uk: 'Змінити' })}
          </button>
        </div>
        <BonusTiles bonuses={bonuses} entries={entries} now={now} />
      </section>

      {cases !== null && (
        <section aria-label={t({ en: 'Cases', uk: 'Кейси' })} className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className={`${heading} flex items-center gap-2`}>
              <CasesIcon className="size-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
              {VIEW_LABELS['rewards/cases']}
            </h2>
            <button type="button" onClick={onOpenCases} className={link}>
              {cases.waiting ? t({ en: 'Open it', uk: 'Відкрити його' }) : t({ en: 'Open', uk: 'Відкрити' })}
            </button>
          </div>
          <div
            className={`${card} flex items-center justify-between gap-3 px-4 py-3.5 ${
              cases.waiting ? 'border-amber-300 bg-amber-50 dark:border-amber-700/60 dark:bg-amber-950/30' : ''
            }`}
          >
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-sm text-neutral-900 dark:text-neutral-100">
                {cases.gave !== null
                  ? t({ en: `Opened today, for ${describePoints(cases.gave)}.`, uk: `Відкрито сьогодні, отримано ${describePoints(cases.gave)}.` })
                  : cases.waiting
                    ? t({ en: 'A case is waiting.', uk: 'Кейс чекає.' })
                    : t({ en: 'Finish everything in Today to earn a case.', uk: 'Виконайте все в «Сьогодні», щоб отримати кейс.' })}
              </p>
              <p className={note}>{describeCasesOffer(cases.today, cases.daily, cases.share)}</p>
            </div>
          </div>
        </section>
      )}

      <section aria-label={t({ en: 'Spending', uk: 'Витрати' })} className="grid gap-2 sm:grid-cols-2">
        <div className={`${card} flex flex-col gap-1.5 px-4 py-3.5`}>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className={`${heading} flex items-center gap-2`}>
              <GiftIcon className="size-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
              {VIEW_LABELS['rewards/prizes']}
            </h2>
            <button type="button" onClick={onOpenPrizes} className={link}>
              {withinReach.length > 0 ? t({ en: 'Spend points', uk: 'Витратити бали' }) : t({ en: 'Open', uk: 'Відкрити' })}
            </button>
          </div>
          <p className="text-sm text-neutral-900 dark:text-neutral-100">
            {prizesOfKind(prizes, 'prize', pointValue).length === 0
              ? t({ en: 'Nothing to spend points on yet.', uk: 'Поки нема на що витрачати бали.' })
              : withinReach.length === 0
                ? t({ en: 'Nothing within reach yet.', uk: 'Поки нічого не по кишені.' })
                : t({ en: `Within reach: ${withinReach.map((prize) => prize.name).join(', ')}`, uk: `По кишені: ${withinReach.map((prize) => prize.name).join(', ')}` })}
          </p>
          <p className={note}>{t({ en: 'Small things, as often as you can afford them.', uk: 'Дрібниці — так часто, як можете собі дозволити.' })}</p>
        </div>

        <div className={`${card} flex flex-col gap-1.5 px-4 py-3.5`}>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className={`${heading} flex items-center gap-2`}>
              <TrophyIcon className="size-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
              {VIEW_LABELS['rewards/wishlist']}
            </h2>
            <button type="button" onClick={onOpenWishlist} className={link}>
              {wishes.length === 0 ? t({ en: 'Add a wish', uk: 'Додати бажання' }) : t({ en: 'Open', uk: 'Відкрити' })}
            </button>
          </div>
          <p className="text-sm text-neutral-900 dark:text-neutral-100">
            {saving === null
              ? wishes.length === 0
                ? t({ en: 'Nothing wished for yet.', uk: 'Бажань ще немає.' })
                : t({ en: 'Everything on it is within reach.', uk: 'Усе в ньому по кишені.' })
              : t({ en: `Saving up for ${saving.name}: ${describePoints(pointsShort(saving, balance, pointValue) ?? 0)} to go.`, uk: `Накопичуєте на «${saving.name}»: ще ${describePoints(pointsShort(saving, balance, pointValue) ?? 0)}.` })}
          </p>
          <p className={note}>{t({ en: 'The big ones, bought once.', uk: 'Великі речі, які купують один раз.' })}</p>
        </div>
      </section>
    </div>
  )
}
