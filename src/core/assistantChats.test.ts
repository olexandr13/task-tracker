import { describe, expect, it } from 'vitest'
import type { AssistantMessage } from './assistant'
import { completeTask, createTask } from './task'
import {
  assistantChatHistory,
  fileAssistantChat,
  keepAssistantChat,
  markAssistantChatEditsUndone,
  MAX_ASSISTANT_CHATS,
  NO_ASSISTANT_CHATS,
  openAssistantChat,
  removeAssistantChat,
  reopenAssistantChat,
  restoreAssistantChat,
  startAssistantChat,
  type AssistantChat,
  type AssistantChats,
} from './assistantChats'

/* The assistant's chats (AI-12, AI-14 in wiki/assistant.md). */

function said(text: string, at: Date): AssistantMessage[] {
  return [
    { role: 'user', text, at: at.toISOString() },
    { role: 'model', text: `About ${text}`, at: at.toISOString() },
  ]
}

const MONDAY = new Date(2026, 10, 2, 9, 0)
const TUESDAY = new Date(2026, 10, 3, 23, 50)
const OLD: AssistantChat = { id: 'old', messages: said('Monday', MONDAY) }
const LATE: AssistantChat = { id: 'late', messages: said('Tuesday', TUESDAY) }
const STATE: AssistantChats = { chats: [LATE, OLD], openId: 'late', openedAt: null }

describe('openAssistantChat', () => {
  it('keeps the chat on screen through the day it was last spoken in, and shows a new one the next (AI-12)', () => {
    expect(openAssistantChat(STATE, new Date(2026, 10, 3, 23, 59))).toBe(LATE)
    expect(openAssistantChat(STATE, new Date(2026, 10, 4, 0, 1))).toBeNull()
    expect(openAssistantChat(NO_ASSISTANT_CHATS, TUESDAY)).toBeNull()
  })

  it('goes on with a past chat opened today (AI-14)', () => {
    const wednesday = new Date(2026, 10, 4, 8, 0)
    const opened = reopenAssistantChat(STATE, 'old', wednesday)

    expect(openAssistantChat(opened, wednesday)).toBe(OLD)
    expect(openAssistantChat(opened, new Date(2026, 10, 5, 8, 0))).toBeNull()
  })
})

describe('assistantChatHistory', () => {
  it('lists the chats not on screen, the latest spoken in first (AI-14)', () => {
    expect(assistantChatHistory(STATE, TUESDAY)).toEqual([OLD])
    expect(assistantChatHistory(STATE, new Date(2026, 10, 4, 8, 0))).toEqual([LATE, OLD])
    expect(assistantChatHistory(startAssistantChat(STATE), TUESDAY)).toEqual([LATE, OLD])
  })
})

describe('keepAssistantChat', () => {
  it('keeps a chat as it stands, first, on screen, and no more chats than are kept', () => {
    const grown = { ...OLD, messages: [...OLD.messages, ...said('Again', TUESDAY)] }
    expect(keepAssistantChat(STATE, grown)).toEqual({ chats: [grown, LATE], openId: 'old', openedAt: null })

    const many = Array.from({ length: MAX_ASSISTANT_CHATS }, (_, index) => ({ id: String(index), messages: said(String(index), MONDAY) }))
    const kept = keepAssistantChat({ chats: many, openId: null, openedAt: null }, LATE)
    expect(kept.chats).toHaveLength(MAX_ASSISTANT_CHATS)
    expect(kept.chats[0]).toBe(LATE)
  })

  it('keeps when a chat on screen was opened from the history', () => {
    const opened = reopenAssistantChat(STATE, 'old', TUESDAY)
    expect(keepAssistantChat(opened, OLD).openedAt).toBe(TUESDAY.toISOString())
  })
})

describe('removeAssistantChat and restoreAssistantChat', () => {
  it('takes a chat away, a new one on screen if it was there, and puts it back in its place (AI-14)', () => {
    const removed = removeAssistantChat(STATE, 'late')
    expect(removed).toEqual({ chats: [OLD], openId: null, openedAt: null })
    expect(restoreAssistantChat(removed, LATE).chats).toEqual([LATE, OLD])
    expect(removeAssistantChat(STATE, 'old')).toEqual({ chats: [LATE], openId: 'late', openedAt: null })
    expect(restoreAssistantChat(STATE, OLD)).toBe(STATE)
  })

  it('opens only a chat it has', () => {
    expect(reopenAssistantChat(STATE, 'gone', TUESDAY)).toBe(STATE)
  })
})

describe('an answer that changed tasks (AI-15, AI-16)', () => {
  it('is filed in its chat, the latest spoken in, while another stays on screen', () => {
    const filed: AssistantChat = { ...OLD, messages: [...OLD.messages, ...said('More', TUESDAY)] }
    expect(fileAssistantChat(STATE, filed)).toEqual({ chats: [filed, LATE], openId: 'late', openedAt: null })
  })

  it('has its edits marked undone, and nothing else', () => {
    const task = createTask('Call the bank', null, MONDAY)
    const edits = { edits: [{ kind: 'completed' as const, taskId: task.id, title: task.title, value: null }], before: [task], after: [completeTask(task, MONDAY)], undoneAt: null }
    const [question, answer] = said('Tick it', MONDAY)
    if (question === undefined || answer === undefined) throw new Error('No turns')
    const chat: AssistantChat = { id: 'edits', messages: [question, { ...answer, edits }] }
    const state: AssistantChats = { chats: [chat, OLD], openId: 'edits', openedAt: null }

    const undone = markAssistantChatEditsUndone(state, 'edits', answer.at, TUESDAY)

    expect(undone.chats[0]?.messages[1]?.edits?.undoneAt).toBe(TUESDAY.toISOString())
    expect(undone.chats[0]?.messages[0]).toBe(question)
    expect(undone.chats[1]).toBe(OLD)
  })
})
