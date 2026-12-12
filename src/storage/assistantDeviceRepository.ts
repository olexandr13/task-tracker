import { NO_ASSISTANT_CHATS, type AssistantChats } from '../core'
import {
  DEFAULT_ASSISTANT_EFFORT,
  DEFAULT_ASSISTANT_MODEL,
  NO_ASSISTANT_KEYS,
  type AssistantEffort,
  type AssistantKeys,
  type AssistantModelId,
} from './assistantModels'

/**
 * What the assistant keeps on this device (STORE-69): the keys it is asked
 * with, the model and effort chosen (AI-17, AI-18), and the chats (AI-11,
 * AI-14).
 *
 * All belong to the device rather than the account. The keys are the owner's
 * own, for services outside the app, and are never synced, backed up or
 * written into the app (AI-2): each device is given them by hand. The chats
 * are kept beside it so the page opens where it was left and the past ones
 * can be read again, and cost nothing to lose.
 */
export interface AssistantDevice extends AssistantChats {
  /** Each service's API key, or null until one is given. */
  readonly keys: AssistantKeys
  /** The model questions go to (AI-17). */
  readonly model: AssistantModelId
  /** How hard a Claude model thinks (AI-18). */
  readonly effort: AssistantEffort
}

/** Nothing given, nothing asked: how every device starts. */
export const DEFAULT_ASSISTANT_DEVICE: AssistantDevice = {
  keys: NO_ASSISTANT_KEYS,
  model: DEFAULT_ASSISTANT_MODEL,
  effort: DEFAULT_ASSISTANT_EFFORT,
  ...NO_ASSISTANT_CHATS,
}

export interface AssistantDeviceRepository {
  load(): AssistantDevice
  save(device: AssistantDevice): void
  /** Calls `listener` when another window on this device saves it (STORE-61); returns how to stop. */
  subscribe(listener: () => void): () => void
}
