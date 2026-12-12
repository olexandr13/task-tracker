import type Anthropic from '@anthropic-ai/sdk'
import type { AssistantCall, AssistantTool } from '../core'
import type { AssistantEffort } from './assistantModels'
import { AssistantError, type AssistantFailure, type AssistantSource } from './assistantSource'
import { isRecord } from './plainData'

type Sdk = typeof Anthropic

/**
 * Answers from Anthropic's Claude, asked straight from the browser on the
 * owner's own key (AI-2, AI-20): the service allows it once the request says
 * it means to, and a static app has no server of its own to hide a key in.
 * The key is the owner's, typed on their own device, so it is theirs to expose.
 *
 * The SDK is loaded the first time a question goes to Claude, so a device
 * asking Gemini, or nothing, never downloads it.
 */
export const claudeAssistantSource: AssistantSource = {
  async ask(apiKey, instructions, messages, tools, { model, effort }) {
    const { default: Client } = await import('@anthropic-ai/sdk')
    const client = new Client({
      apiKey,
      // Named, so nothing in the environment can send the key anywhere else.
      baseURL: 'https://api.anthropic.com',
      authToken: null,
      dangerouslyAllowBrowser: true,
      maxRetries: 1,
      timeout: TIMEOUT_MS[effort],
    })
    const turns: Anthropic.Beta.BetaMessageParam[] = messages.map(({ role, text }) => ({
      role: role === 'model' ? 'assistant' : 'user',
      content: text,
    }))

    for (let round = 0; ; round += 1) {
      let response: Anthropic.Beta.BetaMessage
      try {
        response = await client.beta.messages.create({
          model,
          max_tokens: MAX_TOKENS,
          system: instructions,
          messages: turns,
          output_config: { effort },
          ...(tools === undefined
            ? {}
            : {
                tools: tools.tools.map(toClaudeTool),
                tool_choice: { type: round >= MAX_TOOL_ROUNDS ? 'none' : 'auto' },
              }),
          // On a model that can decline a request, another answers instead (AI-20).
          ...(FALLBACK_MODELS.has(model) ? { betas: [FALLBACK_BETA], fallbacks: 'default' as const } : {}),
        })
      } catch (error) {
        throw toAssistantError(Client, error)
      }

      if (response.stop_reason === 'refusal') {
        throw new AssistantError('refused', response.stop_details?.explanation ?? `${response.model} would not answer that.`)
      }
      const text = answerText(response.content)
      // A call cut short by the length limit may have lost its arguments: it is not made.
      const calls = response.stop_reason === 'tool_use' && tools !== undefined ? toolCalls(response.content) : []
      if (calls.length === 0) {
        if (text === null) throw new AssistantError('refused', `${response.model} gave no answer.`)
        return { text, model: response.model }
      }

      const results = tools?.run(calls.map(({ name, args }) => ({ name, args }))) ?? []
      turns.push(
        // As it came, thinking included, which the model needs to carry on.
        { role: 'assistant', content: response.content },
        {
          role: 'user',
          content: calls.map((call, index) => ({
            type: 'tool_result' as const,
            tool_use_id: call.id,
            content: JSON.stringify(results[index] ?? {}),
          })),
        },
      )
    }
  },
}

/** Room for a long answer, and the thinking before it. */
const MAX_TOKENS = 16_000

/** At most this many rounds of tool calls (AI-15) before the model is told to answer in words. */
const MAX_TOOL_ROUNDS = 5

/** How long an answer may take: the more effort, the longer it thinks (AI-18). */
const TIMEOUT_MS: Readonly<Record<AssistantEffort, number>> = {
  low: 60_000,
  medium: 90_000,
  high: 120_000,
  xhigh: 240_000,
  max: 300_000,
}

/** The models whose declined requests are answered by another, chosen by the service. */
const FALLBACK_MODELS: ReadonlySet<string> = new Set(['claude-sonnet-5-5', 'claude-opus-5-5'])
const FALLBACK_BETA = 'server-side-fallback-2026-07-01'

/** The app's tool, as Claude is given one: its arguments are already a JSON Schema object. */
function toClaudeTool(tool: AssistantTool): Anthropic.Beta.BetaTool {
  return {
    name: tool.name,
    description: tool.description,
    input_schema: tool.parameters as Anthropic.Beta.BetaTool.InputSchema,
  }
}

/** The answer's text, its parts joined — or null when there is none. */
function answerText(content: readonly Anthropic.Beta.BetaContentBlock[]): string | null {
  const text = content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('')
    .trim()
  return text === '' ? null : text
}

/** The tools the model asked to call (AI-15), in the order asked. */
function toolCalls(content: readonly Anthropic.Beta.BetaContentBlock[]): (AssistantCall & { readonly id: string })[] {
  return content.flatMap((block) =>
    block.type === 'tool_use' ? [{ id: block.id, name: block.name, args: isRecord(block.input) ? block.input : {} }] : [],
  )
}

/** Why the request failed (AI-8), from the SDK's own kinds of error. */
function toAssistantError(sdk: Sdk, error: unknown): AssistantError {
  if (error instanceof AssistantError) return error
  const message = error instanceof Error ? error.message : String(error)
  return new AssistantError(failureOf(sdk, error), message)
}

function failureOf(sdk: Sdk, error: unknown): AssistantFailure {
  // A timeout is a kind of connection error: it is told apart first.
  if (error instanceof sdk.APIConnectionTimeoutError) return 'slow'
  if (error instanceof sdk.APIConnectionError) return 'offline'
  if (error instanceof sdk.AuthenticationError || error instanceof sdk.PermissionDeniedError) return 'key'
  if (error instanceof sdk.RateLimitError) return 'busy'
  if (error instanceof sdk.APIError) {
    // An account with no credit left is refused with a 400 that says so; a busy service with a 529.
    if (error.status === 402 || (error.status === 400 && /credit balance/iu.test(error.message))) return 'billing'
    if (error.status === 529 || error.status === 503 || error.status === 500) return 'busy'
  }
  return 'other'
}
