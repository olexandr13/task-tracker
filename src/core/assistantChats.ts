import type { AssistantMessage } from './assistant'
import { markAssistantEditsUndone } from './assistantEdits'
import { toLocalDay } from './day'

/**
 * The assistant's chats (AI-14): every conversation kept, which of them is on
 * screen, and when a past one was opened again.
 *
 * Which chat is still going is derived (AI-12): the one on screen, while it was
 * last spoken in — or opened from the history — today. Nothing is cleared at
 * midnight; a new day simply shows a new chat, and yesterday's is in the history.
 */

/** How many chats are kept, the latest spoken in; older ones are let go of. */
export const MAX_ASSISTANT_CHATS = 30

/** One conversation (AI-11), named by an id of its own. */
export interface AssistantChat {
  readonly id: string
  /** Its turns, oldest first. */
  readonly messages: readonly AssistantMessage[]
}

export interface AssistantChats {
  /** Every chat kept, the latest spoken in first. */
  readonly chats: readonly AssistantChat[]
  /** The chat on screen, or null for a new one nothing has been asked in yet. */
  readonly openId: string | null
  /** When the chat on screen was opened from the history, or null when it was not. */
  readonly openedAt: string | null
}

/** No chats yet, a new one on screen. */
export const NO_ASSISTANT_CHATS: AssistantChats = { chats: [], openId: null, openedAt: null }

/** A new chat, nothing yet said in it. */
export function newAssistantChat(): AssistantChat {
  return { id: crypto.randomUUID(), messages: [] }
}

/** When a chat was last spoken in, or `''` for one nothing was said in. */
export function chatLastAt(chat: AssistantChat): string {
  return chat.messages.at(-1)?.at ?? ''
}

/** The chat still going at `now` (AI-12), or null when a new one is on screen. */
export function openAssistantChat(state: AssistantChats, now: Date = new Date()): AssistantChat | null {
  const chat = state.chats.find((candidate) => candidate.id === state.openId)
  if (chat === undefined) return null
  const today = toLocalDay(now)
  const going = [chatLastAt(chat), state.openedAt ?? ''].some((at) => at !== '' && toLocalDay(new Date(at)) === today)
  return going ? chat : null
}

/** The chats not on screen, the latest spoken in first (AI-14). */
export function assistantChatHistory(state: AssistantChats, now: Date = new Date()): AssistantChat[] {
  const open = openAssistantChat(state, now)
  return state.chats.filter((chat) => chat.id !== open?.id && chat.messages.length > 0)
}

/** `chat` kept as it now stands, first as the latest spoken in, and on screen. */
export function keepAssistantChat(state: AssistantChats, chat: AssistantChat): AssistantChats {
  return {
    chats: [chat, ...state.chats.filter((other) => other.id !== chat.id)].slice(0, MAX_ASSISTANT_CHATS),
    openId: chat.id,
    openedAt: state.openId === chat.id ? state.openedAt : null,
  }
}

/**
 * `chat` kept as it now stands, the latest spoken in, while another stays on
 * screen: an answer that changed tasks (AI-15) arriving after its chat was
 * left, kept so its changes can still be seen and undone (AI-16).
 */
export function fileAssistantChat(state: AssistantChats, chat: AssistantChat): AssistantChats {
  const chats = [chat, ...state.chats.filter((other) => other.id !== chat.id)].slice(0, MAX_ASSISTANT_CHATS)
  return { ...state, chats }
}

/** A new chat on screen (AI-11); the one before stays in the history. */
export function startAssistantChat(state: AssistantChats): AssistantChats {
  return { ...state, openId: null, openedAt: null }
}

/** The chat `id` on screen again, opened at `now`, so it goes on today (AI-14). */
export function reopenAssistantChat(state: AssistantChats, id: string, now: Date = new Date()): AssistantChats {
  if (!state.chats.some((chat) => chat.id === id)) return state
  return { ...state, openId: id, openedAt: now.toISOString() }
}

/** The chats without `id`; a new chat on screen if it was the one there. */
export function removeAssistantChat(state: AssistantChats, id: string): AssistantChats {
  const chats = state.chats.filter((chat) => chat.id !== id)
  return state.openId === id ? { chats, openId: null, openedAt: null } : { ...state, chats }
}

/** A removed chat back where it was, by when it was last spoken in. */
export function restoreAssistantChat(state: AssistantChats, chat: AssistantChat): AssistantChats {
  if (state.chats.some((other) => other.id === chat.id)) return state
  const chats = [...state.chats, chat].sort((a, b) => chatLastAt(b).localeCompare(chatLastAt(a)))
  return { ...state, chats: chats.slice(0, MAX_ASSISTANT_CHATS) }
}

/** The answer at `at` in chat `chatId` with its edits marked undone at `now` (AI-16). */
export function markAssistantChatEditsUndone(state: AssistantChats, chatId: string, at: string, now: Date = new Date()): AssistantChats {
  return {
    ...state,
    chats: state.chats.map((chat) =>
      chat.id !== chatId
        ? chat
        : {
            ...chat,
            messages: chat.messages.map((message) =>
              message.at === at && message.edits !== undefined ? { ...message, edits: markAssistantEditsUndone(message.edits, now) } : message,
            ),
          },
    ),
  }
}
