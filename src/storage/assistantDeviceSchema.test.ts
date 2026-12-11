import { describe, expect, it } from 'vitest'
import { completeTask, createTask, MAX_ASSISTANT_CHATS, MAX_ASSISTANT_MESSAGES, type AssistantEdits, type AssistantMessage } from '../core'
import { DEFAULT_ASSISTANT_DEVICE, type AssistantDevice } from './assistantDeviceRepository'
import { ASSISTANT_DEVICE_SCHEMA_VERSION, readAssistantDevice, toStoredAssistantDevice } from './assistantDeviceSchema'

/* What the assistant keeps on this device (STORE-69 in wiki/storage.md, AI-2, AI-11, AI-14 in wiki/assistant.md). */

const AT = '2026-11-03T10:00:00.000Z'
const CONVERSATION: AssistantMessage[] = [
  { role: 'user', text: 'Tonight?', at: AT },
  { role: 'model', text: '- Walk', at: AT },
]
const DEVICE: AssistantDevice = {
  apiKey: 'key-1234',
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

  it('saves nothing for a device with no key and no chats', () => {
    expect(toStoredAssistantDevice(DEFAULT_ASSISTANT_DEVICE)).toBeNull()
  })

  it('keeps the chats after the key is removed', () => {
    expect(readAssistantDevice(toStoredAssistantDevice({ ...DEVICE, apiKey: null }))).toEqual({ ...DEVICE, apiKey: null })
  })

  it('upgrades a version 2 conversation into the one chat, on screen', () => {
    const device = readAssistantDevice({ version: 2, apiKey: 'k', messages: CONVERSATION })
    expect(device?.chats).toEqual([{ id: expect.any(String), messages: CONVERSATION }])
    expect(device?.openId).toBe(device?.chats[0]?.id)
    expect(readAssistantDevice({ version: 2, apiKey: 'k', messages: [] })).toEqual({ ...DEFAULT_ASSISTANT_DEVICE, apiKey: 'k' })
  })

  it('upgrades a version 1 answer into the turn it was, keeping the key', () => {
    expect(readAssistantDevice({ version: 1, apiKey: 'k', answer: { question: '', text: '- Walk', askedAt: AT } })?.chats[0]?.messages).toEqual([
      { role: 'user', text: 'What should I do next?', at: AT },
      { role: 'model', text: '- Walk', at: AT },
    ])
    expect(readAssistantDevice({ version: 1, apiKey: 'k', answer: null })).toEqual({ ...DEFAULT_ASSISTANT_DEVICE, apiKey: 'k' })
  })

  it('does not trust a version it does not know, or a key that is not one', () => {
    expect(readAssistantDevice({ version: ASSISTANT_DEVICE_SCHEMA_VERSION + 1, apiKey: 'k', chats: [] })).toBeNull()
    expect(readAssistantDevice({ version: ASSISTANT_DEVICE_SCHEMA_VERSION, apiKey: 42, chats: [] })).toBeNull()
    expect(readAssistantDevice({ version: ASSISTANT_DEVICE_SCHEMA_VERSION, apiKey: '  ', chats: [] })).toBeNull()
    expect(readAssistantDevice('key')).toBeNull()
  })

  it('lets go of a chat it cannot read, keeping the key and the others, and of a chat on screen it no longer has', () => {
    const broken = [...CONVERSATION, { role: 'system', text: 'x', at: AT }]
    expect(
      readAssistantDevice({
        version: ASSISTANT_DEVICE_SCHEMA_VERSION,
        apiKey: 'k',
        chats: [{ id: 'bad', messages: broken }, { messages: CONVERSATION }, { id: 'good', messages: CONVERSATION }],
        openId: 'bad',
        openedAt: AT,
      }),
    ).toEqual({ apiKey: 'k', chats: [{ id: 'good', messages: CONVERSATION }], openId: null, openedAt: null })
  })

  it('reads no more chats, nor turns in each, than are kept', () => {
    const long = Array.from({ length: MAX_ASSISTANT_MESSAGES + 4 }, (_, at) => ({ role: 'user', text: String(at), at: AT }))
    const chats = Array.from({ length: MAX_ASSISTANT_CHATS + 2 }, (_, index) => ({ id: String(index), messages: long }))
    const device = readAssistantDevice({ version: ASSISTANT_DEVICE_SCHEMA_VERSION, apiKey: 'k', chats, openId: null, openedAt: null })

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
    expect(readAssistantDevice({ ...toStoredAssistantDevice(DEVICE), version: 3 })).toEqual(DEVICE)
  })
})
