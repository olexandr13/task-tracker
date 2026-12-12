import type { AssistantCall, AssistantCallResult, AssistantMessage, AssistantTool } from '../core'
import type { AssistantEffort } from './assistantModels'

/** Which model to ask, and how hard it is to think (AI-17, AI-18); a service ignores what it has no use for. */
export interface AssistantChoice {
  readonly model: string
  readonly effort: AssistantEffort
}

/** An answer, and the model that gave it (AI-19), as the service names it. */
export interface AssistantAnswer {
  readonly text: string
  readonly model: string
}

/**
 * The tools the model may call while answering (AI-15), and how its calls are
 * made: `run` takes a round of calls and says what each came to, in order.
 */
export interface AssistantTools {
  readonly tools: readonly AssistantTool[]
  readonly run: (calls: readonly AssistantCall[]) => readonly AssistantCallResult[]
}

/**
 * Where the assistant's answers come from (AI-1).
 *
 * An interface for the same reason `QuoteSource` is one: every call site talks
 * to this and never to `fetch` directly, so moving to another model or another
 * service is a new file here rather than a change in the UI.
 */
export interface AssistantSource {
  /**
   * The model's next turn in `messages`, which end on the owner's question,
   * told what it is for and what it knows by `instructions` and asked with
   * `apiKey`, of the model and with the effort `choice` names. Given `tools`,
   * the model may call them as it answers, each round of calls made by
   * `tools.run` before it goes on. Rejects with an `AssistantError` saying why
   * it could not be had — calls already made stay made.
   */
  ask(
    apiKey: string,
    instructions: string,
    messages: readonly Pick<AssistantMessage, 'role' | 'text'>[],
    tools: AssistantTools | undefined,
    choice: AssistantChoice,
  ): Promise<AssistantAnswer>
}

/**
 * Why no answer came (AI-8): the key refused, the account out of credit, the
 * service too busy or out of quota, no answer in time, nothing reachable, or
 * an answer it would not or could not give.
 */
export type AssistantFailure = 'key' | 'billing' | 'busy' | 'slow' | 'offline' | 'refused' | 'other'

export class AssistantError extends Error {
  readonly failure: AssistantFailure

  constructor(failure: AssistantFailure, message: string) {
    super(message)
    this.name = 'AssistantError'
    this.failure = failure
  }
}
