import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  answerAssistant,
  askAssistant,
  ASSISTANT_TOOLS,
  assistantInstructions,
  assistantTurnText,
  canUndoAssistantEdits,
  fileAssistantChat,
  keepAssistantChat,
  markAssistantChatEditsUndone,
  recordAssistantEdits,
  runAssistantCalls,
  undoAssistantEdits,
  type AssistantEdits,
  type AssistantRun,
  type Task,
  newAssistantChat,
  openAssistantChat,
  removeAssistantChat,
  reopenAssistantChat,
  restoreAssistantChat,
  startAssistantChat,
  type AssistantChat,
  type AssistantChats,
  normalizeAssistantQuestion,
  type AssistantData,
} from '../core'
import type { AssistantDeviceRepository } from '../storage/assistantDeviceRepository'
import {
  assistantProviderOf,
  type AssistantEffort,
  type AssistantModelId,
  type AssistantProvider,
} from '../storage/assistantModels'
import { AssistantError, type AssistantFailure, type AssistantSource, type AssistantTools } from '../storage/assistantSource'
import { EDITS_WITHOUT_ANSWER } from './assistantLabels'
import { useDeviceSetting } from './useDeviceSetting'

/** Why the last question brought nothing back, what the service said, and which service it was. */
export interface AssistantProblem {
  readonly failure: AssistantFailure
  readonly detail: string
  readonly provider: AssistantProvider
}

/** Where answers come from: a source for each service (AI-17). */
export type AssistantSources = Readonly<Record<AssistantProvider, AssistantSource>>

/**
 * How the assistant reaches the tasks to change them (AI-15) and to take its
 * changes back (AI-16).
 */
export interface AssistantTasks {
  /** Makes a change over every task as one, built on the latest (STORE-39). */
  readonly change: (change: (current: readonly Task[]) => Task[]) => unknown
  /** Every tag there is, so one named keeps its spelling. */
  readonly tags: readonly string[]
  /** What a task it adds is worth (RWD-45). */
  readonly reward: number | null
}

/** A question waiting its turn, with what it was asked over and when. */
interface Queued {
  readonly question: string
  readonly data: AssistantData
  readonly now: Date
  /** The tasks to change, or none to answer in words alone. */
  readonly tasks: AssistantTasks | null
  readonly done: (answered: boolean) => void
}

/**
 * The tools for one question (AI-15): each round of calls made over the tasks
 * as they are, and what it changed added to `record`, kept for the answer.
 */
function toolsFor(tasks: AssistantTasks, record: { current: AssistantEdits | null }): AssistantTools {
  return {
    tools: ASSISTANT_TOOLS,
    run: (calls) => {
      const made: { before: readonly Task[]; run: AssistantRun | null } = { before: [], run: null }
      tasks.change((current) => {
        const run = runAssistantCalls(current, calls, { now: new Date(), tags: tasks.tags, reward: tasks.reward })
        made.before = current
        made.run = run
        return run.tasks
      })
      if (made.run === null) return []
      record.current = recordAssistantEdits(record.current, made.before, made.run.tasks, made.run.edits)
      return made.run.results
    },
  }
}

/**
 * The assistant (AI-1): the keys, the model and effort chosen, and the chats
 * kept on this device (STORE-69, AI-14, AI-17, AI-18), and asking.
 *
 * A question joins the conversation only once its answer is in (AI-11):
 * until then it is `pending`, shown but not kept, so one that brings nothing
 * back leaves the conversation as it was and can be asked again. Questions
 * asked while an answer is on its way wait their turn (AI-13): each is sent
 * once the one before it is answered, with that answer in the conversation.
 * When one brings nothing back, it and those waiting after it are not sent.
 * A chat last spoken in on an earlier day is over (AI-12): a question asked
 * today starts a new one. A new chat, or a past one opened, lets go of the
 * questions still out and waiting: an answer to the chat left is dropped when
 * it comes.
 */
export function useAssistant(sources: AssistantSources, repository: AssistantDeviceRepository) {
  const [device, setDevice] = useDeviceSetting(repository)
  const [pending, setPending] = useState<readonly string[]>([])
  const [problem, setProblem] = useState<AssistantProblem | null>(null)
  const queue = useRef<Queued[]>([])
  const running = useRef(false)
  // Moves on with every new chat, so an answer to the one before is recognised.
  const session = useRef(0)
  // The device as last drawn, for the queue to start from.
  const latest = useRef(device)
  // The key of the service the chosen model belongs to.
  const apiKey = device.keys[assistantProviderOf(device.model)]
  useEffect(() => {
    latest.current = device
  }, [device])

  /** Lets go of every question waiting, saying of each whether it is to be asked again. */
  const letGo = useCallback((answered: boolean) => {
    const waiting = queue.current
    queue.current = []
    setPending([])
    for (const queued of waiting) queued.done(answered)
  }, [])

  /** Sends the questions waiting, one at a time, each over the conversation the one before left. */
  const work = useCallback(async () => {
    if (running.current) return
    running.current = true
    const asking = session.current
    // The model, effort and key as the first question goes: those waiting behind it go the same way.
    const { model, effort } = latest.current
    const provider = assistantProviderOf(model)
    const apiKey = latest.current.keys[provider]
    const source = sources[provider]
    // Over on a new day (AI-12), judged as the first question goes: those
    // waiting behind it follow on in the same chat, past midnight or not.
    let chat: AssistantChat = openAssistantChat(latest.current, queue.current[0]?.now) ?? newAssistantChat()
    try {
      while (queue.current.length > 0 && asking === session.current && apiKey !== null) {
        const [next] = queue.current
        if (next === undefined) break
        setProblem(null)
        const sent = askAssistant(chat.messages, next.question, next.now)
        const turns = sent.map((message) => ({ role: message.role, text: assistantTurnText(message) }))
        const record: { current: AssistantEdits | null } = { current: null }
        const tools = next.tasks === null ? undefined : toolsFor(next.tasks, record)
        /**
         * Keeps the answer, with what it changed. One whose chat was left
         * while it was on its way is kept only if it changed tasks, filed
         * in its chat, so the changes can still be seen and undone (AI-16).
         */
        const keep = (answer: string, answeredBy: string | null) => {
          const stale = asking !== session.current
          if (stale && record.current === null) return
          chat = { ...chat, messages: answerAssistant(sent, answer, new Date(), record.current, answeredBy) }
          const kept = chat
          setDevice((current) => ({ ...current, ...(stale ? fileAssistantChat(current, kept) : keepAssistantChat(current, kept)) }))
        }
        try {
          const answer = await source.ask(apiKey, assistantInstructions(next.data, next.now), turns, tools, { model, effort })
          keep(answer.text, answer.model)
          if (asking !== session.current) {
            next.done(true)
            break
          }
          queue.current = queue.current.slice(1)
          setPending(queue.current.map((queued) => queued.question))
          next.done(true)
        } catch (error) {
          // Tasks already changed stay changed: the question is kept, with them (AI-15).
          if (record.current !== null) keep(EDITS_WITHOUT_ANSWER, null)
          if (asking !== session.current) {
            next.done(true)
            break
          }
          setProblem(
            error instanceof AssistantError
              ? { failure: error.failure, detail: error.message, provider }
              : { failure: 'other', detail: error instanceof Error ? error.message : String(error), provider },
          )
          if (record.current !== null) {
            queue.current = queue.current.slice(1)
            next.done(true)
          }
          letGo(false)
        }
      }
    } finally {
      if (asking === session.current) running.current = false
    }
  }, [sources, setDevice, letGo])

  /**
   * Asks `question`, after any still waiting, letting the answer change `tasks`
   * (AI-15) when given. Resolves to `false` when it is to go back in the box
   * to be asked again: it, or one before it, brought nothing back.
   */
  const ask = useCallback(
    (data: AssistantData, question: string, now: Date = new Date(), tasks: AssistantTasks | null = null): Promise<boolean> => {
      const asked = normalizeAssistantQuestion(question)
      if (apiKey === null || asked === '') return Promise.resolve(false)
      return new Promise<boolean>((done) => {
        queue.current = [...queue.current, { question: asked, data, now, tasks, done }]
        setPending(queue.current.map((queued) => queued.question))
        void work()
      })
    },
    [apiKey, work],
  )

  /** Leaves the chat on screen: every question still out or waiting let go of. */
  const leave = useCallback(() => {
    session.current += 1
    running.current = false
    letGo(true)
    setProblem(null)
  }, [letGo])

  /** Starts a new chat (AI-11); the one before goes to the history (AI-14). */
  const clear = useCallback(() => {
    leave()
    setDevice((current) => ({ ...current, ...startAssistantChat(current) }))
  }, [setDevice, leave])

  /** Opens a past chat to read and go on with (AI-14). */
  const open = useCallback(
    (id: string, now: Date = new Date()) => {
      leave()
      setDevice((current) => ({ ...current, ...reopenAssistantChat(current, id, now) }))
    },
    [setDevice, leave],
  )

  /** Deletes a chat (AI-14); one on screen gives way to a new one. */
  const remove = useCallback(
    (id: string) => {
      if (latest.current.openId === id) leave()
      setDevice((current) => ({ ...current, ...removeAssistantChat(current, id) }))
    },
    [setDevice, leave],
  )

  /** Puts a deleted chat back (AI-14). */
  const restore = useCallback(
    (removed: AssistantChat) => {
      setDevice((current) => ({ ...current, ...restoreAssistantChat(current, removed) }))
    },
    [setDevice],
  )

  /**
   * Takes back what the answer at `at` in chat `chatId` changed (AI-16), if
   * nothing has changed those tasks since. Says whether it did.
   */
  const undoEdits = useCallback(
    (chatId: string, at: string, tasks: AssistantTasks, now: Date = new Date()): boolean => {
      const message = latest.current.chats.find((chat) => chat.id === chatId)?.messages.find((candidate) => candidate.at === at)
      const record = message?.edits
      if (record === undefined) return false
      const outcome = { undone: false }
      tasks.change((current) => {
        if (!canUndoAssistantEdits(record, current)) return [...current]
        outcome.undone = true
        return undoAssistantEdits(current, record)
      })
      if (outcome.undone) setDevice((current) => ({ ...current, ...markAssistantChatEditsUndone(current, chatId, at, now) }))
      return outcome.undone
    },
    [setDevice],
  )

  /** Gives the device a key for `provider`, or takes it away with `null` (AI-2). */
  const setKey = useCallback(
    (provider: AssistantProvider, key: string | null) => {
      const trimmed = key?.trim() ?? ''
      setDevice((latest) => ({ ...latest, keys: { ...latest.keys, [provider]: trimmed === '' ? null : trimmed } }))
      setProblem(null)
    },
    [setDevice],
  )

  /** Sends the next question to `model` (AI-17); one on its way still comes from the model it went to. */
  const setModel = useCallback(
    (model: AssistantModelId) => {
      setDevice((latest) => ({ ...latest, model }))
      setProblem(null)
    },
    [setDevice],
  )

  /** How hard a Claude model thinks over the next question (AI-18). */
  const setEffort = useCallback(
    (effort: AssistantEffort) => {
      setDevice((latest) => ({ ...latest, effort }))
    },
    [setDevice],
  )

  // Every chat kept: what is on screen and in the history is read from them with `now` (AI-12, AI-14).
  const chats = useMemo<AssistantChats>(
    () => ({ chats: device.chats, openId: device.openId, openedAt: device.openedAt }),
    [device.chats, device.openId, device.openedAt],
  )
  return {
    keys: device.keys,
    model: device.model,
    effort: device.effort,
    /** Whether the model chosen can be asked: its service has a key on this device (AI-3). */
    hasKey: apiKey !== null,
    chats,
    pending,
    problem,
    ask,
    clear,
    open,
    remove,
    restore,
    undoEdits,
    setKey,
    setModel,
    setEffort,
  }
}
