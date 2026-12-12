import type { Feature } from '../core'
import { t } from './language'

/**
 * How the switches on Settings read (FEAT-1). The rules live in ../core/feature;
 * wording is presentation, so it stays here.
 *
 * Each switch says what it shows in a plain sentence, as a mode's page says what
 * it does (MODE-5): someone deciding whether to turn a part of the app off has
 * to know what it is first.
 */
export const FEATURE_LABELS: Readonly<Record<Feature, { readonly name: string; readonly description: string }>> = {
  habits: { name: t({ en: 'Habits', uk: 'Звички' }), description: t({ en: 'The Habits page, where daily tasks are kept as habits with streaks.', uk: 'Сторінка «Звички», де щоденні завдання стають звичками із серіями.' }) },
  rewards: { name: t({ en: 'Rewards', uk: 'Нагороди' }), description: t({ en: 'Points for finished tasks, and prizes and a wishlist to spend them on.', uk: 'Бали за виконані завдання, а також призи та список бажань, на які їх можна витратити.' }) },
  cases: { name: t({ en: 'Cases', uk: 'Кейси' }), description: t({ en: 'A case for every cleared day, and another that arrives once a day.', uk: 'Кейс за кожен повністю виконаний день і ще один, що приходить раз на день.' }) },
  levels: { name: t({ en: 'Levels', uk: 'Рівні' }), description: t({ en: 'XP for what you get done, and the level it adds up to.', uk: 'Досвід (XP) за зроблене і рівень, який з нього складається.' }) },
  lists: { name: t({ en: 'Lists', uk: 'Списки' }), description: t({ en: 'The Lists page and the Inbox, and putting a task in a list.', uk: 'Сторінка «Списки», «Вхідні» та розміщення завдань у списках.' }) },
  goals: { name: t({ en: 'Goals', uk: 'Цілі' }), description: t({ en: 'The Goals page, linking tasks to a goal, and how far each goal has got.', uk: 'Сторінка «Цілі», прив’язка завдань до цілі та поступ кожної цілі.' }) },
  tags: { name: t({ en: 'Tags', uk: 'Теги' }), description: t({ en: 'The Tags page, and tags on tasks.', uk: 'Сторінка «Теги» і теги на завданнях.' }) },
  notes: { name: t({ en: 'Notes', uk: 'Нотатки' }), description: t({ en: 'The Notes page, for anything you want to write down and keep.', uk: 'Сторінка «Нотатки» для всього, що хочеться записати й зберегти.' }) },
  balance: { name: t({ en: 'Balance', uk: 'Баланс' }), description: t({ en: 'How the time you log splits between your categories.', uk: 'Як записаний час розподіляється між вашими категоріями.' }) },
  areas: { name: t({ en: 'Areas of life', uk: 'Сфери життя' }), description: t({ en: 'The wheel of life: how many tasks each area of your life has, and how many are done.', uk: 'Колесо життя: скільки завдань у кожній сфері вашого життя і скільки з них виконано.' }) },
  activity: { name: t({ en: 'Activity log', uk: 'Журнал активності' }), description: t({ en: 'Your day hour by hour: what you did and for how long.', uk: 'Ваш день година за годиною: що ви робили і скільки часу.' }) },
  journal: { name: t({ en: 'Journal', uk: 'Щоденник' }), description: t({ en: 'Insights, good things, achievements, gratitude, what to improve and thoughts, written down each day.', uk: 'Інсайти, хороші моменти, досягнення, вдячність, що покращити і думки — щодня.' }) },
  modes: { name: t({ en: 'Modes', uk: 'Режими' }), description: t({ en: 'Procrastination, Warm-up, Nudge and Check-in.', uk: 'Прокрастинація, Розминка, Поштовх і Чек-ін.' }) },
  notifications: { name: t({ en: 'Notifications', uk: 'Сповіщення' }), description: t({ en: 'A page with the notices waiting for you, and whether this browser shows notifications.', uk: 'Сторінка зі сповіщеннями, що на вас чекають, і чи показує їх цей браузер.' }) },
  progress: { name: t({ en: 'Progress bars', uk: 'Смуги прогресу' }), description: t({ en: 'How today, this week and this month are going, beside your tasks.', uk: 'Як минають сьогодні, цей тиждень і цей місяць — поруч із завданнями.' }) },
  quote: { name: t({ en: 'Daily quote', uk: 'Цитата дня' }), description: t({ en: 'A new quote every day, beside your tasks.', uk: 'Нова цитата щодня, поруч із завданнями.' }) },
  reminders: { name: t({ en: 'Reminders', uk: 'Нагадування' }), description: t({ en: 'A notice when the hour a task is due at comes round.', uk: 'Сповіщення, коли настає година, на яку заплановано завдання.' }) },
  assistant: { name: t({ en: 'Assistant', uk: 'Асистент' }), description: t({ en: 'Ask Gemini anything: what to do now, how your day or week went, and more.', uk: 'Запитайте Gemini про що завгодно: що робити зараз, як минув день чи тиждень тощо.' }) },
}

/**
 * The switches on Settings in groups, by what each part is for (FEAT-11), in
 * the order the sidebar groups their pages (UI-30), so a part is looked for
 * where its page is. A part of another sits right after it (FEAT-4) — Balance
 * and Areas under Tags, as they are drawn — whichever group its page is in. Every feature is
 * in exactly one.
 */
export const FEATURE_GROUPS: readonly { readonly name: string; readonly features: readonly Feature[] }[] = [
  { name: t({ en: 'Tasks', uk: 'Завдання' }), features: ['habits', 'lists', 'goals', 'progress', 'quote'] },
  { name: t({ en: 'Motivation', uk: 'Мотивація' }), features: ['levels', 'rewards', 'cases', 'modes'] },
  { name: t({ en: 'Organize', uk: 'Організація' }), features: ['tags', 'balance', 'areas', 'notes'] },
  { name: t({ en: 'Reflect', uk: 'Рефлексія' }), features: ['activity', 'journal', 'assistant'] },
  { name: t({ en: 'Notices', uk: 'Сповіщення' }), features: ['notifications', 'reminders'] },
]

/** What the card is for, in the sheet its **i** opens (UI-73): one thing a sentence. */
export const FEATURES_HINT = [
  t({ en: 'Turn off the parts of the app you don’t use. They disappear everywhere.', uk: 'Вимкніть частини застосунку, якими не користуєтеся. Вони зникнуть звідусіль.' }),
  t({ en: 'Nothing is deleted: turn a part back on and it is as you left it.', uk: 'Нічого не видаляється: увімкніть частину знову, і все буде так, як ви залишили.' }),
  t({ en: 'The switches are the same on every device.', uk: 'Перемикачі однакові на всіх ваших пристроях.' }),
]
