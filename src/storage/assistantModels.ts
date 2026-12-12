/**
 * The models the assistant can be asked through (AI-17), and how hard a
 * Claude model thinks (AI-18). Which is chosen is kept on the device
 * (STORE-69), beside the keys.
 *
 * Each choice belongs to a service, whose key it is asked with (AI-2). Gemini
 * is one choice: which of its models answers is the app's to pick (AI-8).
 */

export type AssistantProvider = 'claude' | 'gemini'

export const ASSISTANT_PROVIDERS: readonly AssistantProvider[] = ['claude', 'gemini']

export type AssistantModelId = 'claude-haiku-5-5' | 'claude-sonnet-5-5' | 'claude-opus-5-5' | 'gemini'

export interface AssistantModel {
  readonly id: AssistantModelId
  readonly provider: AssistantProvider
}

/** In the order they are offered: Claude's from the quickest to the most capable, then Gemini. */
export const ASSISTANT_MODELS: readonly AssistantModel[] = [
  { id: 'claude-haiku-5-5', provider: 'claude' },
  { id: 'claude-sonnet-5-5', provider: 'claude' },
  { id: 'claude-opus-5-5', provider: 'claude' },
  { id: 'gemini', provider: 'gemini' },
]

export const DEFAULT_ASSISTANT_MODEL: AssistantModelId = 'claude-haiku-5-5'

/** How hard a Claude model thinks before it answers (AI-18), from the least to the most. */
export type AssistantEffort = 'low' | 'medium' | 'high' | 'xhigh' | 'max'

export const ASSISTANT_EFFORTS: readonly AssistantEffort[] = ['low', 'medium', 'high', 'xhigh', 'max']

/** The least: the quickest and cheapest answer. */
export const DEFAULT_ASSISTANT_EFFORT: AssistantEffort = 'low'

export function isAssistantModelId(value: unknown): value is AssistantModelId {
  return ASSISTANT_MODELS.some((model) => model.id === value)
}

export function isAssistantEffort(value: unknown): value is AssistantEffort {
  return ASSISTANT_EFFORTS.includes(value as AssistantEffort)
}

export function assistantProviderOf(id: AssistantModelId): AssistantProvider {
  return id === 'gemini' ? 'gemini' : 'claude'
}

/** A key for each service, or null for one not given on this device (AI-2). */
export type AssistantKeys = Readonly<Record<AssistantProvider, string | null>>

export const NO_ASSISTANT_KEYS: AssistantKeys = { claude: null, gemini: null }
