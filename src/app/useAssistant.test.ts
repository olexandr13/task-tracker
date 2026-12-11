// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createTask, type AssistantChats, type AssistantData, type AssistantMessage, type Task } from '../core'
import { DEFAULT_ASSISTANT_DEVICE, type AssistantDevice, type AssistantDeviceRepository } from '../storage/assistantDeviceRepository'
import { AssistantError, type AssistantSource } from '../storage/assistantSource'
import { useAssistant, type AssistantTasks } from './useAssistant'

/* Asking the assistant (AI-1, AI-2, AI-8, AI-11 in wiki/assistant.md; STORE-69 in wiki/storage.md). */

afterEach(cleanup)

const NOW = new Date(2026, 10, 3, 10, 0)
const DATA: AssistantData = { tasks: [], lists: [], goals: [], journal: [], activities: [], notes: [] }
const BEFORE: AssistantMessage[] = [
  { role: 'user', text: 'What next?', at: '2026-11-03T08:00:00.000Z' },
  { role: 'model', text: '- Walk', at: '2026-11-03T08:00:01.000Z' },
]

/** A device with `apiKey`, and `messages` as the chat on screen. */
function chatting(apiKey: string, messages: AssistantMessage[]): AssistantDevice {
  return messages.length === 0
    ? { ...DEFAULT_ASSISTANT_DEVICE, apiKey }
    : { apiKey, chats: [{ id: 'chat', messages }], openId: 'chat', openedAt: null }
}

/** The turns of the chat spoken in last. */
function kept(chats: AssistantChats): readonly AssistantMessage[] {
  return chats.chats[0]?.messages ?? []
}

function repository(saved: AssistantDevice = DEFAULT_ASSISTANT_DEVICE) {
  const save = vi.fn<(device: AssistantDevice) => void>()
  const device: AssistantDeviceRepository = { load: () => saved, save, subscribe: () => () => {} }
  return { device, save }
}

function source(ask: AssistantSource['ask']) {
  return { ask: vi.fn(ask) }
}

describe('useAssistant', () => {
  it('asks nothing without a key, nor a blank question (AI-3)', async () => {
    const gemini = source(() => Promise.resolve('- Walk'))
    const keyless = renderHook(() => useAssistant(gemini, repository().device))
    await act(async () => { expect(await keyless.result.current.ask(DATA, 'Hi', NOW)).toBe(false) })
    const keyed = renderHook(() => useAssistant(gemini, repository(chatting('k', [])).device))
    await act(async () => { expect(await keyed.result.current.ask(DATA, '   ', NOW)).toBe(false) })

    expect(gemini.ask).not.toHaveBeenCalled()
  })

  it('sends the conversation with the new question, the data in the instructions, and keeps the answer (AI-4, AI-11)', async () => {
    const gemini = source(() => Promise.resolve('* Because it is short'))
    const { device, save } = repository(chatting('key-1', BEFORE))
    const { result } = renderHook(() => useAssistant(gemini, device))

    await act(async () => { expect(await result.current.ask(DATA, ' Why? ', NOW)).toBe(true) })

    const [apiKey, instructions, sent] = gemini.ask.mock.calls[0] ?? []
    expect(apiKey).toBe('key-1')
    expect(instructions).toContain('Now: Tuesday 2026-11-03, 10:00.')
    expect(sent?.map((message) => message.text)).toEqual(['What next?', '- Walk', 'Why?'])
    expect(kept(result.current.chats).map((message) => message.text)).toEqual(['What next?', '- Walk', 'Why?', '- Because it is short'])
    expect(save).toHaveBeenLastCalledWith(expect.objectContaining({ apiKey: 'key-1' }))
  })

  it('shows a question as pending until its answer is in, and sends one asked meanwhile after it, with that answer (AI-13)', async () => {
    const answers: ((text: string) => void)[] = []
    const gemini = source(() => new Promise((resolve) => { answers.push(resolve) }))
    const { result } = renderHook(() => useAssistant(gemini, repository(chatting('k', [])).device))

    let first: Promise<boolean> = Promise.resolve(false)
    let second: Promise<boolean> = Promise.resolve(false)
    act(() => { first = result.current.ask(DATA, 'Plan my day', NOW) })
    act(() => { second = result.current.ask(DATA, 'And tomorrow?', NOW) })
    expect(result.current.pending).toEqual(['Plan my day', 'And tomorrow?'])
    expect(kept(result.current.chats)).toEqual([])
    expect(gemini.ask).toHaveBeenCalledTimes(1)

    await act(async () => {
      answers[0]?.('- Walk')
      expect(await first).toBe(true)
    })
    expect(result.current.pending).toEqual(['And tomorrow?'])
    expect(gemini.ask.mock.calls[1]?.[2].map((message) => message.text)).toEqual(['Plan my day', '- Walk', 'And tomorrow?'])

    await act(async () => {
      answers[1]?.('- Rest')
      expect(await second).toBe(true)
    })
    expect(result.current.pending).toEqual([])
    expect(kept(result.current.chats).map((message) => message.text)).toEqual(['Plan my day', '- Walk', 'And tomorrow?', '- Rest'])
  })

  it('sends none of the questions waiting behind one that brought nothing back (AI-8, AI-13)', async () => {
    let fail: (error: Error) => void = () => {}
    const gemini = source(() => new Promise((_resolve, reject) => { fail = reject }))
    const { result } = renderHook(() => useAssistant(gemini, repository(chatting('k', BEFORE)).device))

    let first: Promise<boolean> = Promise.resolve(true)
    let second: Promise<boolean> = Promise.resolve(true)
    act(() => {
      first = result.current.ask(DATA, 'Why?', NOW)
      second = result.current.ask(DATA, 'And?', NOW)
    })
    await act(async () => {
      fail(new AssistantError('busy', 'High demand.'))
      expect([await first, await second]).toEqual([false, false])
    })

    expect(gemini.ask).toHaveBeenCalledTimes(1)
    expect(result.current.pending).toEqual([])
    expect(result.current.problem?.failure).toBe('busy')
    expect(kept(result.current.chats)).toEqual(BEFORE)
  })

  it('says why no answer came, leaving the conversation as it was (AI-8)', async () => {
    const gemini = source(() => Promise.reject(new AssistantError('key', 'API key not valid.')))
    const { result } = renderHook(() => useAssistant(gemini, repository(chatting('bad', BEFORE)).device))

    await act(async () => { expect(await result.current.ask(DATA, 'Why?', NOW)).toBe(false) })

    expect(result.current.problem).toEqual({ failure: 'key', detail: 'API key not valid.' })
    expect(kept(result.current.chats)).toEqual(BEFORE)
  })

  it('starts a new chat, keeping the old one in the history and dropping an answer to it that comes after (AI-11, AI-14)', async () => {
    let answer: (text: string) => void = () => {}
    const gemini = source(() => new Promise((resolve) => { answer = resolve }))
    const { result } = renderHook(() => useAssistant(gemini, repository(chatting('k', BEFORE)).device))

    let first: Promise<boolean> = Promise.resolve(false)
    act(() => { first = result.current.ask(DATA, 'Why?', NOW) })
    act(() => { result.current.clear() })
    expect(result.current.chats.openId).toBeNull()
    expect(result.current.pending).toEqual([])
    await act(async () => {
      answer('- Late')
      await first
    })

    expect(result.current.chats).toEqual({ chats: [{ id: 'chat', messages: BEFORE }], openId: null, openedAt: null })
  })

  it('opens a past chat and goes on with it, and deletes and puts back a chat (AI-14)', async () => {
    const gemini = source(() => Promise.resolve('Sure'))
    const { result } = renderHook(() => useAssistant(gemini, repository(chatting('k', BEFORE)).device))
    const tomorrow = new Date(2026, 10, 4, 8, 0)

    act(() => { result.current.clear() })
    act(() => { result.current.open('chat', tomorrow) })
    await act(async () => { expect(await result.current.ask(DATA, 'More?', tomorrow)).toBe(true) })

    expect(gemini.ask.mock.calls[0]?.[2].map((message) => message.text)).toEqual(['What next?', '- Walk', 'More?'])
    expect(result.current.chats.chats.map((chat) => chat.id)).toEqual(['chat'])
    const [chat] = result.current.chats.chats
    act(() => { result.current.remove('chat') })
    expect(result.current.chats).toEqual({ chats: [], openId: null, openedAt: null })
    act(() => { if (chat !== undefined) result.current.restore(chat) })
    expect(result.current.chats.chats).toEqual([chat])
  })

  it('gives and takes away the key, a blank one being none (AI-2)', () => {
    const { device, save } = repository()
    const { result } = renderHook(() => useAssistant(source(() => Promise.resolve('')), device))

    act(() => { result.current.setKey('  key-1 ') })
    expect(result.current.apiKey).toBe('key-1')
    act(() => { result.current.setKey('   ') })
    expect(result.current.apiKey).toBeNull()
    expect(save).toHaveBeenLastCalledWith(DEFAULT_ASSISTANT_DEVICE)
  })

  it("starts a new chat on a new day: yesterday's turns are not sent, and give way to today's (AI-12)", async () => {
    const gemini = source(() => Promise.resolve('Morning'))
    const { result } = renderHook(() => useAssistant(gemini, repository(chatting('k', BEFORE)).device))
    const tomorrow = new Date(2026, 10, 4, 8, 0)

    await act(async () => { expect(await result.current.ask(DATA, 'Hello', tomorrow)).toBe(true) })

    expect(gemini.ask.mock.calls[0]?.[2].map((message) => message.text)).toEqual(['Hello'])
    expect(result.current.chats.chats.map((chat) => chat.messages.map((message) => message.text))).toEqual([
      ['Hello', 'Morning'],
      ['What next?', '- Walk'],
    ])
  })

  describe('changing tasks (AI-15, AI-16)', () => {
    const BANK: Task = { ...createTask('Call the bank', null, NOW), id: 'aaaaaaaa-1111-4000-8000-000000000001' }

    /** Tasks held as useTasks holds them, each change built on the latest. */
    function holder(start: readonly Task[] = [BANK]) {
      const held = { tasks: start }
      const tasks: AssistantTasks = {
        change: (change) => {
          held.tasks = change(held.tasks)
          return held.tasks
        },
        tags: [],
        reward: null,
      }
      return { held, tasks }
    }

    /** A source whose model makes the urgent its call, then answers. */
    const urgentThenAnswer: AssistantSource['ask'] = (_key, _instructions, _messages, tools) => {
      tools?.run([{ name: 'update_task', args: { task_id: 'aaaaaaaa', urgent: true } }])
      return Promise.resolve('Made it urgent.')
    }

    it('lets the answer change the tasks, and keeps what it changed with it', async () => {
      const gemini = source(urgentThenAnswer)
      const { held, tasks } = holder()
      const { result } = renderHook(() => useAssistant(gemini, repository(chatting('k', [])).device))

      await act(async () => { expect(await result.current.ask(DATA, 'Make the bank urgent', NOW, tasks)).toBe(true) })

      expect(held.tasks[0]?.urgent).toBe(true)
      expect(gemini.ask.mock.calls[0]?.[3]?.tools.map((tool) => tool.name)).toEqual(['update_task', 'create_task', 'delete_task'])
      const answer = kept(result.current.chats)[1]
      expect(answer?.text).toBe('Made it urgent.')
      expect(answer?.edits?.edits).toEqual([{ kind: 'urgent', taskId: BANK.id, title: 'Call the bank', value: 'yes' }])
    })

    it('gives the model no tools when asked without the tasks', async () => {
      const gemini = source(() => Promise.resolve('Hi'))
      const { result } = renderHook(() => useAssistant(gemini, repository(chatting('k', [])).device))
      await act(async () => { await result.current.ask(DATA, 'Hi', NOW) })
      expect(gemini.ask.mock.calls[0]?.[3]).toBeUndefined()
    })

    it('reminds the model in later turns of what an answer changed', async () => {
      const gemini = source(urgentThenAnswer)
      const { tasks } = holder()
      const { result } = renderHook(() => useAssistant(gemini, repository(chatting('k', [])).device))

      // Asked now: an answer counts on the day it arrives (AI-12).
      await act(async () => { await result.current.ask(DATA, 'Make it urgent', new Date(), tasks) })
      await act(async () => { await result.current.ask(DATA, 'Thanks', new Date(), tasks) })

      expect(gemini.ask.mock.calls[1]?.[2][1]?.text).toContain('[Tasks changed in this turn:')
    })

    it('takes the changes back on Undo, marking them undone, and refuses once the tasks have changed since', async () => {
      const { held, tasks } = holder()
      const { result } = renderHook(() => useAssistant(source(urgentThenAnswer), repository(chatting('k', [])).device))
      await act(async () => { await result.current.ask(DATA, 'Make it urgent', NOW, tasks) })
      const chatId = result.current.chats.openId ?? ''
      const at = kept(result.current.chats)[1]?.at ?? ''

      // Changed by hand since: nothing is taken back.
      held.tasks = held.tasks.map((task) => ({ ...task, title: 'Call the bank today' }))
      act(() => { expect(result.current.undoEdits(chatId, at, tasks, NOW)).toBe(false) })
      expect(held.tasks[0]?.urgent).toBe(true)

      held.tasks = held.tasks.map((task) => ({ ...task, title: 'Call the bank' }))
      act(() => { expect(result.current.undoEdits(chatId, at, tasks, NOW)).toBe(true) })
      expect(held.tasks).toEqual([BANK])
      expect(kept(result.current.chats)[1]?.edits?.undoneAt).toBe(NOW.toISOString())
    })

    it('keeps the question and what was changed when Gemini fails after changing tasks', async () => {
      const gemini = source((_key, _instructions, _messages, tools) => {
        tools?.run([{ name: 'update_task', args: { task_id: 'aaaaaaaa', urgent: true } }])
        return Promise.reject(new AssistantError('busy', 'High demand.'))
      })
      const { tasks } = holder()
      const { result } = renderHook(() => useAssistant(gemini, repository(chatting('k', [])).device))

      await act(async () => { expect(await result.current.ask(DATA, 'Make it urgent', NOW, tasks)).toBe(true) })

      expect(result.current.problem?.failure).toBe('busy')
      expect(kept(result.current.chats).map((message) => message.role)).toEqual(['user', 'model'])
      expect(kept(result.current.chats)[1]?.edits?.edits).toHaveLength(1)
    })

    it('files an answer that changed tasks in its chat when a new chat was started meanwhile', async () => {
      const answers: (() => void)[] = []
      const gemini = source(
        (_key, _instructions, _messages, tools) =>
          new Promise((resolve) => {
            answers.push(() => {
              tools?.run([{ name: 'update_task', args: { task_id: 'aaaaaaaa', urgent: true } }])
              resolve('Done.')
            })
          }),
      )
      const { tasks } = holder()
      const { result } = renderHook(() => useAssistant(gemini, repository(chatting('k', BEFORE)).device))

      act(() => { void result.current.ask(DATA, 'Make it urgent', NOW, tasks) })
      act(() => { result.current.clear() })
      await act(async () => {
        answers[0]?.()
        await Promise.resolve()
      })

      expect(result.current.chats.openId).toBeNull()
      expect(kept(result.current.chats).at(-1)?.edits?.edits).toHaveLength(1)
    })
  })
})
