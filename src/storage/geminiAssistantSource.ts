import { isRecord } from './plainData'
import type { AssistantCall } from '../core'
import { AssistantError, type AssistantFailure, type AssistantSource, type AssistantTools } from './assistantSource'

/**
 * Answers from Google's Gemini, asked straight from the browser on the
 * owner's own key (AI-2): the service answers with CORS headers for any
 * origin, so a static app with no server of its own can call it.
 *
 * The models are asked in turn (AI-8): Flash first, the better adviser, then
 * Flash-Lite when Flash is too busy or too slow — on the free tier Flash is
 * often turned away with a 503 for minutes at a time, or kept waiting, while
 * Flash-Lite answers in a second or two. Each follows the newest of its line
 * (`-latest`), so a model Google retires is not one the app is left asking.
 */
const MODELS = [
  { name: 'gemini-flash-latest', timeoutMs: 30_000 },
  { name: 'gemini-flash-lite-latest', timeoutMs: 60_000 },
] as const

/** Turned away for these, the next model is asked; a refused key would be refused by every one. */
const TRY_NEXT: readonly AssistantFailure[] = ['busy', 'slow']

function endpoint(model: string): string {
  return `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
}

interface GeminiFailure {
  readonly status: number
  readonly message: string
}

/** At most this many rounds of tool calls (AI-15) before the model is told to answer in words. */
const MAX_TOOL_ROUNDS = 5

/** One turn as Gemini reads it: who said it, and its parts as they were sent or came back. */
interface Content {
  readonly role: 'user' | 'model'
  readonly parts: readonly unknown[]
}

/** What one request came back with: its parts as they are, the answer's text, and the calls asked for. */
interface Reply {
  readonly parts: readonly unknown[]
  readonly text: string | null
  readonly calls: readonly (AssistantCall & { readonly id?: string })[]
}

export const geminiAssistantSource: AssistantSource = {
  // Which Gemini model answers is the app's to choose (AI-8), and Gemini has no effort to set.
  async ask(apiKey, instructions, messages, tools) {
    // Gemini's own names for the two sides, which are the ones kept.
    const contents: Content[] = messages.map(({ role, text }) => ({ role, parts: [{ text }] }))

    let last: AssistantError | null = null
    // Once a call has been made, the model that made it finishes the answer:
    // another would be asked over tasks already changed, as if they were not.
    let acted = false
    for (const model of MODELS) {
      try {
        const text = await converse(model, apiKey, instructions, contents, tools, () => {
          acted = true
        })
        return { text, model: model.name }
      } catch (error) {
        if (!(error instanceof AssistantError)) throw error
        last = error
      }
      if (acted || !TRY_NEXT.includes(last.failure)) throw last
    }
    throw last ?? new AssistantError('other', 'Gemini gave no answer.')
  },
}

/**
 * One model's answer: asked, its calls made and told back, round after round,
 * until it answers in words. Its parts go back as they came — a thinking
 * model's signatures with them, which it needs to carry on.
 */
async function converse(
  model: (typeof MODELS)[number],
  apiKey: string,
  instructions: string,
  contents: readonly Content[],
  tools: AssistantTools | undefined,
  onAct: () => void,
): Promise<string> {
  const turns = [...contents]
  for (let round = 0; ; round += 1) {
    const body = JSON.stringify({
      systemInstruction: { parts: [{ text: instructions }] },
      contents: turns,
      ...(tools === undefined
        ? {}
        : {
            tools: [{ functionDeclarations: tools.tools }],
            toolConfig: { functionCallingConfig: { mode: round >= MAX_TOOL_ROUNDS ? 'NONE' : 'AUTO' } },
          }),
    })
    const reply = await request(model.name, model.timeoutMs, apiKey, body)
    if (!isReply(reply)) throw new AssistantError(failureOf(reply), reply.message)

    if (reply.calls.length === 0 || tools === undefined) {
      if (reply.text === null) throw new AssistantError('refused', 'Gemini gave no answer.')
      return reply.text
    }

    onAct()
    const results = tools.run(reply.calls)
    turns.push(
      { role: 'model', parts: reply.parts },
      {
        role: 'user',
        parts: reply.calls.map((call, index) => ({
          functionResponse: { ...(call.id === undefined ? {} : { id: call.id }), name: call.name, response: results[index] ?? {} },
        })),
      },
    )
  }
}

function isReply(reply: Reply | GeminiFailure): reply is Reply {
  return 'parts' in reply
}

/** One request: what came back, or how the service turned it down. */
async function request(model: string, timeoutMs: number, apiKey: string, body: string): Promise<Reply | GeminiFailure> {
  let response: Response
  try {
    response = await fetch(endpoint(model), {
      method: 'POST',
      // In a header rather than the address, so it is not written into logs along the way.
      headers: { 'Content-Type': 'application/json', 'X-goog-api-key': apiKey },
      body,
      signal: AbortSignal.timeout(timeoutMs),
    })
  } catch (error) {
    // Waiting past the timeout is the service being slow, not the connection being down.
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new AssistantError('slow', `${model} gave no answer in ${String(timeoutMs / 1000)} seconds.`)
    }
    throw new AssistantError('offline', error instanceof Error ? error.message : 'Gemini could not be reached.')
  }

  const data: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    return { status: response.status, message: `${model}: ${errorMessage(data) ?? `answered ${String(response.status)}.`}` }
  }

  const parts = answerParts(data)
  if (parts === null) {
    throw new AssistantError('refused', blockReason(data) ?? 'Gemini gave no answer.')
  }
  const reply = { parts, text: answerText(parts), calls: answerCalls(parts) }
  if (reply.text === null && reply.calls.length === 0) {
    throw new AssistantError('refused', blockReason(data) ?? 'Gemini gave no answer.')
  }
  return reply
}

function failureOf({ status, message }: GeminiFailure): AssistantFailure {
  // A key that is wrong comes back as a 400 that says so; one without access, 403.
  if (status === 401 || status === 403 || (status === 400 && /api key/iu.test(message))) return 'key'
  if (status === 429 || status === 503) return 'busy'
  return 'other'
}

/** `{ error: { message } }`, as every refusal is worded. */
function errorMessage(data: unknown): string | null {
  if (!isRecord(data) || !isRecord(data.error)) return null
  return typeof data.error.message === 'string' ? data.error.message : null
}

/** The first candidate's parts, as they came — or null when there are none. */
function answerParts(data: unknown): readonly unknown[] | null {
  if (!isRecord(data) || !Array.isArray(data.candidates)) return null
  const [first] = data.candidates as unknown[]
  if (!isRecord(first) || !isRecord(first.content) || !Array.isArray(first.content.parts)) return null
  return first.content.parts as unknown[]
}

/** The answer's text, its parts joined — or null when there is none. */
function answerText(parts: readonly unknown[]): string | null {
  const text = parts
    // A thinking model may send its thoughts as parts of their own; only the answer is shown.
    .filter((part): part is { text: string } => isRecord(part) && typeof part.text === 'string' && part.thought !== true)
    .map((part) => part.text)
    .join('')
    .trim()
  return text === '' ? null : text
}

/** The tools the model asked to call (AI-15), in the order asked. */
function answerCalls(parts: readonly unknown[]): Reply['calls'] {
  return parts.flatMap((part) => {
    if (!isRecord(part) || !isRecord(part.functionCall)) return []
    const { name, args, id } = part.functionCall
    if (typeof name !== 'string') return []
    return [{ name, args: isRecord(args) ? args : {}, ...(typeof id === 'string' ? { id } : {}) }]
  })
}

/** Why a prompt was blocked, when it was. */
function blockReason(data: unknown): string | null {
  if (!isRecord(data) || !isRecord(data.promptFeedback)) return null
  const reason = data.promptFeedback.blockReason
  return typeof reason === 'string' ? `Gemini would not answer (${reason}).` : null
}
