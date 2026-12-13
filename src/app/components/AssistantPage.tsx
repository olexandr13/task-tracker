import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import {
  assistantChatHistory,
  MAX_ASSISTANT_QUESTION_LENGTH,
  openAssistantChat,
  type AssistantChat,
  type AssistantChats,
  type AssistantEdits,
  type AssistantMessage,
} from '../../core'
import {
  ASSISTANT_EFFORTS,
  ASSISTANT_MODELS,
  assistantProviderOf,
  type AssistantEffort,
  type AssistantKeys,
  type AssistantModelId,
} from '../../storage/assistantModels'
import {
  ASKING,
  ASSISTANT_EMPTY,
  ASSISTANT_HEADING,
  CHOOSE_MODEL,
  describeAnsweredBy,
  describeAssistantFailure,
  describeModelChoice,
  describeNoKey,
  EFFORT_DESCRIPTION,
  EFFORT_HEADING,
  EFFORT_LABELS,
  GEMINI_EFFORT,
  MODEL_DESCRIPTIONS,
  MODEL_HEADING,
  MODEL_NAMES,
  NEEDS_KEY,
  ASSISTANT_INTRO,
  CHAT_DELETED,
  CHAT_HISTORY,
  DELETE_CHAT,
  describeChatDetails,
  describeChatTitle,
  describeEdit,
  describeEditsHeading,
  describeMessageTime,
  EDITS_CANNOT_UNDO,
  EDITS_UNDONE,
  MESSAGE_LABELS,
  NEW_CHAT,
  OPEN_SETTINGS,
  QUESTION_LABEL,
  QUESTION_PLACEHOLDER,
  SEND,
  UNDO_DELETE,
  UNDO_EDITS,
  WAITING,
} from '../assistantLabels'
import type { AssistantProblem } from '../useAssistant'
import { AssistantIcon } from './AssistantIcon'
import { BottomSheet } from './BottomSheet'
import { FormattedText, formattedLists } from './FormattedText'
import { HistoryIcon } from './HistoryIcon'
import { InfoButton } from './InfoButton'
import { TrashIcon } from './TrashIcon'
import { t } from '../language'

const card = 'rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900'
const primary =
  'inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700 active:bg-blue-700 md:min-h-9 dark:bg-blue-500 dark:hover:bg-blue-400'
const newChat =
  'inline-flex min-h-9 items-center gap-1.5 rounded-full border border-neutral-200 bg-white py-1 pr-3.5 pl-3 text-sm font-medium text-neutral-700 shadow-xs transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 active:bg-blue-50 md:min-h-8 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-blue-800 dark:hover:bg-blue-950/40 dark:hover:text-blue-300'
const roundButton =
  'grid size-9 shrink-0 place-items-center rounded-full border border-neutral-200 bg-white text-neutral-600 shadow-xs transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 active:bg-blue-50 md:size-8 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-blue-800 dark:hover:bg-blue-950/40 dark:hover:text-blue-300'
const time = 'px-1 text-xs text-neutral-500 dark:text-neutral-400'
/** The box grows with what is typed up to this many pixels, then scrolls. */
const MAX_BOX_HEIGHT = 160

interface AssistantPageProps {
  /** Whether this device has a key for the model chosen (AI-3). */
  hasKey: boolean
  /** The model questions go to (AI-17), and how hard it thinks (AI-18). */
  model: AssistantModelId
  effort: AssistantEffort
  /** The keys this device holds, to say in the chooser which models need one. */
  keys: AssistantKeys
  onChooseModel: (model: AssistantModelId) => void
  onChooseEffort: (effort: AssistantEffort) => void
  /** Every chat kept (AI-14); the one going on and the history are read from them with `now`. */
  chats: AssistantChats
  /** The questions asked and not yet answered, the one on its way first (AI-13). */
  pending: readonly string[]
  problem: AssistantProblem | null
  now: Date
  /** Asks a question; resolves to whether an answer came. */
  onAsk: (question: string) => Promise<boolean>
  onNewChat: () => void
  /** Opens a past chat to go on with (AI-14). */
  onOpenChat: (id: string) => void
  onRemoveChat: (id: string) => void
  onRestoreChat: (chat: AssistantChat) => void
  /** Takes back what an answer changed (AI-16); says whether it could. */
  onUndoEdits: (chatId: string, at: string) => boolean
  onOpenSettings: () => void
}

/**
 * The assistant (AI-1): the conversation, and under it the box to ask in,
 * held at the foot of the screen so a question can be asked wherever the
 * conversation is scrolled to. Without a key it says where to give one (AI-3).
 *
 * The box grows with what is typed, empties as a question is sent, and gets it
 * back if no answer came, so it can be sent again as it was. It can be sent
 * from while an answer is on its way: the question waits its turn (AI-13).
 * Enter sends and Shift+Enter starts a new line; on a touch screen, with no
 * Shift, Enter starts a new line and the arrow sends. Cmd+Enter (Ctrl+Enter)
 * sends on both. The page opens on the latest turn, and each
 * answer is brought into view as it arrives, its first line at the top, so a
 * long one is read from its start (AI-7). Past chats are listed in a sheet
 * opened beside the heading, to open again or delete (AI-14). Above the box,
 * with or without a key, is the model questions go to, pressed to choose
 * another and its effort (AI-17, AI-18).
 */
export function AssistantPage({
  hasKey,
  model,
  effort,
  keys,
  onChooseModel,
  onChooseEffort,
  chats,
  pending,
  problem,
  now,
  onAsk,
  onNewChat,
  onOpenChat,
  onRemoveChat,
  onRestoreChat,
  onUndoEdits,
  onOpenSettings,
}: AssistantPageProps) {
  const open = openAssistantChat(chats, now)
  const messages = open?.messages ?? []
  const history = assistantChatHistory(chats, now)
  const [showHistory, setShowHistory] = useState(false)
  const [showModels, setShowModels] = useState(false)
  const [draft, setDraft] = useState('')
  const questionId = useId()
  const box = useRef<HTMLTextAreaElement>(null)
  const latest = useRef<HTMLDivElement>(null)
  // The chat and how many of its turns were last on screen, to bring the latest into view.
  const shown = useRef<{ id: string | null; length: number } | null>(null)
  const talking = messages.length > 0 || pending.length > 0
  // A touch screen's keyboard has no Shift to hold for a new line, so Enter gives one there.
  const [touch] = useState(() => typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches)
  // What came back to the box from the questions that brought nothing back, in order.
  const returned = useRef<string[]>([])

  const openId = open?.id ?? null
  useEffect(() => {
    const before = shown.current
    // Opening the page, or another chat on it: straight to its latest turn.
    const opening = before === null || (before.id !== openId && before.id !== null)
    if (opening ? messages.length > 0 : messages.length > (before?.length ?? 0)) {
      latest.current?.scrollIntoView?.({ block: 'start', behavior: opening ? 'instant' : 'smooth' })
    }
    shown.current = { id: openId, length: messages.length }
  }, [openId, messages.length])

  useLayoutEffect(() => {
    const element = box.current
    if (element === null) return
    element.style.height = 'auto'
    if (element.scrollHeight > 0) element.style.height = `${String(Math.min(element.scrollHeight, MAX_BOX_HEIGHT))}px`
  }, [draft])

  function send(question: string) {
    if (question.trim() === '') return
    setDraft('')
    returned.current = []
    void onAsk(question).then((answered) => {
      if (answered) return
      // Put back what was asked, after any put back before it, unless something new was typed meanwhile.
      const before = returned.current.join('\n\n')
      returned.current = [...returned.current, question]
      const back = returned.current.join('\n\n')
      setDraft((typed) => (typed === before ? back : typed))
    })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
    // Cmd+Enter (Ctrl+Enter off a Mac) sends everywhere, a keyboard on a tablet included.
    const sends = event.metaKey || event.ctrlKey || (!touch && !event.shiftKey)
    if (!sends) return
    event.preventDefault()
    send(draft)
  }

  const empty = draft.trim() === ''

  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <div className="flex items-center gap-1.5">
        <h2 className="text-lg leading-6 text-neutral-900 dark:text-neutral-100">{ASSISTANT_HEADING}</h2>
        <InfoButton label={ASSISTANT_HEADING}>
          {ASSISTANT_INTRO.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </InfoButton>
        {history.length > 0 && (
          <button
            type="button"
            aria-label={CHAT_HISTORY}
            title={CHAT_HISTORY}
            onClick={() => { setShowHistory(true) }}
            className={`${roundButton} ml-auto`}
          >
            <HistoryIcon />
          </button>
        )}
        {talking && (
          <button type="button" onClick={onNewChat} className={`${newChat} ${history.length > 0 ? '' : 'ml-auto'}`}>
            <NewChatIcon />
            {NEW_CHAT}
          </button>
        )}
      </div>

      {!talking && hasKey && (
        <div className="flex flex-col items-center gap-4 px-2 py-10 text-center md:py-16">
          <span className="grid size-12 place-items-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
            <AssistantIcon className="size-6" />
          </span>
          <p className="max-w-xs text-sm text-neutral-600 dark:text-neutral-400">{ASSISTANT_EMPTY}</p>
        </div>
      )}

      {talking && (
        <ol aria-label={t({ en: 'Conversation', uk: 'Розмова' })} className="flex flex-col gap-4">
          {messages.map((message, index) => (
            <li key={`${message.at}-${String(index)}`}>
              <div ref={index === messages.length - 1 ? latest : undefined} className="scroll-mt-4">
                <Message message={message} now={now} />
                {message.edits !== undefined && openId !== null && (
                  <EditsCard
                    edits={message.edits}
                    onUndo={() => onUndoEdits(openId, message.at)}
                  />
                )}
              </div>
            </li>
          ))}
          {pending.map((question, index) => (
            <Fragment key={`${String(index)}-${question}`}>
              <li>
                <Message message={{ role: 'user', text: question, at: now.toISOString() }} now={now} waiting={index > 0} />
              </li>
              {index === 0 && (
                <li
                  aria-live="polite"
                  className="flex items-center gap-2 self-start rounded-2xl rounded-bl-md border border-neutral-200 bg-white px-4 py-3 text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
                >
                  <span aria-hidden="true" className="flex gap-1">
                    <span className="size-1.5 animate-pulse rounded-full bg-current" />
                    <span className="size-1.5 animate-pulse rounded-full bg-current [animation-delay:200ms]" />
                    <span className="size-1.5 animate-pulse rounded-full bg-current [animation-delay:400ms]" />
                  </span>
                  {ASKING}
                </li>
              )}
            </Fragment>
          ))}
        </ol>
      )}

      {problem !== null && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
          <p>{describeAssistantFailure(problem.failure, problem.provider)}</p>
          <p className="mt-1 text-xs text-red-700/80 dark:text-red-300/70">{problem.detail}</p>
        </div>
      )}

      {hasKey ? (
        // Held at the foot of the screen, over the conversation as it scrolls, clear of a phone's
        // bar. Its negative margin takes back the page's own bottom space, so it rests where it is
        // held and does not ride up at the end of the scroll.
        <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 -mx-4 -mb-8 flex flex-col gap-2 bg-linear-to-t from-neutral-50 from-75% to-transparent px-4 pt-6 pb-3 md:bottom-0 md:mx-0 md:px-0 md:pb-5 dark:from-neutral-950">
          <ModelButton model={model} effort={effort} onPress={() => { setShowModels(true) }} />
          <form
            className="flex items-end gap-2 rounded-2xl border border-neutral-300 bg-white py-1.5 pr-1.5 pl-3.5 shadow-sm transition-colors focus-within:border-blue-500 dark:border-neutral-700 dark:bg-neutral-900 dark:focus-within:border-blue-400"
            onSubmit={(event) => {
              event.preventDefault()
              send(draft)
            }}
          >
            <label htmlFor={questionId} className="sr-only">
              {QUESTION_LABEL}
            </label>
            <textarea
              ref={box}
              id={questionId}
              name="assistant-question"
              rows={1}
              enterKeyHint={touch ? 'enter' : 'send'}
              maxLength={MAX_ASSISTANT_QUESTION_LENGTH}
              value={draft}
              placeholder={QUESTION_PLACEHOLDER}
              onChange={(event) => { setDraft(event.target.value) }}
              onKeyDown={handleKeyDown}
              className="max-h-40 min-w-0 flex-1 resize-none self-center bg-transparent py-1.5 text-base text-neutral-900 placeholder:text-neutral-400 focus:outline-none md:text-sm dark:text-neutral-100 dark:placeholder:text-neutral-500"
            />
            <button
              type="submit"
              aria-label={SEND}
              className={`grid size-9 shrink-0 place-items-center rounded-xl transition-colors ${
                empty
                  ? 'bg-neutral-100 text-neutral-400 dark:bg-neutral-800 dark:text-neutral-500'
                  : 'bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400'
              }`}
            >
              <SendIcon />
            </button>
          </form>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <ModelButton model={model} effort={effort} onPress={() => { setShowModels(true) }} />
          <div className={`${card} flex flex-col gap-3 text-sm text-neutral-700 dark:text-neutral-300`}>
            {describeNoKey(assistantProviderOf(model)).map((line) => (
              <p key={line}>{line}</p>
            ))}
            <button type="button" onClick={onOpenSettings} className={`${primary} self-start`}>
              {OPEN_SETTINGS}
            </button>
          </div>
        </div>
      )}

      {showModels && (
        <ModelSheet
          model={model}
          effort={effort}
          keys={keys}
          onChooseModel={onChooseModel}
          onChooseEffort={onChooseEffort}
          onClose={() => { setShowModels(false) }}
        />
      )}

      {showHistory && (
        <ChatHistorySheet
          history={history}
          now={now}
          onOpen={(id) => {
            setShowHistory(false)
            onOpenChat(id)
          }}
          onRemove={onRemoveChat}
          onRestore={onRestoreChat}
          onClose={() => { setShowHistory(false) }}
        />
      )}
    </div>
  )
}

interface ChatHistorySheetProps {
  history: readonly AssistantChat[]
  now: Date
  onOpen: (id: string) => void
  onRemove: (id: string) => void
  onRestore: (chat: AssistantChat) => void
  onClose: () => void
}

/**
 * The past chats (AI-14), the latest spoken in first: each by its first
 * question, the day it was last spoken in and how many questions it holds.
 * Pressing one opens it; its bin deletes it, leaving `Chat deleted` and
 * **Undo** in its place while the sheet is open.
 */
function ChatHistorySheet({ history, now, onOpen, onRemove, onRestore, onClose }: ChatHistorySheetProps) {
  // The list as it was opened, so a deleted chat keeps its place for its Undo.
  const [listed] = useState(history)
  const [deleted, setDeleted] = useState<ReadonlySet<string>>(() => new Set())

  return (
    <BottomSheet label={CHAT_HISTORY} onClose={onClose}>
      <div className="flex max-h-[70dvh] flex-col gap-3 px-4 pb-1 md:w-[28rem] md:px-5">
        <h2 className="text-base font-medium text-neutral-900 dark:text-neutral-100">{CHAT_HISTORY}</h2>
        <ul aria-label={CHAT_HISTORY} className="-mx-2 flex min-h-0 flex-col overflow-y-auto">
          {listed.map((chat) => {
            const title = describeChatTitle(chat)
            return (
              <li key={chat.id} className="flex min-h-14 items-center gap-1">
                {deleted.has(chat.id) ? (
                  <>
                    <span className="flex-1 px-2 text-sm text-neutral-500 dark:text-neutral-400">{CHAT_DELETED}</span>
                    <button
                      type="button"
                      onClick={() => {
                        onRestore(chat)
                        setDeleted((gone) => new Set([...gone].filter((id) => id !== chat.id)))
                      }}
                      className="inline-flex min-h-9 items-center rounded-lg px-3 text-sm font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40"
                    >
                      {UNDO_DELETE}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => { onOpen(chat.id) }}
                      className="flex min-w-0 flex-1 flex-col items-start gap-0.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-neutral-100 active:bg-neutral-100 dark:hover:bg-neutral-800 dark:active:bg-neutral-800"
                    >
                      <span className="w-full truncate text-sm text-neutral-900 dark:text-neutral-100">{title}</span>
                      <span className="text-xs text-neutral-500 dark:text-neutral-400">{describeChatDetails(chat, now)}</span>
                    </button>
                    <button
                      type="button"
                      aria-label={`${DELETE_CHAT}: ${title}`}
                      onClick={() => {
                        onRemove(chat.id)
                        setDeleted((gone) => new Set(gone).add(chat.id))
                      }}
                      className="grid size-9 shrink-0 place-items-center rounded-lg text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600 active:bg-red-50 dark:text-neutral-500 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <TrashIcon />
                    </button>
                  </>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </BottomSheet>
  )
}

/**
 * The model questions go to, and for Claude its effort (AI-17, AI-18): always
 * on show above the box, pressed to choose another.
 */
function ModelButton({ model, effort, onPress }: { model: AssistantModelId; effort: AssistantEffort; onPress: () => void }) {
  const choice = describeModelChoice(model, effort)
  return (
    <button
      type="button"
      onClick={onPress}
      aria-label={`${CHOOSE_MODEL}: ${choice}`}
      className="inline-flex min-h-9 items-center gap-1.5 self-start rounded-full border border-neutral-200 bg-white py-1 pr-2.5 pl-3 text-xs font-medium text-neutral-700 shadow-xs transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 active:bg-blue-50 md:min-h-7 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-blue-800 dark:hover:bg-blue-950/40 dark:hover:text-blue-300"
    >
      <AssistantIcon className="size-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
      {choice}
      <ChevronDownIcon />
    </button>
  )
}

/** A segment of the effort control; its radio is the one it wears the focus ring for. */
const segment =
  'flex min-h-10 cursor-pointer items-center justify-center rounded-md px-1.5 text-center text-sm text-neutral-500 transition-colors outline-offset-2 hover:text-neutral-900 has-checked:bg-white has-checked:font-medium has-checked:text-neutral-900 has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-blue-500 md:min-h-8 dark:text-neutral-400 dark:hover:text-neutral-100 dark:has-checked:bg-neutral-700 dark:has-checked:text-neutral-100'

interface ModelSheetProps {
  model: AssistantModelId
  effort: AssistantEffort
  keys: AssistantKeys
  onChooseModel: (model: AssistantModelId) => void
  onChooseEffort: (effort: AssistantEffort) => void
  onClose: () => void
}

/**
 * The models to choose from (AI-17), each with a line on what it is like and,
 * where this device has no key for it, that it needs one; and under them the
 * effort a Claude model puts in (AI-18). Each is a real radio, so the arrow
 * keys move along them; a choice is made as it is pressed.
 */
function ModelSheet({ model, effort, keys, onChooseModel, onChooseEffort, onClose }: ModelSheetProps) {
  const modelName = useId()
  const effortName = useId()
  const modelHeading = useId()
  const effortHeading = useId()
  const gemini = model === 'gemini'

  return (
    <BottomSheet label={CHOOSE_MODEL} onClose={onClose}>
      <div className="flex max-h-[75dvh] flex-col gap-4 overflow-y-auto px-4 pb-1 md:w-[28rem] md:px-5">
        <div className="flex flex-col gap-2">
          <h2 id={modelHeading} className="text-base font-medium text-neutral-900 dark:text-neutral-100">
            {MODEL_HEADING}
          </h2>
          <div role="radiogroup" aria-labelledby={modelHeading} className="-mx-2 flex flex-col">
            {ASSISTANT_MODELS.map((option) => (
              <label
                key={option.id}
                className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-neutral-100 has-focus-visible:outline-2 has-focus-visible:outline-blue-500 dark:hover:bg-neutral-800"
              >
                <input
                  type="radio"
                  name={modelName}
                  value={option.id}
                  checked={model === option.id}
                  onChange={() => { onChooseModel(option.id) }}
                  className="mt-0.5 size-4 shrink-0 accent-blue-600"
                />
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-sm text-neutral-900 dark:text-neutral-100">{MODEL_NAMES[option.id]}</span>
                  <span className="text-xs text-neutral-500 dark:text-neutral-400">
                    {MODEL_DESCRIPTIONS[option.id]}
                    {keys[option.provider] === null && ` ${NEEDS_KEY}.`}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <h2 id={effortHeading} className="text-base font-medium text-neutral-900 dark:text-neutral-100">
            {EFFORT_HEADING}
          </h2>
          {gemini ? (
            <p className="text-sm text-neutral-600 dark:text-neutral-400">{GEMINI_EFFORT}</p>
          ) : (
            <>
              <div
                role="radiogroup"
                aria-labelledby={effortHeading}
                className="grid grid-cols-5 gap-1 rounded-lg bg-neutral-100 p-1 dark:bg-neutral-800"
              >
                {ASSISTANT_EFFORTS.map((value) => (
                  <label key={value} className={segment}>
                    <input
                      type="radio"
                      name={effortName}
                      value={value}
                      checked={effort === value}
                      onChange={() => { onChooseEffort(value) }}
                      className="sr-only"
                    />
                    {EFFORT_LABELS[value]}
                  </label>
                ))}
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">{EFFORT_DESCRIPTION}</p>
            </>
          )}
        </div>
      </div>
    </BottomSheet>
  )
}

/** A small chevron pointing down: there is a choice behind this. */
function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-3.5 shrink-0 opacity-60">
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

/** A square with a pen over its corner: start writing afresh. */
function NewChatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4 shrink-0">
      <path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6" />
      <path d="M18.4 2.6a2 2 0 0 1 2.9 2.9L12.6 14.2 9 15l.8-3.6z" />
    </svg>
  )
}

/** An arrow pointing up: send what is in the box. */
function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4.5">
      <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
    </svg>
  )
}

/**
 * One turn: the owner's on the right in blue, the assistant's on the left in a
 * card, each with its time. A question waiting its turn (AI-13) is paler, and
 * says so where its time would be.
 */
/**
 * What an answer changed (AI-16), a line a change, with **Undo**. Undo
 * refuses in place, saying why, once the tasks have changed since.
 */
function EditsCard({ edits, onUndo }: { edits: AssistantEdits; onUndo: () => boolean }) {
  const [refused, setRefused] = useState(false)
  const undone = edits.undoneAt !== null
  const count = new Set(edits.edits.map((edit) => edit.taskId)).size

  return (
    <div className="mt-2 flex max-w-full flex-col gap-2 rounded-xl border border-blue-200 bg-blue-50/60 px-4 py-3 text-sm dark:border-blue-900/60 dark:bg-blue-950/30">
      <div className="flex items-center gap-3">
        <p className="font-medium text-blue-900 dark:text-blue-100">{describeEditsHeading(count)}</p>
        {!undone && (
          <button
            type="button"
            onClick={() => { setRefused(!onUndo()) }}
            className="ml-auto inline-flex min-h-9 items-center rounded-full border border-blue-200 bg-white px-3.5 text-sm font-medium text-blue-700 transition-colors hover:border-blue-300 hover:bg-blue-50 active:bg-blue-50 md:min-h-8 dark:border-blue-800 dark:bg-neutral-900 dark:text-blue-300 dark:hover:bg-blue-950/40"
          >
            {UNDO_EDITS}
          </button>
        )}
      </div>
      <ul className={`flex flex-col gap-1 text-neutral-700 dark:text-neutral-300 ${undone ? 'line-through opacity-60' : ''}`}>
        {edits.edits.map((edit, index) => (
          <li key={`${edit.taskId}-${edit.kind}-${String(index)}`} className="flex gap-2">
            <span aria-hidden="true" className="text-blue-600 dark:text-blue-400">
              ✓
            </span>
            <span className="min-w-0 break-words">{describeEdit(edit)}</span>
          </li>
        ))}
      </ul>
      {undone && <p className="text-neutral-600 dark:text-neutral-400">{EDITS_UNDONE}</p>}
      {!undone && refused && (
        <p role="alert" className="text-neutral-700 dark:text-neutral-300">
          {EDITS_CANNOT_UNDO}
        </p>
      )}
    </div>
  )
}

function Message({ message, now, waiting = false }: { message: AssistantMessage; now: Date; waiting?: boolean }) {
  const label = MESSAGE_LABELS[message.role]

  if (message.role === 'user') {
    return (
      <div className="flex flex-col items-end gap-1">
        <p
          className={`max-w-[85%] rounded-2xl rounded-br-md px-3.5 py-2 text-sm whitespace-pre-wrap ${
            waiting ? 'bg-blue-600/15 text-blue-900 dark:bg-blue-400/15 dark:text-blue-100' : 'bg-blue-600 text-white dark:bg-blue-500'
          }`}
        >
          <span className="sr-only">{label}: </span>
          {message.text}
        </p>
        <span className={time}>{waiting ? WAITING : describeMessageTime(message.at, now)}</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <div
        className={`max-w-full rounded-2xl rounded-bl-md border border-neutral-200 bg-white px-4 py-3 text-sm leading-6 whitespace-pre-wrap text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 ${formattedLists}`}
      >
        <span className="sr-only">{label}: </span>
        <FormattedText text={message.text} />
      </div>
      <span className={time}>
        {describeMessageTime(message.at, now)}
        {message.model !== undefined && ` · ${describeAnsweredBy(message.model)}`}
      </span>
    </div>
  )
}
