import { chatLastAt, type AssistantChat, type AssistantEdit, type LocalDay } from '../core'
import { describeDay } from './chartLabels'
import type { AssistantEffort, AssistantModelId, AssistantProvider } from '../storage/assistantModels'
import type { AssistantFailure } from '../storage/assistantSource'
import { locale } from './language'

/**
 * How the assistant reads (AI-1). What it is asked lives in ../core/assistant;
 * wording is presentation, so it stays here.
 */

export const ASSISTANT_HEADING = 'Assistant'

/** What the page is for and how it is used, in plain sentences, one thing each (UI-73). */
export const ASSISTANT_INTRO = [
  'Ask the assistant anything. It knows your open and finished tasks, habits, goals, journal, logged time and notes, and answers other questions too.',
  'Type your question and press Enter. Shift+Enter starts a new line; on a phone, Enter starts a new line and the arrow sends. Cmd+Enter (Ctrl+Enter on Windows) always sends.',
  'You can send another question while it is still answering: it waits its turn and goes once the answer before it is in.',
  'It remembers the conversation, so you can ask a follow-up such as "Why that one first?". Press "New chat" to start over; each new day starts a new chat too.',
  'Your earlier chats are under the clock button beside "New chat". Press one to read it again or carry on with it, or press its bin to delete it.',
  'It is asked through the model shown above the box: Claude (from Anthropic) or Gemini (from Google), with your own API key for each. Press the model to choose another, and for Claude, how much effort it puts in.',
  'Your data and the conversation are sent to the company behind the chosen model each time you ask, and nowhere else.',
  'It can change your tasks when you ask it to: move one to another day or hour, rename it, change its description or tags, mark it urgent or inactive, tick it off or reopen it, add a task or delete one. It changes them straight away and lists what it did under its answer, with an "Undo" button that puts them back.',
  'Parts of the app you have switched off in Settings are not sent.',
  'Your chats stay on this device only, the latest 30 of them.',
] as const

/** What the page says before anything is asked. */
export const ASSISTANT_EMPTY = 'Ask anything: about your tasks, habits and journal, or anything else.'

export const QUESTION_LABEL = 'Your question'
export const QUESTION_PLACEHOLDER = 'Ask anything…'
export const SEND = 'Send'
export const ASKING = 'Thinking…'
/** Under a question sent while an answer is on its way (AI-13). */
export const WAITING = 'Sends after this answer'
export const NEW_CHAT = 'New chat'

/** The past chats (AI-14). */
export const CHAT_HISTORY = 'Chat history'
export const DELETE_CHAT = 'Delete chat'
export const CHAT_DELETED = 'Chat deleted'
export const UNDO_DELETE = 'Undo'

/** A chat named by its first question's first line. */
export function describeChatTitle(chat: AssistantChat): string {
  const first = chat.messages.find((message) => message.role === 'user')?.text ?? ''
  return first.split('\n').find((line) => line.trim() !== '')?.trim() ?? ''
}

/** Under a chat's name: the day it was last spoken in, and how many questions it holds. */
export function describeChatDetails(chat: AssistantChat, now: Date): string {
  const questions = chat.messages.filter((message) => message.role === 'user').length
  return `${describeChatDay(chatLastAt(chat), now)} · ${String(questions)} ${questions === 1 ? 'question' : 'questions'}`
}

/** `Today`, `Yesterday`, `Nov 3`, or `Nov 3, 2025` in another year. */
function describeChatDay(at: string, now: Date): string {
  const moment = new Date(at)
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1)
  if (moment.toDateString() === now.toDateString()) return 'Today'
  if (moment.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return moment.toLocaleDateString(locale(), {
    month: 'short',
    day: 'numeric',
    ...(moment.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }),
  })
}

/** How each side of the conversation is named to a screen reader. */
export const MESSAGE_LABELS = { user: 'You', model: 'Assistant' } as const

/** Each service by name, as the owner knows it. */
export const PROVIDER_NAMES: Readonly<Record<AssistantProvider, string>> = { claude: 'Claude', gemini: 'Gemini' }

/** Shown instead of the box until the device has a key for the model chosen (AI-3). */
export function describeNoKey(provider: AssistantProvider): readonly string[] {
  return [
    provider === 'claude' ? 'Claude needs an Anthropic API key on this device.' : 'Gemini needs a Gemini API key on this device.',
    'Open Settings, find "Assistant" under Features, press the arrow in front of it, and paste your key there. Or press the model above to choose another.',
  ]
}
export const OPEN_SETTINGS = 'Open Settings'

/** Why no answer came (AI-8), in a sentence that says what to do about it. */
export function describeAssistantFailure(failure: AssistantFailure, provider: AssistantProvider): string {
  const name = PROVIDER_NAMES[provider]
  switch (failure) {
    case 'key':
      return `${name} did not accept the API key. Check it in Settings, under "Assistant".`
    case 'billing':
      return 'Your Anthropic account has no credit left. Add some at console.anthropic.com, then try again.'
    case 'busy':
      return provider === 'gemini'
        ? 'Gemini is busy or your free quota is used up. Try again in a minute.'
        : 'Claude is busy or you have asked too often for now. Try again in a minute.'
    case 'slow':
      return `${name} took too long to answer. Try again in a minute, or choose less effort.`
    case 'offline':
      return `${name} could not be reached. Check your connection and try again.`
    case 'refused':
      return `${name} gave no answer to that. Try asking differently.`
    case 'other':
      return `Something went wrong asking ${name}.`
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
  'claude-haiku-5-5': 'Quickest and cheapest: a fraction of a cent a question.',
  'claude-sonnet-5-5': 'Thinks more carefully. About 20 times what Haiku costs, a few cents a question.',
  'claude-opus-5-5': 'The most capable. Twice what Sonnet costs.',
  gemini: 'Free with a Google key. Uses Flash-Lite when Flash is busy.',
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
export const CHOOSE_MODEL = 'Choose model'
export const MODEL_HEADING = 'Model'
export const EFFORT_HEADING = 'Effort'
export const EFFORT_DESCRIPTION =
  'How hard Claude thinks before it answers. More effort gives more considered answers but is slower and costs more.'
export const GEMINI_EFFORT = 'Gemini decides for itself how hard to think.'
export const EFFORT_LABELS: Readonly<Record<AssistantEffort, string>> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  xhigh: 'Extra high',
  max: 'Max',
}
/** On a model without a key on this device, in the chooser (AI-17). */
export const NEEDS_KEY = 'Needs a key in Settings'

/** The chooser's button: the model, and the effort for Claude. */
export function describeModelChoice(model: AssistantModelId, effort: AssistantEffort): string {
  return model === 'gemini' ? MODEL_NAMES[model] : `${MODEL_NAMES[model]} · ${EFFORT_LABELS[effort]} effort`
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
  claude: 'Anthropic API key',
  gemini: 'Gemini API key',
}
export const KEY_DESCRIPTIONS: Readonly<Record<AssistantProvider, string>> = {
  claude:
    'For Claude. Get one at console.anthropic.com; Anthropic charges for what you ask. Kept on this device only: it is not synced to your other devices and not in the backup.',
  gemini:
    'For Gemini. Get one free at aistudio.google.com. Kept on this device only: it is not synced to your other devices and not in the backup.',
}
export const SAVE_KEY = 'Save key'
export const REMOVE_KEY = 'Remove key'

/** A saved key, shown by its last four characters only. */
export function describeSavedKey(apiKey: string): string {
  return `Key saved on this device, ending in ${apiKey.slice(-4)}`
}

/**
 * The answer kept when tasks were changed (AI-15) but the model stopped
 * before saying so: the card under it says what was done.
 */
export const EDITS_WITHOUT_ANSWER = 'I changed the tasks below, but the model stopped before I could say more.'

/** The card under an answer that changed tasks (AI-16). */
export function describeEditsHeading(count: number): string {
  return count === 1 ? 'Changed 1 task' : `Changed ${String(count)} tasks`
}
export const UNDO_EDITS = 'Undo'
export const EDITS_UNDONE = 'Undone: the tasks are back as they were.'
export const EDITS_CANNOT_UNDO =
  'These tasks have changed since, so this can no longer be undone here. Change them back by hand, or ask the assistant to.'

/** One change, in a sentence: `Moved “Call the bank” to Fri, Dec 12`. */
export function describeEdit({ kind, title, value }: AssistantEdit): string {
  const name = `“${title}”`
  switch (kind) {
    case 'created':
      return `Added ${name}`
    case 'title':
      return `Renamed to ${name}`
    case 'description':
      return `Changed the description of ${name}`
    case 'day':
      return value === null ? `Took the day off ${name}` : `Moved ${name} to ${describeDay(value as LocalDay)}`
    case 'time':
      return value === null ? `Took the hour off ${name}` : `Set ${name} for ${value}`
    case 'urgent':
      return value === 'yes' ? `Marked ${name} urgent` : `Marked ${name} not urgent`
    case 'inactive':
      return value === 'yes' ? `Set ${name} aside as inactive` : `Made ${name} active again`
    case 'tagged':
      return `Tagged ${name} #${value ?? ''}`
    case 'untagged':
      return `Took #${value ?? ''} off ${name}`
    case 'completed':
      return `Ticked off ${name}`
    case 'reopened':
      return `Reopened ${name}`
    case 'deleted':
      return `Moved ${name} to the trash`
  }
}
