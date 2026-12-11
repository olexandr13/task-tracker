import {
  MAX_ASSISTANT_CHATS,
  MAX_ASSISTANT_MESSAGES,
  newAssistantChat,
  type AssistantChat,
  type AssistantEdit,
  type AssistantEditKind,
  type AssistantEdits,
  type AssistantMessage,
  type Task,
} from '../core'
import type { AssistantDevice } from './assistantDeviceRepository'
import { isRecord } from './plainData'
import { readStoredTask, toStoredTask, type StoredTask } from './taskSchema'

/**
 * The saved shape of what the assistant keeps on this device (STORE-69). Its
 * own version, apart from everything else's. Bump this whenever the shape
 * below changes, and upgrade on reading.
 *
 * - 1: the key, and the last answer with the question it was given to.
 * - 2: the key, and the conversation (AI-11).
 * - 3: the key, the chats, which is on screen and when it was opened (AI-14).
 * - 4: an answer that changed tasks keeps what it changed (AI-15, AI-16), each
 *   task in it saved as a task is, under its own schema's version.
 */
export const ASSISTANT_DEVICE_SCHEMA_VERSION = 4

/** An answer's edits as saved: the tasks in the envelope tasks are saved in, so they upgrade as tasks do. */
interface StoredAssistantEdits {
  edits: readonly AssistantEdit[]
  before: readonly StoredTask[]
  after: readonly StoredTask[]
  undoneAt: string | null
}

interface StoredAssistantMessage {
  role: AssistantMessage['role']
  text: string
  at: string
  edits?: StoredAssistantEdits
}

interface StoredAssistantChat {
  id: string
  messages: readonly StoredAssistantMessage[]
}

export interface StoredAssistantDevice {
  version: number
  apiKey: string | null
  chats: readonly StoredAssistantChat[]
  openId: string | null
  openedAt: string | null
}

/** What to save: nothing at all for a device with no key and no chats, as it starts. */
export function toStoredAssistantDevice(device: AssistantDevice): StoredAssistantDevice | null {
  if (device.apiKey === null && device.chats.length === 0) return null
  return {
    version: ASSISTANT_DEVICE_SCHEMA_VERSION,
    apiKey: device.apiKey,
    chats: device.chats.map((chat) => ({ id: chat.id, messages: chat.messages.map(toStoredMessage) })),
    openId: device.openId,
    openedAt: device.openedAt,
  }
}

function toStoredMessage({ role, text, at, edits }: AssistantMessage): StoredAssistantMessage {
  if (edits === undefined) return { role, text, at }
  return {
    role,
    text,
    at,
    edits: { edits: edits.edits, before: edits.before.map(toStoredTask), after: edits.after.map(toStoredTask), undoneAt: edits.undoneAt },
  }
}

/**
 * What was saved, in today's shape, or null when it cannot be trusted — an
 * unknown version, or a key of the wrong shape. A chat that cannot be read is
 * let go of on its own: the key and the other chats are still good. An older
 * record's conversation becomes the one chat, on screen; a version 1 answer a
 * conversation of one question and its answer.
 */
export function readAssistantDevice(data: unknown): AssistantDevice | null {
  if (!isRecord(data) || typeof data.version !== 'number' || data.version < 1 || data.version > ASSISTANT_DEVICE_SCHEMA_VERSION) return null

  const { apiKey } = data
  if (apiKey !== null && (typeof apiKey !== 'string' || apiKey.trim() === '')) return null

  if (data.version < 3) {
    const messages = data.version === 1 ? fromAnswer(data.answer) : readMessages(data.messages)
    if (messages.length === 0) return { apiKey, chats: [], openId: null, openedAt: null }
    const chat = { ...newAssistantChat(), messages }
    return { apiKey, chats: [chat], openId: chat.id, openedAt: null }
  }

  const chats = readChats(data.chats)
  const openId = typeof data.openId === 'string' && chats.some((chat) => chat.id === data.openId) ? data.openId : null
  const openedAt = openId !== null && typeof data.openedAt === 'string' ? data.openedAt : null
  return { apiKey, chats, openId, openedAt }
}

function readChats(data: unknown): AssistantChat[] {
  if (!Array.isArray(data)) return []
  const chats: AssistantChat[] = []
  for (const item of data as unknown[]) {
    if (!isRecord(item) || typeof item.id !== 'string' || item.id === '') continue
    const messages = readMessages(item.messages)
    if (messages.length > 0) chats.push({ id: item.id, messages })
  }
  return chats.slice(0, MAX_ASSISTANT_CHATS)
}

function readMessages(data: unknown): AssistantMessage[] {
  if (!Array.isArray(data)) return []
  const messages: AssistantMessage[] = []
  for (const item of data as unknown[]) {
    if (!isRecord(item)) return []
    const { role, text, at } = item
    if ((role !== 'user' && role !== 'model') || typeof text !== 'string' || typeof at !== 'string') return []
    const edits = role === 'model' ? readEdits(item.edits) : null
    messages.push(edits === null ? { role, text, at } : { role, text, at, edits })
  }
  return messages.slice(-MAX_ASSISTANT_MESSAGES)
}

const EDIT_KINDS: readonly AssistantEditKind[] = [
  'created',
  'title',
  'description',
  'day',
  'time',
  'urgent',
  'inactive',
  'tagged',
  'untagged',
  'completed',
  'reopened',
  'deleted',
]

/**
 * An answer's edits (AI-16), or null where there are none or they cannot be
 * trusted: the answer is still kept, without its card. A task that cannot be
 * read makes the whole record untrustworthy, as Undo would put back half of it.
 */
function readEdits(data: unknown): AssistantEdits | null {
  if (!isRecord(data) || !Array.isArray(data.edits) || !Array.isArray(data.before) || !Array.isArray(data.after)) return null
  const edits: AssistantEdit[] = []
  for (const item of data.edits as unknown[]) {
    if (!isRecord(item)) return null
    const { kind, taskId, title, value } = item
    if (!EDIT_KINDS.includes(kind as AssistantEditKind) || typeof taskId !== 'string' || typeof title !== 'string') return null
    if (value !== null && typeof value !== 'string') return null
    edits.push({ kind: kind as AssistantEditKind, taskId, title, value })
  }
  const before = readTasks(data.before as unknown[])
  const after = readTasks(data.after as unknown[])
  if (edits.length === 0 || before === null || after === null) return null
  const undoneAt = typeof data.undoneAt === 'string' ? data.undoneAt : null
  return { edits, before, after, undoneAt }
}

function readTasks(data: readonly unknown[]): Task[] | null {
  const tasks: Task[] = []
  for (const item of data) {
    const task = readStoredTask(item)
    if (task === null) return null
    tasks.push(task)
  }
  return tasks
}

/** Version 1's last answer, as the turn it was: an empty question was asking what to do next. */
function fromAnswer(data: unknown): AssistantMessage[] {
  if (!isRecord(data)) return []
  const { question, text, askedAt } = data
  if (typeof question !== 'string' || typeof text !== 'string' || typeof askedAt !== 'string') return []
  return [
    { role: 'user', text: question === '' ? 'What should I do next?' : question, at: askedAt },
    { role: 'model', text, at: askedAt },
  ]
}
