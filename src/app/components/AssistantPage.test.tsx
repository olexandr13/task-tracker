// @vitest-environment jsdom
import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ComponentProps } from 'react'
import { createTask, NO_ASSISTANT_CHATS, type AssistantChat, type AssistantChats, type AssistantEdits, type AssistantMessage } from '../../core'
import { NO_ASSISTANT_KEYS } from '../../storage/assistantModels'
import { AssistantPage } from './AssistantPage'

/* The assistant's page (AI-1, AI-3, AI-6, AI-8, AI-11, AI-17, AI-18, AI-19 in wiki/assistant.md). */

afterEach(cleanup)

const NOW = new Date(2026, 10, 3, 10, 0)

/** The chats with `messages` as the one going on today. */
function going(messages: AssistantMessage[]): AssistantChats {
  return { chats: [{ id: 'open', messages }], openId: 'open', openedAt: null }
}

type PageProps = ComponentProps<typeof AssistantPage>

function renderPage({ messages, ...props }: Partial<PageProps> & { messages?: AssistantMessage[] } = {}, answered = true) {
  const onAsk = vi.fn((_question: string) => Promise.resolve(answered))
  const onNewChat = vi.fn()
  const onOpenSettings = vi.fn()
  const onOpenChat = vi.fn()
  const onRemoveChat = vi.fn()
  const onRestoreChat = vi.fn()
  const onUndoEdits = vi.fn((_chatId: string, _at: string) => true)
  const onChooseModel = vi.fn()
  const onChooseEffort = vi.fn()
  render(
    <AssistantPage
      hasKey
      model="claude-haiku-5-5"
      effort="low"
      keys={{ ...NO_ASSISTANT_KEYS, claude: 'k' }}
      onChooseModel={onChooseModel}
      onChooseEffort={onChooseEffort}
      chats={messages === undefined ? NO_ASSISTANT_CHATS : going(messages)}
      onOpenChat={onOpenChat}
      onRemoveChat={onRemoveChat}
      onRestoreChat={onRestoreChat}
      onUndoEdits={onUndoEdits}
      pending={[]}
      problem={null}
      now={NOW}
      onAsk={onAsk}
      onNewChat={onNewChat}
      onOpenSettings={onOpenSettings}
      {...props}
    />,
  )
  return {
    user: userEvent.setup(),
    onAsk,
    onNewChat,
    onOpenSettings,
    onOpenChat,
    onRemoveChat,
    onRestoreChat,
    onUndoEdits,
    onChooseModel,
    onChooseEffort,
  }
}

describe('AssistantPage', () => {
  it('sends what was typed by Enter, Shift+Enter starting a new line, and empties the box', async () => {
    const { user, onAsk } = renderPage()
    const box = screen.getByRole('textbox', { name: 'Your question' })

    await user.type(box, 'What is a good book?{Shift>}{Enter}{/Shift}Short please{Enter}')

    expect(onAsk.mock.calls).toEqual([['What is a good book?\nShort please']])
    expect(box).toHaveProperty('value', '')
  })

  it('sends by Cmd+Enter and Ctrl+Enter too', async () => {
    const { user, onAsk } = renderPage()
    const box = screen.getByRole('textbox', { name: 'Your question' })

    await user.type(box, 'First{Meta>}{Enter}{/Meta}')
    await user.type(box, 'Second{Control>}{Enter}{/Control}')

    expect(onAsk.mock.calls).toEqual([['First'], ['Second']])
    expect(box).toHaveProperty('value', '')
  })

  it('sends nothing for an empty box', async () => {
    const { user, onAsk } = renderPage()
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(onAsk).not.toHaveBeenCalled()
  })

  it('puts the question back in the box when no answer came (AI-8)', async () => {
    const { user } = renderPage({}, false)
    const box = screen.getByRole('textbox', { name: 'Your question' })

    await user.type(box, 'Plan my week{Enter}')

    expect(box).toHaveProperty('value', 'Plan my week')
  })

  it('shows the conversation, the answers with their lists and bold, and the question on its way (AI-6, AI-11)', () => {
    renderPage({
      messages: [
        { role: 'user', text: 'Tonight?', at: NOW.toISOString() },
        { role: 'model', text: '**Start small**\n- Walk\n- Read', at: NOW.toISOString() },
      ],
      pending: ['Why?', 'And then?'],
    })

    const conversation = screen.getByRole('list', { name: 'Conversation' })
    expect(conversation.textContent).toContain('You: Tonight?')
    expect(screen.getByText('Start small').tagName).toBe('STRONG')
    expect(within(conversation).getByText('Walk').tagName).toBe('LI')
    expect(conversation.textContent).toMatch(/You: Why\?.*Thinking….*You: And then\?Sends after this answer$/)
  })

  it('sends another question while an answer is on its way (AI-13)', async () => {
    const { user, onAsk } = renderPage({ messages: [{ role: 'user', text: 'Hi', at: NOW.toISOString() }], pending: ['Hi again'] })

    const box = screen.getByRole('textbox', { name: 'Your question' })
    await user.type(box, 'One more{Enter}')
    await user.type(box, 'Plan my day')
    await user.click(screen.getByRole('button', { name: 'Send' }))

    expect(onAsk.mock.calls).toEqual([['One more'], ['Plan my day']])
  })

  it('puts every question that brought nothing back into the box, in order (AI-8, AI-13)', async () => {
    const answers: ((answered: boolean) => void)[] = []
    const onAsk = vi.fn((_question: string) => new Promise<boolean>((resolve) => { answers.push(resolve) }))
    render(
      <AssistantPage
        hasKey
        model="claude-haiku-5-5"
        effort="low"
        keys={NO_ASSISTANT_KEYS}
        onChooseModel={() => {}}
        onChooseEffort={() => {}}
        chats={NO_ASSISTANT_CHATS}
        pending={[]}
        problem={null}
        now={NOW}
        onAsk={onAsk}
        onNewChat={() => {}}
        onOpenChat={() => {}}
        onRemoveChat={() => {}}
        onUndoEdits={() => true}
        onRestoreChat={() => {}}
        onOpenSettings={() => {}}
      />,
    )
    const user = userEvent.setup()
    const box = screen.getByRole('textbox', { name: 'Your question' })

    await user.type(box, 'First{Enter}Second{Enter}')
    await act(async () => {
      for (const answer of answers) answer(false)
      await Promise.resolve()
    })

    expect(box).toHaveProperty('value', 'First\n\nSecond')
  })

  it('starts a new chat, offered only once there is one', async () => {
    const empty = renderPage()
    expect(screen.queryByRole('button', { name: 'New chat' })).toBeNull()
    cleanup()

    const { user, onNewChat } = renderPage({ messages: [{ role: 'user', text: 'Hi', at: NOW.toISOString() }] })
    await user.click(screen.getByRole('button', { name: 'New chat' }))

    expect(empty.onNewChat).not.toHaveBeenCalled()
    expect(onNewChat).toHaveBeenCalledOnce()
  })

  it('lists the past chats, opens one, and deletes one with an Undo in its place (AI-14)', async () => {
    const yesterday = new Date(2026, 10, 2, 18, 0).toISOString()
    const past: AssistantChat = {
      id: 'past',
      messages: [
        { role: 'user', text: 'Plan my day\nwith care', at: yesterday },
        { role: 'model', text: 'Walk', at: yesterday },
      ],
    }
    const { user, onOpenChat, onRemoveChat, onRestoreChat } = renderPage({
      chats: { chats: [{ id: 'today', messages: [{ role: 'user', text: 'Hi', at: NOW.toISOString() }] }, past], openId: 'today', openedAt: null },
    })

    await user.click(screen.getByRole('button', { name: 'Chat history' }))
    const list = screen.getByRole('list', { name: 'Chat history' })
    expect(list.textContent).toBe('Plan my dayYesterday · 1 question')
    await user.click(within(list).getByRole('button', { name: 'Delete chat: Plan my day' }))
    expect(onRemoveChat).toHaveBeenCalledWith('past')
    expect(list.textContent).toBe('Chat deletedUndo')
    await user.click(within(list).getByRole('button', { name: 'Undo' }))
    expect(onRestoreChat).toHaveBeenCalledWith(past)
    await user.click(within(list).getByRole('button', { name: /^Plan my day/ }))

    expect(onOpenChat).toHaveBeenCalledWith('past')
    expect(screen.queryByRole('list', { name: 'Chat history' })).toBeNull()
  })

  it('offers no history while there is none', () => {
    renderPage({ messages: [{ role: 'user', text: 'Hi', at: NOW.toISOString() }] })
    expect(screen.queryByRole('button', { name: 'Chat history' })).toBeNull()
  })

  it('says where to give a key while the device has none for the model chosen, with no box (AI-3)', async () => {
    const { user, onOpenSettings } = renderPage({ hasKey: false })

    expect(screen.queryByRole('textbox')).toBeNull()
    expect(screen.getByText('Claude needs an Anthropic API key on this device.')).toBeTruthy()
    // The model can still be changed, to one with a key.
    expect(screen.getByRole('button', { name: 'Choose model: Claude Haiku 5.5 · Low effort' })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Open Settings' }))

    expect(onOpenSettings).toHaveBeenCalledOnce()
  })

  it('says why no answer came, from which service, and what it said (AI-8)', () => {
    renderPage({ problem: { failure: 'busy', detail: 'High demand.', provider: 'gemini' } })

    expect(screen.getByRole('alert').textContent).toBe(
      'Gemini is busy or your free quota is used up. Try again in a minute.High demand.',
    )
  })

  it('always shows the model above the box, and chooses another and its effort in a sheet (AI-17, AI-18)', async () => {
    const { user, onChooseModel, onChooseEffort } = renderPage()

    await user.click(screen.getByRole('button', { name: 'Choose model: Claude Haiku 5.5 · Low effort' }))
    const models = screen.getByRole('radiogroup', { name: 'Model' })
    expect(within(models).getByRole('radio', { name: /Claude Haiku 5\.5/u })).toHaveProperty('checked', true)
    // No Gemini key on this device: the chooser says so, and lets it be chosen all the same.
    expect(within(models).getByRole('radio', { name: /Gemini Flash.*Needs a key in Settings/u })).toBeTruthy()
    await user.click(within(models).getByRole('radio', { name: /Claude Sonnet 5\.5/u }))
    expect(onChooseModel).toHaveBeenCalledWith('claude-sonnet-5-5')

    const efforts = screen.getByRole('radiogroup', { name: 'Effort' })
    expect(within(efforts).getAllByRole('radio').map((radio) => radio.getAttribute('value'))).toEqual(['low', 'medium', 'high', 'xhigh', 'max'])
    expect(within(efforts).getByRole('radio', { name: 'Low' })).toHaveProperty('checked', true)
    await user.click(within(efforts).getByRole('radio', { name: 'Extra high' }))
    expect(onChooseEffort).toHaveBeenCalledWith('xhigh')
  })

  it('shows Gemini without an effort, which Gemini sets for itself (AI-18)', async () => {
    const { user } = renderPage({ model: 'gemini' })

    await user.click(screen.getByRole('button', { name: 'Choose model: Gemini Flash' }))

    expect(screen.queryByRole('radiogroup', { name: 'Effort' })).toBeNull()
    expect(screen.getByText('Gemini decides for itself how hard to think.')).toBeTruthy()
  })

  it('names the model that gave each answer beside its time (AI-19)', () => {
    renderPage({
      messages: [
        { role: 'user', text: 'Hi', at: NOW.toISOString() },
        { role: 'model', text: 'Hello', at: NOW.toISOString(), model: 'claude-haiku-5-5' },
        { role: 'user', text: 'Again', at: NOW.toISOString() },
        { role: 'model', text: 'Hi again', at: NOW.toISOString(), model: 'gemini-flash-lite-latest' },
      ],
    })

    expect(screen.getByText(/· Claude Haiku 5\.5$/u)).toBeTruthy()
    expect(screen.getByText(/· Gemini Flash-Lite$/u)).toBeTruthy()
  })

  describe('what an answer changed (AI-16)', () => {
    const bank = createTask('Call the bank', null, NOW)
    const draft = createTask('Draft the email', null, NOW)
    const EDITS: AssistantEdits = {
      edits: [
        { kind: 'day', taskId: bank.id, title: 'Call the bank', value: '2026-11-06' },
        { kind: 'priority', taskId: bank.id, title: 'Call the bank', value: 'high' },
        { kind: 'created', taskId: draft.id, title: 'Draft the email', value: null },
      ],
      before: [bank],
      after: [bank, draft],
      undoneAt: null,
    }
    const at = NOW.toISOString()
    const TURNS: AssistantMessage[] = [
      { role: 'user', text: 'Move the bank to Friday', at },
      { role: 'model', text: 'Done.', at, edits: EDITS },
    ]

    it('lists each change under the answer, counting the tasks, and undoes them all on Undo', async () => {
      const { user, onUndoEdits } = renderPage({ messages: TURNS })

      expect(screen.getByText('Changed 2 tasks')).toBeTruthy()
      expect(screen.getByText('Moved “Call the bank” to Fri, Nov 6')).toBeTruthy()
      expect(screen.getByText('Gave “Call the bank” a high priority')).toBeTruthy()
      expect(screen.getByText('Added “Draft the email”')).toBeTruthy()
      await user.click(screen.getByRole('button', { name: 'Undo' }))

      expect(onUndoEdits).toHaveBeenCalledWith('open', at)
    })

    it('says in place why it cannot undo once the tasks have changed since', async () => {
      const { user } = renderPage({ messages: TURNS, onUndoEdits: () => false })

      await user.click(screen.getByRole('button', { name: 'Undo' }))

      expect(screen.getByRole('alert').textContent).toContain('These tasks have changed since')
    })

    it('offers no Undo once undone, and says so', () => {
      renderPage({ messages: [TURNS[0] as AssistantMessage, { ...(TURNS[1] as AssistantMessage), edits: { ...EDITS, undoneAt: at } }] })

      expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull()
      expect(screen.getByText('Undone: the tasks are back as they were.')).toBeTruthy()
    })
  })
})
