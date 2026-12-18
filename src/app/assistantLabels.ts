import { chatLastAt, type AssistantChat, type AssistantEdit, type LocalDay, type Priority } from '../core'
import { describeDay } from './chartLabels'
import type { AssistantEffort, AssistantModelId, AssistantProvider } from '../storage/assistantModels'
import type { AssistantFailure } from '../storage/assistantSource'
import { locale, plural, t } from './language'

/**
 * How the assistant reads (AI-1). What it is asked lives in ../core/assistant;
 * wording is presentation, so it stays here.
 */

export const ASSISTANT_HEADING = t({ en: 'Assistant', uk: 'Асистент' })

/** What the page is for and how it is used, in plain sentences, one thing each (UI-73). */
export const ASSISTANT_INTRO = [
  t({ en: 'Ask the assistant anything. It knows your open and finished tasks, habits, goals, journal, logged time and notes, and answers other questions too.', uk: 'Запитайте асистента про що завгодно. Він знає ваші відкриті й виконані завдання, звички, цілі, щоденник, записаний час і нотатки, а також відповідає на інші запитання.' }),
  t({ en: 'Type your question and press Enter. Shift+Enter starts a new line; on a phone, Enter starts a new line and the arrow sends. Cmd+Enter (Ctrl+Enter on Windows) always sends.', uk: 'Введіть запитання й натисніть Enter. Shift+Enter починає новий рядок; на телефоні Enter починає новий рядок, а стрілка надсилає. Cmd+Enter (Ctrl+Enter у Windows) надсилає завжди.' }),
  t({ en: 'You can send another question while it is still answering: it waits its turn and goes once the answer before it is in.', uk: 'Можна надіслати ще одне запитання, поки асистент відповідає: воно дочекається своєї черги й піде, щойно надійде попередня відповідь.' }),
  t({ en: 'It remembers the conversation, so you can ask a follow-up such as "Why that one first?". Press "New chat" to start over; each new day starts a new chat too.', uk: 'Асистент пам’ятає розмову, тож можна поставити уточнення на кшталт «Чому саме це спершу?». Натисніть «Новий чат», щоб почати спочатку; кожен новий день теж починає новий чат.' }),
  t({ en: 'Your earlier chats are under the clock button beside "New chat". Press one to read it again or carry on with it, or press its bin to delete it.', uk: 'Попередні чати — під кнопкою з годинником біля «Новий чат». Натисніть чат, щоб перечитати або продовжити його, або натисніть кошик, щоб видалити.' }),
  t({ en: 'It is asked through the model shown above the box: Claude (from Anthropic) or Gemini (from Google), with your own API key for each. Press the model to choose another, and for Claude, how much effort it puts in.', uk: 'Запитання надсилається моделі, показаній над полем: Claude (від Anthropic) або Gemini (від Google), з вашим власним API-ключем для кожної. Натисніть модель, щоб вибрати іншу, а для Claude — скільки зусиль докладати.' }),
  t({ en: 'Your data and the conversation are sent to the company behind the chosen model each time you ask, and nowhere else.', uk: 'Ваші дані й розмова надсилаються компанії, що стоїть за вибраною моделлю, щоразу, коли ви запитуєте, і більше нікуди.' }),
  t({ en: 'It can change your tasks when you ask it to: move one to another day or hour, rename it, change its description or tags, give it a high, normal or low priority, mark it inactive, tick it off or reopen it, add a task or delete one. It changes them straight away and lists what it did under its answer, with an "Undo" button that puts them back.', uk: 'Він може змінювати ваші завдання, коли ви попросите: перенести на інший день чи годину, перейменувати, змінити опис чи теги, задати високий, звичайний чи низький пріоритет, позначити неактивним, виконати чи відкрити знову, додати завдання чи видалити. Зміни робляться одразу й перелічуються під відповіддю з кнопкою «Скасувати», яка все повертає.' }),
  t({ en: 'Parts of the app you have switched off in Settings are not sent.', uk: 'Частини застосунку, вимкнені в налаштуваннях, не надсилаються.' }),
  t({ en: 'Your chats stay on this device only, the latest 30 of them.', uk: 'Чати зберігаються лише на цьому пристрої — останні 30.' }),
] as const

/** What the page says before anything is asked. */
export const ASSISTANT_EMPTY = t({ en: 'Ask anything: about your tasks, habits and journal, or anything else.', uk: 'Запитуйте що завгодно: про завдання, звички, щоденник чи будь-що інше.' })

export const QUESTION_LABEL = t({ en: 'Your question', uk: 'Ваше запитання' })
export const QUESTION_PLACEHOLDER = t({ en: 'Ask anything…', uk: 'Запитайте що завгодно…' })
export const SEND = t({ en: 'Send', uk: 'Надіслати' })
export const ASKING = t({ en: 'Thinking…', uk: 'Думаю…' })
/** Under a question sent while an answer is on its way (AI-13). */
export const WAITING = t({ en: 'Sends after this answer', uk: 'Надішлеться після цієї відповіді' })
export const NEW_CHAT = t({ en: 'New chat', uk: 'Новий чат' })

/** The past chats (AI-14). */
export const CHAT_HISTORY = t({ en: 'Chat history', uk: 'Історія чатів' })
export const DELETE_CHAT = t({ en: 'Delete chat', uk: 'Видалити чат' })
export const CHAT_DELETED = t({ en: 'Chat deleted', uk: 'Чат видалено' })
export const UNDO_DELETE = t({ en: 'Undo', uk: 'Скасувати' })

/** A chat named by its first question's first line. */
export function describeChatTitle(chat: AssistantChat): string {
  const first = chat.messages.find((message) => message.role === 'user')?.text ?? ''
  return first.split('\n').find((line) => line.trim() !== '')?.trim() ?? ''
}

/** Under a chat's name: the day it was last spoken in, and how many questions it holds. */
export function describeChatDetails(chat: AssistantChat, now: Date): string {
  const questions = chat.messages.filter((message) => message.role === 'user').length
  return `${describeChatDay(chatLastAt(chat), now)} · ${String(questions)} ${plural(questions, { en: ['question', 'questions'], uk: ['запитання', 'запитання', 'запитань'] })}`
}

/** `Today`, `Yesterday`, `Nov 3`, or `Nov 3, 2025` in another year. */
function describeChatDay(at: string, now: Date): string {
  const moment = new Date(at)
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
  if (moment.toDateString() === now.toDateString()) return t({ en: 'Today', uk: 'Сьогодні' })
  if (moment.toDateString() === yesterday.toDateString()) return t({ en: 'Yesterday', uk: 'Вчора' })
  return moment.toLocaleDateString(locale(), {
    month: 'short',
    day: 'numeric',
    ...(moment.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }),
  })
}

/** How each side of the conversation is named to a screen reader. */
export const MESSAGE_LABELS = { user: t({ en: 'You', uk: 'Ви' }), model: t({ en: 'Assistant', uk: 'Асистент' }) } as const

/** Each service by name, as the owner knows it. */
export const PROVIDER_NAMES: Readonly<Record<AssistantProvider, string>> = { claude: 'Claude', gemini: 'Gemini' }

/** Shown instead of the box until the device has a key for the model chosen (AI-3). */
export function describeNoKey(provider: AssistantProvider): readonly string[] {
  return [
    provider === 'claude' ? t({ en: 'Claude needs an Anthropic API key on this device.', uk: 'Для Claude потрібен API-ключ Anthropic на цьому пристрої.' }) : t({ en: 'Gemini needs a Gemini API key on this device.', uk: 'Для Gemini потрібен API-ключ Gemini на цьому пристрої.' }),
    t({ en: 'Press "Open Settings" below, press the arrow in front of "Assistant", and paste your key there. Or press the model above to choose another.', uk: 'Натисніть «Відкрити налаштування» нижче, потім стрілку перед «Асистент», і вставте туди ключ. Або натисніть модель вище, щоб вибрати іншу.' }),
  ]
}
export const OPEN_SETTINGS = t({ en: 'Open Settings', uk: 'Відкрити налаштування' })

/** Why no answer came (AI-8), in a sentence that says what to do about it. */
export function describeAssistantFailure(failure: AssistantFailure, provider: AssistantProvider): string {
  const name = PROVIDER_NAMES[provider]
  switch (failure) {
    case 'key':
      return t({ en: `${name} did not accept the API key. Check it in Settings, on the "Features" page, under "Assistant".`, uk: `${name} не прийняв API-ключ. Перевірте його в налаштуваннях, на сторінці «Функції», під «Асистент».` })
    case 'billing':
      return t({ en: 'Your Anthropic account has no credit left. Add some at console.anthropic.com, then try again.', uk: 'На вашому акаунті Anthropic закінчилися кошти. Поповніть його на console.anthropic.com і спробуйте ще раз.' })
    case 'busy':
      return provider === 'gemini'
        ? t({ en: 'Gemini is busy or your free quota is used up. Try again in a minute.', uk: 'Gemini зайнятий або безкоштовну квоту вичерпано. Спробуйте за хвилину.' })
        : t({ en: 'Claude is busy or you have asked too often for now. Try again in a minute.', uk: 'Claude зайнятий або ви запитували надто часто. Спробуйте за хвилину.' })
    case 'slow':
      return t({ en: `${name} took too long to answer. Try again in a minute, or choose less effort.`, uk: `${name} надто довго відповідав. Спробуйте за хвилину або виберіть менше зусиль.` })
    case 'offline':
      return t({ en: `${name} could not be reached. Check your connection and try again.`, uk: `Не вдалося зв’язатися з ${name}. Перевірте з’єднання й спробуйте ще раз.` })
    case 'refused':
      return t({ en: `${name} gave no answer to that. Try asking differently.`, uk: `${name} не дав відповіді. Спробуйте запитати інакше.` })
    case 'other':
      return t({ en: `Something went wrong asking ${name}.`, uk: `Під час запиту до ${name} щось пішло не так.` })
  }
}

/** The models offered (AI-17), by name. */
export const MODEL_NAMES: Readonly<Record<AssistantModelId, string>> = {
  'claude-haiku-5-5': 'Claude Haiku 5.5',
  'claude-sonnet-5-5': 'Claude Sonnet 5.5',
  'claude-opus-5-5': 'Claude Opus 5.5',
  gemini: 'Gemini Flash',
}

/** What each model is like, in a line, so the choice can be made without looking it up. */
export const MODEL_DESCRIPTIONS: Readonly<Record<AssistantModelId, string>> = {
  'claude-haiku-5-5': t({ en: 'Quickest and cheapest: a fraction of a cent a question.', uk: 'Найшвидша й найдешевша: частка цента за запитання.' }),
  'claude-sonnet-5-5': t({ en: 'Thinks more carefully. About 20 times what Haiku costs, a few cents a question.', uk: 'Міркує ретельніше. Приблизно в 20 разів дорожча за Haiku — кілька центів за запитання.' }),
  'claude-opus-5-5': t({ en: 'The most capable. Twice what Sonnet costs.', uk: 'Найпотужніша. Удвічі дорожча за Sonnet.' }),
  gemini: t({ en: 'Free with a Google key. Uses Flash-Lite when Flash is busy.', uk: 'Безкоштовна з ключем Google. Коли Flash зайнятий, використовує Flash-Lite.' }),
}

/**
 * The model that gave an answer (AI-19), from the name its service gave it:
 * `claude-haiku-5-5` is Claude Haiku 5.5, `gemini-flash-lite-latest` Gemini
 * Flash-Lite. A name not recognised is shown as it came.
 */
export function describeAnsweredBy(model: string): string {
  const claude = /^claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?:-\d{8})?$/u.exec(model)
  if (claude !== null) {
    const [, family = '', major = '', minor] = claude
    return `Claude ${family.charAt(0).toUpperCase()}${family.slice(1)} ${major}${minor === undefined ? '' : `.${minor}`}`
  }
  if (model.startsWith('gemini-flash-lite')) return 'Gemini Flash-Lite'
  if (model.startsWith('gemini-flash')) return 'Gemini Flash'
  return model
}

/** The model chooser (AI-17, AI-18). */
export const CHOOSE_MODEL = t({ en: 'Choose model', uk: 'Вибрати модель' })
export const MODEL_HEADING = t({ en: 'Model', uk: 'Модель' })
export const EFFORT_HEADING = t({ en: 'Effort', uk: 'Зусилля' })
export const EFFORT_DESCRIPTION =
  t({ en: 'How hard Claude thinks before it answers. More effort gives more considered answers but is slower and costs more.', uk: 'Наскільки ретельно Claude міркує перед відповіддю. Більше зусиль — виваженіші відповіді, але повільніше й дорожче.' })
export const GEMINI_EFFORT = t({ en: 'Gemini decides for itself how hard to think.', uk: 'Gemini сам вирішує, наскільки ретельно міркувати.' })
export const EFFORT_LABELS: Readonly<Record<AssistantEffort, string>> = {
  low: t({ en: 'Low', uk: 'Низькі' }),
  medium: t({ en: 'Medium', uk: 'Середні' }),
  high: t({ en: 'High', uk: 'Високі' }),
  xhigh: t({ en: 'Extra high', uk: 'Дуже високі' }),
  max: t({ en: 'Max', uk: 'Максимальні' }),
}
/** On a model without a key on this device, in the chooser (AI-17). */
export const NEEDS_KEY = t({ en: 'Needs a key in Settings', uk: 'Потрібен ключ у налаштуваннях' })

/** The chooser's button: the model, and the effort for Claude. */
export function describeModelChoice(model: AssistantModelId, effort: AssistantEffort): string {
  return model === 'gemini' ? MODEL_NAMES[model] : t({ en: `${MODEL_NAMES[model]} · ${EFFORT_LABELS[effort]} effort`, uk: `${MODEL_NAMES[model]} · зусилля: ${EFFORT_LABELS[effort].toLowerCase()}` })
}

/** When a turn was said: `14:05` today, `Oct 30, 09:12` on another day. */
export function describeMessageTime(at: string, now: Date): string {
  const moment = new Date(at)
  const time = moment.toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })
  return moment.toDateString() === now.toDateString()
    ? time
    : `${moment.toLocaleDateString(locale(), { month: 'short', day: 'numeric' })}, ${time}`
}

/** The settings under Assistant's switch (FEAT-10): a key for each service. */
export const KEY_LABELS: Readonly<Record<AssistantProvider, string>> = {
  claude: t({ en: 'Anthropic API key', uk: 'API-ключ Anthropic' }),
  gemini: t({ en: 'Gemini API key', uk: 'API-ключ Gemini' }),
}
export const KEY_DESCRIPTIONS: Readonly<Record<AssistantProvider, string>> = {
  claude:
    t({ en: 'For Claude. Get one at console.anthropic.com; Anthropic charges for what you ask. Kept on this device only: it is not synced to your other devices and not in the backup.', uk: 'Для Claude. Отримайте його на console.anthropic.com; Anthropic бере плату за запитання. Зберігається лише на цьому пристрої: не синхронізується з іншими пристроями й не потрапляє в резервну копію.' }),
  gemini:
    t({ en: 'For Gemini. Get one free at aistudio.google.com. Kept on this device only: it is not synced to your other devices and not in the backup.', uk: 'Для Gemini. Отримайте його безкоштовно на aistudio.google.com. Зберігається лише на цьому пристрої: не синхронізується з іншими пристроями й не потрапляє в резервну копію.' }),
}
export const SAVE_KEY = t({ en: 'Save key', uk: 'Зберегти ключ' })
export const REMOVE_KEY = t({ en: 'Remove key', uk: 'Видалити ключ' })

/** A saved key, shown by its last four characters only. */
export function describeSavedKey(apiKey: string): string {
  return t({ en: `Key saved on this device, ending in ${apiKey.slice(-4)}`, uk: `Ключ збережено на цьому пристрої, закінчується на ${apiKey.slice(-4)}` })
}

/**
 * The answer kept when tasks were changed (AI-15) but the model stopped
 * before saying so: the card under it says what was done.
 */
export const EDITS_WITHOUT_ANSWER = t({ en: 'I changed the tasks below, but the model stopped before I could say more.', uk: 'Я змінив завдання нижче, але модель зупинилася, перш ніж я встиг сказати більше.' })

/** The card under an answer that changed tasks (AI-16). */
export function describeEditsHeading(count: number): string {
  return t({
    en: count === 1 ? 'Changed 1 task' : `Changed ${String(count)} tasks`,
    uk: `Змінено ${String(count)} ${plural(count, { en: ['task', 'tasks'], uk: ['завдання', 'завдання', 'завдань'] })}`,
  })
}
export const UNDO_EDITS = t({ en: 'Undo', uk: 'Скасувати' })
export const EDITS_UNDONE = t({ en: 'Undone: the tasks are back as they were.', uk: 'Скасовано: завдання такі, як були.' })
export const EDITS_CANNOT_UNDO =
  t({ en: 'These tasks have changed since, so this can no longer be undone here. Change them back by hand, or ask the assistant to.', uk: 'Відтоді ці завдання змінилися, тож скасувати тут уже не можна. Поверніть їх уручну або попросіть асистента.' })

/** One change, in a sentence: `Moved “Call the bank” to Fri, Dec 12`. */
export function describeEdit({ kind, title, value }: AssistantEdit): string {
  const name = t({ en: `“${title}”`, uk: `«${title}»` })
  switch (kind) {
    case 'created':
      return t({ en: `Added ${name}`, uk: `Додано ${name}` })
    case 'title':
      return t({ en: `Renamed to ${name}`, uk: `Перейменовано на ${name}` })
    case 'description':
      return t({ en: `Changed the description of ${name}`, uk: `Змінено опис ${name}` })
    case 'day':
      return value === null
        ? t({ en: `Took the day off ${name}`, uk: `Прибрано день із ${name}` })
        : t({ en: `Moved ${name} to ${describeDay(value as LocalDay)}`, uk: `${name} перенесено на ${describeDay(value as LocalDay)}` })
    case 'time':
      return value === null
        ? t({ en: `Took the hour off ${name}`, uk: `Прибрано годину з ${name}` })
        : t({ en: `Set ${name} for ${value}`, uk: `${name} заплановано на ${value}` })
    // An answer from before tasks had priorities (TASK-60) still says what it did.
    case 'urgent':
      return value === 'yes'
        ? t({ en: `Marked ${name} urgent`, uk: `${name} позначено терміновим` })
        : t({ en: `Marked ${name} not urgent`, uk: `${name} більше не термінове` })
    case 'priority':
      switch (value as Priority) {
        case 'high':
          return t({ en: `Gave ${name} a high priority`, uk: `${name} надано високий пріоритет` })
        case 'low':
          return t({ en: `Gave ${name} a low priority`, uk: `${name} надано низький пріоритет` })
        case 'normal':
          return t({ en: `Gave ${name} a normal priority`, uk: `${name} надано звичайний пріоритет` })
      }
    case 'inactive':
      return value === 'yes'
        ? t({ en: `Set ${name} aside as inactive`, uk: `${name} відкладено як неактивне` })
        : t({ en: `Made ${name} active again`, uk: `${name} знову активне` })
    case 'tagged':
      return t({ en: `Tagged ${name} #${value ?? ''}`, uk: `${name} позначено тегом #${value ?? ''}` })
    case 'untagged':
      return t({ en: `Took #${value ?? ''} off ${name}`, uk: `Прибрано #${value ?? ''} з ${name}` })
    case 'completed':
      return t({ en: `Ticked off ${name}`, uk: `${name} виконано` })
    case 'reopened':
      return t({ en: `Reopened ${name}`, uk: `${name} відкрито знову` })
    case 'deleted':
      return t({ en: `Moved ${name} to the trash`, uk: `${name} переміщено в кошик` })
  }
}
