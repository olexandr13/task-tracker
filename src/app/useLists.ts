import { useCallback, useEffect, useRef, useState } from 'react'
import {
  appendList,
  createList,
  handOverList,
  isNameTaken,
  keepList,
  moveList,
  nestList,
  removeList,
  renameList,
  shareList,
  sortLists,
  unshareList,
  type List,
  type ListId,
} from '../core'
import type { ListChanges, ListRepository } from '../storage/listRepository'
import { changesBetween, hasChanges } from '../storage/recordChanges'
import { ignoreProblems, type ReportProblem } from './storageProblem'

function persist(repository: ListRepository, changes: ListChanges, onProblem: ReportProblem): void {
  if (!hasChanges(changes)) return

  repository.save(changes).catch((error: unknown) => {
    console.error('Could not save lists.', error)
    onProblem('save')
  })
}

/**
 * Holds the lists on screen and keeps them and the repository in step both ways,
 * as useTasks does for the tasks: a change made here is saved, and one saved
 * elsewhere — another tab, another device — comes back through the subscription.
 * The rules themselves live in ../core/list; this only wires them to React.
 *
 * The lists are all this holds. What is *in* a list is the tasks' own business —
 * a task names its list by id — so filing a task, and emptying a list of them,
 * are changes to the tasks (useTasks) rather than to anything here.
 *
 * A load or a save the repository refuses is told to `onProblem` (STORE-13).
 */
export function useLists(repository: ListRepository, onProblem: ReportProblem = ignoreProblems) {
  const [lists, setLists] = useState<List[]>([])
  const [isLoading, setIsLoading] = useState(true)
  // The lists as the last change left them, so changes made in one go build on
  // each other rather than on the lists last drawn (as in useTasks).
  const latest = useRef<List[]>([])

  useEffect(() => {
    return repository.subscribe(
      (saved) => {
        latest.current = sortLists(saved)
        setLists(latest.current)
        setIsLoading(false)
      },
      (error) => {
        console.error('Could not load lists.', error)
        setIsLoading(false)
        onProblem('load')
      },
    )
  }, [repository, onProblem])

  const apply = useCallback(
    (change: (current: List[]) => List[]) => {
      const before = latest.current
      const next = sortLists(change(before))
      latest.current = next
      setLists(next)
      persist(repository, changesBetween(before, next), onProblem)
    },
    [repository, onProblem],
  )

  /**
   * Makes a list and hands it back, so the caller can open it at once. Null when
   * the name will not do — nothing, or one another list has already — which the
   * page that asked says out loud rather than making a second Work.
   */
  const add = useCallback(
    (name: string): List | null => {
      if (isNameTaken(latest.current, name)) return null

      const made = createList(name)
      apply((current) => appendList(current, made))
      return latest.current.find((list) => list.id === made.id) ?? null
    },
    [apply],
  )

  /** Renames a list, unless another list is called that already. Says whether it happened. */
  const rename = useCallback(
    (id: ListId, name: string): boolean => {
      if (isNameTaken(latest.current, name, id)) return false

      apply((current) => current.map((list) => (list.id === id ? renameList(list, name) : list)))
      return true
    },
    [apply],
  )

  /**
   * Deletes the list itself. The tasks filed under it are the caller's to empty
   * first (`clearListEverywhere` in useTasks); a task left naming a list that is
   * gone still reads as being in the Inbox, so neither order loses a task.
   *
   * A list someone else shared is not deleted but left (LST-30): it and its
   * tasks go from this account's lists and stay theirs — so its tasks are not
   * the caller's to empty.
   *
   * The lists inside it move up into whatever held it (LST-19), so deleting one
   * list never takes another with it.
   */
  const remove = useCallback(
    (id: ListId) => {
      apply((current) => removeList(current, id))
    },
    [apply],
  )

  /** Moves a list to where another beside it is, as a dragged row lands (LST-42). */
  const move = useCallback(
    (id: ListId, overId: ListId) => {
      apply((current) => moveList(current, id, overId))
    },
    [apply],
  )

  /** Puts a list inside another, or at the top with null (LST-40). */
  const nest = useCallback(
    (id: ListId, parentId: ListId | null) => {
      apply((current) => nestList(current, id, parentId))
    },
    [apply],
  )

  /**
   * Shares a list of the account's own with one more person, by email address
   * (LST-28). An address `shareRefusal` would refuse changes nothing; the sheet
   * that asked says why.
   */
  const share = useCallback(
    (id: ListId, email: string) => {
      apply((current) => current.map((list) => (list.id === id ? shareList(list, email) : list)))
    },
    [apply],
  )

  /** Stops sharing a list of the account's own with one person (LST-29). */
  const unshare = useCallback(
    (id: ListId, email: string) => {
      apply((current) => current.map((list) => (list.id === id ? unshareList(list, email) : list)))
    },
    [apply],
  )

  /**
   * Hands a list of the account's own to one of the people it is shared with
   * (LST-37). Their app moves it to their account; until then `keep` takes it back.
   */
  const handOver = useCallback(
    (id: ListId, email: string) => {
      apply((current) => current.map((list) => (list.id === id ? handOverList(list, email) : list)))
    },
    [apply],
  )

  /** Takes back a handover not taken up yet (LST-37). */
  const keep = useCallback(
    (id: ListId) => {
      apply((current) => current.map((list) => (list.id === id ? keepList(list) : list)))
    },
    [apply],
  )

  return { lists, isLoading, add, rename, remove, move, nest, share, unshare, handOver, keep }
}
