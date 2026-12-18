import { afterEach, describe, expect, it, vi } from 'vitest'
import { AssistantError } from './assistantSource'
import { claudeAssistantSource } from './claudeAssistantSource'

/* Asking Claude (AI-2, AI-8, AI-15, AI-18, AI-19, AI-20 in wiki/assistant.md). */

afterEach(() => {
  vi.unstubAllGlobals()
})

function reply(status: number, body: unknown): Response {
  // No wait before the SDK's one retry of a busy answer.
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'retry-after-ms': '0' } })
}

function message(content: unknown[], stopReason = 'end_turn', model = 'claude-haiku-5-5') {
  return {
    id: 'msg_1',
    type: 'message',
    role: 'assistant',
    model,
    content,
    stop_reason: stopReason,
    stop_details: null,
    usage: { input_tokens: 10, output_tokens: 5 },
  }
}

const ANSWER = message([
  { type: 'thinking', thinking: '', signature: 'sig' },
  { type: 'text', text: '- Walk\n' },
  { type: 'text', text: '- Read' },
])
const HI = [{ role: 'user', text: 'hi' }] as const
const HAIKU = { model: 'claude-haiku-5-5', effort: 'low' } as const
const TOOLS = [{ name: 'update_task', description: 'Changes a task.', parameters: { type: 'object', properties: {} } }]

/** The JSON body and headers of each request the SDK made. */
function sent(fetch: ReturnType<typeof vi.fn>) {
  return fetch.mock.calls.map((call: unknown[]) => {
    const init = call[1] as RequestInit
    return { body: JSON.parse(String(init.body)) as Record<string, unknown>, headers: new Headers(init.headers) }
  })
}

async function failure(promise: Promise<unknown>): Promise<AssistantError> {
  try {
    await promise
  } catch (error) {
    if (error instanceof AssistantError) return error
    throw error
  }
  throw new Error('It answered.')
}

describe('claudeAssistantSource', () => {
  it('sends the key, the model and effort chosen, the instructions apart and the conversation; answers with the text and the model', async () => {
    const fetch = vi.fn().mockResolvedValue(reply(200, ANSWER))
    vi.stubGlobal('fetch', fetch)
    const conversation = [
      { role: 'user', text: 'What next?' },
      { role: 'model', text: '- Walk' },
      { role: 'user', text: 'Why?' },
    ] as const

    expect(await claudeAssistantSource.ask('key-1', 'Be brief.', conversation, undefined, HAIKU)).toEqual({
      text: '- Walk\n- Read',
      model: 'claude-haiku-5-5',
    })

    const [request] = sent(fetch)
    expect(request?.headers.get('authorization')).toBe('Bearer key-1')
    expect(request?.headers.get('anthropic-dangerous-direct-browser-access')).toBe('true')
    expect(request?.body).toMatchObject({
      model: 'claude-haiku-5-5',
      system: 'Be brief.',
      output_config: { effort: 'low' },
      messages: [
        { role: 'user', content: 'What next?' },
        { role: 'assistant', content: '- Walk' },
        { role: 'user', content: 'Why?' },
      ],
    })
    // Haiku has no model to fall back on, and with no tools none are offered.
    expect(request?.body).not.toHaveProperty('fallbacks')
    expect(request?.body).not.toHaveProperty('tools')
  })

  it('lets Sonnet and Opus hand a declined request to another model (AI-20)', async () => {
    const fetch = vi.fn().mockResolvedValue(reply(200, message([{ type: 'text', text: 'Hi' }], 'end_turn', 'claude-opus-4-8')))
    vi.stubGlobal('fetch', fetch)

    expect(await claudeAssistantSource.ask('k', '', HI, undefined, { model: 'claude-opus-5-5', effort: 'max' })).toEqual({
      text: 'Hi',
      model: 'claude-opus-4-8',
    })

    const [request] = sent(fetch)
    expect(request?.body).toMatchObject({ fallbacks: 'default', output_config: { effort: 'max' } })
    expect(request?.headers.get('anthropic-beta')).toContain('server-side-fallback-2026-07-01')
  })

  it('makes the calls the model asks for and tells it what they came to, until it answers (AI-15)', async () => {
    const calling = message(
      [
        { type: 'thinking', thinking: '', signature: 'sig' },
        { type: 'tool_use', id: 'toolu_1', name: 'update_task', input: { task_id: 'aaaaaaaa', priority: 'high' } },
      ],
      'tool_use',
    )
    const fetch = vi.fn().mockResolvedValueOnce(reply(200, calling)).mockResolvedValueOnce(reply(200, ANSWER))
    vi.stubGlobal('fetch', fetch)
    const run = vi.fn(() => [{ changed: ['priority'] }])

    expect((await claudeAssistantSource.ask('k', '', HI, { tools: TOOLS, run }, HAIKU)).text).toBe('- Walk\n- Read')

    expect(run).toHaveBeenCalledWith([{ name: 'update_task', args: { task_id: 'aaaaaaaa', priority: 'high' } }])
    const [first, second] = sent(fetch)
    expect(first?.body).toMatchObject({
      tools: [{ name: 'update_task', description: 'Changes a task.', input_schema: { type: 'object', properties: {} } }],
      tool_choice: { type: 'auto' },
    })
    // The model's turn goes back as it came, thinking and all, and the results in one turn after it.
    expect(second?.body.messages).toEqual([
      { role: 'user', content: 'hi' },
      { role: 'assistant', content: calling.content },
      { role: 'user', content: [{ type: 'tool_result', tool_use_id: 'toolu_1', content: '{"changed":["priority"]}' }] },
    ])
  })

  it('tells the model to answer in words after five rounds of calls', async () => {
    const calling = message([{ type: 'tool_use', id: 'toolu_1', name: 'update_task', input: {} }], 'tool_use')
    const fetch = vi.fn()
    for (let round = 0; round < 5; round += 1) fetch.mockResolvedValueOnce(reply(200, calling))
    fetch.mockResolvedValueOnce(reply(200, ANSWER))
    vi.stubGlobal('fetch', fetch)

    await claudeAssistantSource.ask('k', '', HI, { tools: TOOLS, run: () => [{}] }, HAIKU)

    expect(sent(fetch).map(({ body }) => (body.tool_choice as { type: string }).type)).toEqual(['auto', 'auto', 'auto', 'auto', 'auto', 'none'])
  })

  it('says why no answer came (AI-8)', async () => {
    const cases: [Response | Error, string][] = [
      [reply(401, { type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } }), 'key'],
      [
        reply(400, { type: 'error', error: { type: 'invalid_request_error', message: 'Your credit balance is too low to access the Anthropic API.' } }),
        'billing',
      ],
      [reply(400, { type: 'error', error: { type: 'invalid_request_error', message: 'Bad.' } }), 'other'],
      [reply(200, message([], 'refusal')), 'refused'],
      [reply(200, message([])), 'refused'],
    ]
    for (const [response, expected] of cases) {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response))
      expect((await failure(claudeAssistantSource.ask('k', '', HI, undefined, HAIKU))).failure).toBe(expected)
    }
  })

  it('says Claude is busy when it is overloaded, after one more try', async () => {
    const overloaded = () => reply(529, { type: 'error', error: { type: 'overloaded_error', message: 'Overloaded' } })
    const fetch = vi.fn().mockResolvedValueOnce(overloaded()).mockResolvedValueOnce(overloaded())
    vi.stubGlobal('fetch', fetch)

    expect((await failure(claudeAssistantSource.ask('k', '', HI, undefined, HAIKU))).failure).toBe('busy')
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('says Claude could not be reached when the request does not get through', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    expect((await failure(claudeAssistantSource.ask('k', '', HI, undefined, HAIKU))).failure).toBe('offline')
  })
})
