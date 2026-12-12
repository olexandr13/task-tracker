import { describe, expect, it } from 'vitest'
import { completeTask, createTask, MAX_ASSISTANT_CHATS, MAX_ASSISTANT_MESSAGES, type AssistantEdits, type AssistantMessage } from '../core'
import { DEFAULT_ASSISTANT_DEVICE, type AssistantDevice } from './assistantDeviceRepository'
import { ASSISTANT_DEVICE_SCHEMA_VERSION, readAssistantDevice, toStoredAssistantDevice } from './assistantDeviceSchema'

/* What the assistant keeps on this device (STORE-69 in wiki/storage.md, AI-2, AI-11, AI-14, AI-17, AI-18, AI-19 in wiki/assistant.md). */

const AT = '2026-11-03T10:00:00.000Z'
const CONVERSATION: AssistantMessage[] = [
  { role: 'user', text: 'Tonight?', at: AT },
  { role: 'model', text: '- Walk', at: AT, model: 'claude-haiku-5-5' },
]
/** A conversation as saved before answers kept their model. */
const OLD_CONVERSATION: AssistantMessage[] = [
  { role: 'user', text: 'Tonight?', at: AT },
  { role: 'model', text: '- Walk', at: AT },
]
/** A device whose one key, before version 5, was Gemini's. */
const OLD_KEY = { ...DEFAULT_ASSISTANT_DEVICE, keys: { claude: null, gemini: 'k' } }
const DEVICE: AssistantDevice = {
  keys: { claude: 'key-1234', gemini: 'key-5678' },
  model: 'claude-sonnet-5-5',
  effort: 'high',
  chats: [
    { id: 'a', messages: CONVERSATION },
    { id: 'b', messages: CONVERSATION.slice(0, 1) },
  ],
  openId: 'a',
  openedAt: AT,
}

describe('readAssistantDevice', () => {
  it('reads back what was saved', () => {
    expect(readAssistantDevice(toStoredAssistantDevice(DEVICE))).toEqual(DEVICE)
  })

  it('saves nothing for a device with no key, no chats and nothing chosen', () => {
    expect(toStoredAssistantDevice(DEFAULT_ASSISTANT_DEVICE)).toBeNull()
    expect(toStoredAssistantDevice({ ...DEFAULT_ASSISTANT_DEVICE, effort: 'max' })).not.toBeNull()
  })

  it('keeps the chats after the keys are removed', () => {
    const keyless = { ...DEVICE, keys: { claude: null, gemini: null } }
    expect(readAssistantDevice(toStoredAssistantDevice(keyless))).toEqual(keyless)
  })

  it('upgrades a version 4 device: its key is Gemini’s, and Haiku at low effort is chosen (AI-17, AI-18)', () => {
    const device = readAssistantDevice({ version: 4, apiKey: 'k', chats: [{ id: 'a', messages: OLD_CONVERSATION }], openId: 'a', openedAt: AT })
    expect(device).toEqual({ ...OLD_KEY, chats: [{ id: 'a', messages: OLD_CONVERSATION }], openId: 'a', openedAt: AT })
    expect(device?.model).toBe('claude-haiku-5-5')
    expect(device?.effort).toBe('low')
  })

  it('falls back to the defaults for a model or effort no longer offered, keeping the rest', () => {
    const stored = { ...toStoredAssistantDevice(DEVICE), model: 'gemini-ultra', effort: 'huge' }
    expect(readAssistantDevice(stored)).toEqual({ ...DEVICE, model: 'claude-haiku-5-5', effort: 'low' })
  })

  it('upgrades a version 2 conversation into the one chat, on screen', () => {
    const device = readAssistantDevice({ version: 2, apiKey: 'k', messages: OLD_CONVERSATION })
    expect(device?.chats).toEqual([{ id: expect.any(String), messages: OLD_CONVERSATION }])
    expect(device?.openId).toBe(device?.chats[0]?.id)
    expect(readAssistantDevice({ version: 2, apiKey: 'k', messages: [] })).toEqual(OLD_KEY)
  })

  it('upgrades a version 1 answer into the turn it was, keeping the key', () => {
    expect(readAssistantDevice({ version: 1, apiKey: 'k', answer: { question: '', text: '- Walk', askedAt: AT } })?.chats[0]?.messages).toEqual([
      { role: 'user', text: 'What should I do next?', at: AT },
      { role: 'model', text: '- Walk', at: AT },
    ])
    expect(readAssistantDevice({ version: 1, apiKey: 'k', answer: null })).toEqual(OLD_KEY)
  })

  it('does not trust a version it does not know, or a key that is not one', () => {
    const keys = { claude: null, gemini: 'k' }
    expect(readAssistantDevice({ version: ASSISTANT_DEVICE_SCHEMA_VERSION + 1, keys, chats: [] })).toBeNull()
    expect(readAssistantDevice({ version: ASSISTANT_DEVICE_SCHEMA_VERSION, keys: { ...keys, claude: 42 }, chats: [] })).toBeNull()
    expect(readAssistantDevice({ version: ASSISTANT_DEVICE_SCHEMA_VERSION, keys: { ...keys, gemini: '  ' }, chats: [] })).toBeNull()
    expect(readAssistantDevice({ version: ASSISTANT_DEVICE_SCHEMA_VERSION, chats: [] })).toBeNull()
    expect(readAssistantDevice({ version: 4, apiKey: 42, chats: [] })).toBeNull()
    expect(readAssistantDevice('key')).toBeNull()
  })

  it('lets go of a chat it cannot read, keeping the key and the others, and of a chat on screen it no longer has', () => {
    const broken = [...CONVERSATION, { role: 'system', text: 'x', at: AT }]
    expect(
      readAssistantDevice({
        version: ASSISTANT_DEVICE_SCHEMA_VERSION,
        keys: OLD_KEY.keys,
        chats: [{ id: 'bad', messages: broken }, { messages: CONVERSATION }, { id: 'good', messages: CONVERSATION }],
        openId: 'bad',
        openedAt: AT,
      }),
    ).toEqual({ ...OLD_KEY, chats: [{ id: 'good', messages: CONVERSATION }], openId: null, openedAt: null })
  })

  it('reads no more chats, nor turns in each, than are kept', () => {
    const long = Array.from({ length: MAX_ASSISTANT_MESSAGES + 4 }, (_, at) => ({ role: 'user', text: String(at), at: AT }))
    const chats = Array.from({ length: MAX_ASSISTANT_CHATS + 2 }, (_, index) => ({ id: String(index), messages: long }))
    const device = readAssistantDevice({ version: ASSISTANT_DEVICE_SCHEMA_VERSION, keys: OLD_KEY.keys, chats, openId: null, openedAt: null })

    expect(device?.chats).toHaveLength(MAX_ASSISTANT_CHATS)
    expect(device?.chats[0]?.messages).toHaveLength(MAX_ASSISTANT_MESSAGES)
  })
})

describe('an answer’s edits (AI-16)', () => {
  const task = createTask('Call the bank', null, new Date(AT))
  const edits: AssistantEdits = {
    edits: [{ kind: 'completed', taskId: task.id, title: task.title, value: null }],
    before: [task],
    after: [completeTask(task, new Date(AT))],
    undoneAt: null,
  }
  const withEdits: AssistantDevice = {
    ...DEVICE,
    chats: [{ id: 'a', messages: [CONVERSATION[0] as AssistantMessage, { ...(CONVERSATION[1] as AssistantMessage), edits }] }],
  }

  it('reads back an answer with what it changed, its tasks saved as tasks are', () => {
    const stored = toStoredAssistantDevice(withEdits)
    expect(stored?.version).toBe(ASSISTANT_DEVICE_SCHEMA_VERSION)
    expect(stored?.chats[0]?.messages[1]?.edits?.before[0]).toEqual({ version: expect.any(Number), task })
    expect(readAssistantDevice(stored)).toEqual(withEdits)
  })

  it('keeps the answer without its card when its edits cannot be trusted', () => {
    const stored = JSON.parse(JSON.stringify(toStoredAssistantDevice(withEdits))) as { chats: { messages: { edits?: { before: unknown[] } }[] }[] }
    const answer = stored.chats[0]?.messages[1]
    if (answer?.edits !== undefined) answer.edits.before = [{ version: 1 }]
    expect(readAssistantDevice(stored)?.chats[0]?.messages[1]).toEqual(CONVERSATION[1])
  })

  it('reads a version 3 record, which had no edits', () => {
    const chats = [{ id: 'a', messages: OLD_CONVERSATION }]
    expect(readAssistantDevice({ version: 3, apiKey: 'k', chats, openId: 'a', openedAt: AT })).toEqual({ ...OLD_KEY, chats, openId: 'a', openedAt: AT })
  })
})
