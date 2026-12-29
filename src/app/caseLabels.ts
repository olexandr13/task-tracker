import {
  CASE_QUARTERS,
  type CaseSource,
  type CaseBlock,
  type CaseOdds,
  type CaseQuarter,
  type CaseSpan,
} from '../core'
import { plural, t } from './language'
import { TODAY_BLOCK_LABELS } from './todayLabels'

/**
 * How Cases reads on screen. The rules live in ../core/cases; wording is
 * presentation, so it stays here.
 *
 * Said in plain sentences naming the controls they mean, as a mode's page says
 * what it does (MODE-5): a case that refuses has to say why in words, a track
 * and a knob saying nothing to anyone who does not already know.
 */

export const CASES_NAME = t({ en: 'Cases', uk: 'Кейси' })

/** What the sheet behind the i on Cases is headed (CHST-22). */
export const CASES_RULES_HEADING = t({ en: 'How each case works', uk: 'Як працює кожен кейс' })

/** The labels beside when a case comes, and the least and the most it pays, on that sheet. */
export const CASES_RULE_WHEN = t({ en: 'When', uk: 'Коли' })
export const CASES_RULE_MIN = t({ en: 'Min', uk: 'Мін.' })
export const CASES_RULE_MAX = t({ en: 'Max', uk: 'Макс.' })

/** One case on that sheet. */
export interface CaseRule {
  readonly source: CaseSource
  readonly when: string
  /** The parts of the app `when` names, set in bold so they read as names. */
  readonly names: readonly string[]
  readonly min: string
  readonly max: string
}

/** Which tasks a part of a Min or Max takes, said in brackets after it (CHST-10, CHST-32). */
const WITH_REWARD = t({ en: '(only tasks with reward count)', uk: '(враховуються лише завдання з нагородою)' })
const WITHOUT_REWARD = t({ en: '(only tasks without reward)', uk: '(лише завдання без нагороди)' })
const NO_BONUSES = t({ en: '(bonuses don’t count)', uk: '(бонуси не враховуються)' })

/**
 * How each case works, behind the i on Cases (CHST-22, UI-73): when it comes,
 * and the least and the most it pays, in general. The cards on the page say
 * none of it (CHST-28). Each part says which tasks it takes: the cheapest and
 * an average take only the tasks with points, a count takes all tasks done.
 * Where tasks without points are not counted (CHST-32), the rule says so
 * rather than promising them.
 */
export function describeCasesRules(countUnpaid: boolean): readonly CaseRule[] {
  const tasksDone = (when: string) =>
    countUnpaid
      ? t({ en: `number of all tasks done ${when}`, uk: `кількість усіх завдань, виконаних ${when}` })
      : t({ en: `number of tasks done ${when} ${WITH_REWARD}`, uk: `кількість завдань, виконаних ${when} ${WITH_REWARD}` })
  const { must, nice } = TODAY_BLOCK_LABELS
  const block = (name: string) => ({
    min: t({ en: `Cheapest ${name} task finished today ${WITH_REWARD}`, uk: `Найдешевше завдання з «${name}», виконане сьогодні ${WITH_REWARD}` }),
    max: countUnpaid
      ? t({
          en: `Half of today’s ${name} task points ${NO_BONUSES} + number of ${name} tasks done today ${WITHOUT_REWARD}`,
          uk: `Половина сьогоднішніх балів за завдання з «${name}» ${NO_BONUSES} + кількість завдань з «${name}», виконаних сьогодні ${WITHOUT_REWARD}`,
        })
      : t({ en: `Half of today’s ${name} task points ${NO_BONUSES}`, uk: `Половина сьогоднішніх балів за завдання з «${name}» ${NO_BONUSES}` }),
  })
  return [
    {
      source: 'must',
      when: t({ en: `Finish everything in ${must} to get this case.`, uk: `Виконайте все в «${must}», щоб отримати цей кейс.` }),
      names: [must],
      ...block(must),
    },
    {
      source: 'nice',
      when: t({ en: `Finish everything in ${must} and ${nice} to get this case.`, uk: `Виконайте все в «${must}» і «${nice}», щоб отримати цей кейс.` }),
      names: [must, nice],
      ...block(nice),
    },
    {
      source: 'today',
      when: t({ en: 'Finish everything in Today to get this case.', uk: 'Виконайте все в «Сьогодні», щоб отримати цей кейс.' }),
      names: [t({ en: 'Today', uk: 'Сьогодні' })],
      min: t({ en: `Cheapest task finished today ${WITH_REWARD}`, uk: `Найдешевше завдання, виконане сьогодні ${WITH_REWARD}` }),
      max: countUnpaid
        ? t({
            en: `Half of today’s task points ${NO_BONUSES} + number of tasks done today ${WITHOUT_REWARD}`,
            uk: `Половина сьогоднішніх балів за завдання ${NO_BONUSES} + кількість завдань, виконаних сьогодні ${WITHOUT_REWARD}`,
          })
        : t({ en: `Half of today’s task points ${NO_BONUSES}`, uk: `Половина сьогоднішніх балів за завдання ${NO_BONUSES}` }),
    },
    {
      source: 'daily',
      when: t({ en: 'Arrives once a day, at a random time.', uk: 'Приходить раз на день, у випадковий час.' }),
      names: [],
      min: '0',
      max: t({
        en: `Yesterday’s average task points ${WITH_REWARD} + ${tasksDone('yesterday')}`,
        uk: `Середні вчорашні бали за завдання ${WITH_REWARD} + ${tasksDone('вчора')}`,
      }),
    },
    {
      source: 'week',
      when: t({ en: 'Arrives every Monday, from last week’s work.', uk: 'Приходить щопонеділка — за роботу минулого тижня.' }),
      names: [],
      min: t({ en: `Cheapest task finished last week ${WITH_REWARD}`, uk: `Найдешевше завдання, виконане минулого тижня ${WITH_REWARD}` }),
      max: t({
        en: `Last week’s average task points ${WITH_REWARD} + ${tasksDone('last week')}`,
        uk: `Середні бали за завдання минулого тижня ${WITH_REWARD} + ${tasksDone('минулого тижня')}`,
      }),
    },
  ]
}

/**
 * What an opening came to, against what it could have, for a screen reader:
 * the card's colour says it to everyone else (CHST-15).
 */
export function describeOutOf(points: number, jackpot: number): string {
  return t({ en: `${String(points)} of a possible ${String(jackpot)}`, uk: `${String(points)} з можливих ${String(jackpot)}` })
}

/**
 * Why Cases has nothing to give, said where the crate is pressed. An
 * unfinished Today says nothing. Any other refusal names what would change it.
 */
export function describeCaseBlock(block: CaseBlock): string {
  switch (block) {
    case 'unclear':
      return ''
    case 'opened':
      return t({ en: 'Today’s cases are open. Come back tomorrow.', uk: 'Сьогоднішні кейси відкрито. Повертайтеся завтра.' })
    case 'bonusWaiting':
      return t({ en: 'The Drop is on its way. The timer shows when it arrives.', uk: '«Сюрприз» уже в дорозі. Таймер показує, коли він прийде.' })
  }
}

/** What the page heads the range a case can give with (CHST-26). */
export const RANGE_LABEL = t({ en: 'Possible win', uk: 'Можливий виграш' })

/** The ways a case arrives, as the card names them. A block's case goes by the block's name. */
export const SOURCE_LABEL: Record<CaseSource, string> = {
  must: TODAY_BLOCK_LABELS.must,
  nice: TODAY_BLOCK_LABELS.nice,
  today: t({ en: 'Payday', uk: 'Зарплата' }),
  daily: t({ en: 'Drop', uk: 'Сюрприз' }),
  week: t({ en: 'Haul', uk: 'Улов' }),
}

/** What a ready case's button is called: pressing it opens that case (CHST-13). */
export function describeOpenCase(source: CaseSource): string {
  return t({ en: `Open the ${SOURCE_LABEL[source]} case`, uk: `Відкрити кейс «${SOURCE_LABEL[source]}»` })
}

/**
 * What the countdown on a case still on its way is called (CHST-29, CHST-30).
 * The others have none: they are earned, not waited for.
 */
export const TIMER_LABEL: Partial<Record<CaseSource, string>> = {
  daily: t({ en: 'Time until the Drop', uk: 'До «Сюрпризу»' }),
  week: t({ en: 'Time until the Haul', uk: 'До «Улову»' }),
}

/**
 * What follows the number on a planned case that is earned, which says how many tasks are
 * still between it and being ready (CHST-31): `3` `tasks left`, `1` `task left`.
 */
export function describeTasksLeftUnit(tasks: number): string {
  return plural(tasks, { en: ['task left', 'tasks left'], uk: ['завдання залишилось', 'завдання залишилось', 'завдань залишилось'] })
}

/** The tag on the crate of a case the day has already had (CHST-28). */
export const OPENED_TAG = t({ en: 'Opened', uk: 'Відкрито' })

/**
 * The line under a ready case (CHST-10). For all but the Drop the number in
 * front of it is what that rule comes to today; this line says where the number
 * comes from, and names only the tasks that are counted (CHST-32). The Drop
 * says instead that what today earns raises tomorrow's.
 */
export function describeSourceRule(source: CaseSource, countUnpaid: boolean): string {
  const withPoints = countUnpaid ? '' : t({ en: ' with points', uk: ' з балами' })
  switch (source) {
    case 'must':
    case 'nice': {
      const name = TODAY_BLOCK_LABELS[source]
      return countUnpaid
        ? t({
            en: `From the cheapest ${name} task today, up to half of today’s ${name} points plus ${name} tasks without points.`,
            uk: `Від найдешевшого завдання з «${name}» сьогодні до половини сьогоднішніх балів за них плюс такі завдання без балів.`,
          })
        : t({
            en: `From the cheapest ${name} task today, up to half of today’s ${name} points.`,
            uk: `Від найдешевшого завдання з «${name}» сьогодні до половини сьогоднішніх балів за них.`,
          })
    }
    case 'today':
      return countUnpaid
        ? t({ en: 'From the cheapest task today, up to half of today’s task points plus today’s tasks without points.', uk: 'Від найдешевшого завдання сьогодні до половини сьогоднішніх балів за завдання плюс сьогоднішні завдання без балів.' })
        : t({ en: 'From the cheapest task today, up to half of today’s task points.', uk: 'Від найдешевшого завдання сьогодні до половини сьогоднішніх балів за завдання.' })
    case 'daily':
      return t({ en: 'Earn more points today to get a bigger reward tomorrow.', uk: 'Заробіть більше балів сьогодні, щоб завтра отримати більшу нагороду.' })
    case 'week':
      return t({
        en: `From the cheapest task last week, up to last week’s average task plus last week’s tasks${withPoints}.`,
        uk: `Від найдешевшого завдання минулого тижня до середнього завдання минулого тижня плюс завдання минулого тижня${withPoints}.`,
      })
  }
}

/** What the group of cases is called, for someone who cannot see the row. */
export const CASES_LABEL = t({ en: 'Cases', uk: 'Кейси' })

/**
 * The number in front of a case: `13`, `1–25`, or `1 or 25`. The unit follows
 * it, so a single point can be spelled *point*.
 */
export function describeCaseWin(odds: CaseOdds): string {
  if (odds.shape === 'either') return t({ en: `${String(odds.least)} or ${String(odds.most)}`, uk: `${String(odds.least)} або ${String(odds.most)}` })
  return odds.least === odds.most ? String(odds.most) : `${String(odds.least)}–${String(odds.most)}`
}

/** `point` where a case can only give 1, `points` otherwise. */
export function describeCaseUnit(odds: CaseOdds): string {
  return plural(odds.most, { en: ['point', 'points'], uk: ['бал', 'бали', 'балів'] })
}

/** `1 to 25 points`, or `1 point` where the two ends meet. */
export function describeCaseRange(least: number, most: number): string {
  return least === most
    ? `${String(most)} ${plural(most, { en: ['point', 'points'], uk: ['бал', 'бали', 'балів'] })}`
    : t({ en: `${String(least)} to ${String(most)} points`, uk: `від ${String(least)} до ${String(most)} ${plural(most, { en: ['point', 'points'], uk: ['бал', 'бали', 'балів'] })}` })
}

/** One case and what it can pay, for the line on Rewards. */
export interface CaseOffer {
  readonly source: CaseSource
  readonly span: CaseSpan
}

/** Each case as the subject of a sentence. */
const OFFER_NAME: Record<CaseSource, string> = {
  must: t({ en: `The ${TODAY_BLOCK_LABELS.must} case`, uk: `Кейс «${TODAY_BLOCK_LABELS.must}»` }),
  nice: t({ en: `The ${TODAY_BLOCK_LABELS.nice} case`, uk: `Кейс «${TODAY_BLOCK_LABELS.nice}»` }),
  today: t({ en: 'Payday', uk: '«Зарплата»' }),
  daily: t({ en: 'The Drop', uk: '«Сюрприз»' }),
  week: t({ en: 'The Haul', uk: '«Улов»' }),
}

/** How Cases stands on Rewards: what each case offered can pay, as the ledger stands (RWD-20). */
export function describeCasesOffer(offers: readonly CaseOffer[]): string {
  return offers
    .map(({ source, span }) => {
      const range = describeCaseRange(span.least, span.most)
      return t({ en: `${OFFER_NAME[source]} pays ${range}.`, uk: `${OFFER_NAME[source]} дає ${range}.` })
    })
    .join(' ')
}

/** What the line under the crate says while a key is waiting. */
export const CASE_READY = t({ en: 'Press to open', uk: 'Натисніть, щоб відкрити' })

/** What it says once Payday is open and this device saw it. */
export function describeOpened(points: number): string {
  return t({ en: `Payday gave ${describeCasePoints(points)}.`, uk: `«Зарплата» дала ${describeCasePoints(points)}.` })
}

/** `+12`, as the ledger spells an earning out, and `0` for nothing: nothing gained has no sign. */
export function describeCasePoints(points: number): string {
  return points === 0 ? '0' : `+${String(points)}`
}

/** What heads the list of what today's cases gave, on Cases (CHST-33). */
export const OPENED_TODAY_LABEL = t({ en: 'Opened today', uk: 'Відкрито сьогодні' })

/** `point` or `points`, after the number a case gave, for someone who cannot see that it is points. */
export function describePointsUnit(points: number): string {
  return plural(points, { en: ['point', 'points'], uk: ['бал', 'бали', 'балів'] })
}

/** How the sound toggle reads, which says what it will do rather than what it is. */
export function describeSound(on: boolean): string {
  return on ? t({ en: 'Turn the sound off', uk: 'Вимкнути звук' }) : t({ en: 'Turn the sound on', uk: 'Увімкнути звук' })
}

/** The switch on Settings for counting tasks without points, and what it changes (CHST-32). */
export const COUNT_UNPAID_LABEL = t({ en: 'Count unrewarded tasks', uk: 'Враховувати завдання без нагороди' })

/** The line under the switch. */
export const COUNT_UNPAID_DESCRIPTION = t({ en: 'Each task done without points adds 1 to the most a case can pay.', uk: 'Кожне виконане завдання без балів додає 1 до максимуму, який може дати кейс.' })

/** The practice switch on Settings, and what it changes (CHST-21). */
export const PRACTICE_LABEL = t({ en: 'Practice mode', uk: 'Режим тренування' })

/** The line under the switch. */
export const PRACTICE_DESCRIPTION = t({ en: 'Open Cases as often as you like. Nothing is earned.', uk: 'Відкривайте кейси скільки завгодно. Нічого не нараховується.' })

/** What Cases' page says while practice is on, beside the way to turn it off there. */
export const PRACTICE_ON = t({ en: 'Practice mode is on, from Settings. Nothing you open here is earned.', uk: 'У налаштуваннях увімкнено режим тренування. Нічого з відкритого тут не нараховується.' })

export const PRACTICE_OFF_LABEL = t({ en: 'Turn practice off', uk: 'Вимкнути тренування' })

export const PRACTICE_BAND = t({ en: 'Practice — nothing is earned', uk: 'Тренування — нічого не нараховується' })

export const PRACTICE_SKIP_LABEL = t({ en: 'Skip the wait', uk: 'Не чекати' })

/** What heads the jackpot typed in for practice (CHST-21). */
export const PRACTICE_JACKPOT_LABEL = t({ en: 'Up to', uk: 'До' })

/** What each quarter of the jackpot is called in the practice tally. */
export const QUARTER_NAMES: Record<CaseQuarter, string> = {
  1: t({ en: 'Up to ¼', uk: 'До ¼' }),
  2: t({ en: 'Up to ½', uk: 'До ½' }),
  3: t({ en: 'Up to ¾', uk: 'До ¾' }),
  4: t({ en: 'Over ¾', uk: 'Понад ¾' }),
}

/** The tally of a practice run, so the odds can be eyed: every quarter should come up about as often. */
export function describeTally(counts: Readonly<Record<CaseQuarter, number>>, points: number): string {
  const opens = CASE_QUARTERS.reduce((sum, quarter) => sum + counts[quarter], 0)
  if (opens === 0) return t({ en: 'No practice openings yet.', uk: 'Ще жодного тренувального відкриття.' })

  const average = Math.round((points / opens) * 10) / 10
  return t({
    en: `${String(opens)} openings, ${String(average)} points each on average.`,
    uk: `Відкриттів: ${String(opens)}, у середньому ${String(average)} ${plural(average, { en: ['point', 'points'], uk: ['бал', 'бали', 'балів'] })} за кожне.`,
  })
}
