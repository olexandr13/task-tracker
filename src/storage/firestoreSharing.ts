import {
  arrayRemove,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  type CollectionReference,
  type Firestore,
  type Unsubscribe,
  type WriteBatch,
} from 'firebase/firestore'
import { appendList, normalizeEmail, type List, type ListId, type ListOwner, type LocalDay, type Task, type TaskId } from '../core'
import { commitInBatches, type BatchWrite } from './firestoreBatches'
import { accountCollection } from './firestoreAccount'
import { deleteRecord, readRecords, writeRecord, type RecordKind } from './firestoreRecords'
import type { ListRepository } from './listRepository'
import { readList, toStoredList } from './listSchema'
import { readShare, toStoredShare, type ListShare } from './shareSchema'
import {
  asSharedWithMe,
  mergeTasks,
  NOTHING_SHARED,
  routeListChanges,
  routeTaskChanges,
  takenOver,
  withSharing,
  type KeptTask,
  type SharedWithMe,
} from './sharing'
import type { TaskRepository } from './taskRepository'
import { readStoredTask, toStoredTask } from './taskSchema'

const TASK: RecordKind<Task> = { noun: 'task', read: readStoredTask, write: toStoredTask }
const SHARE: RecordKind<ListShare> = { noun: 'share', read: readShare, write: toStoredShare }
const LIST: RecordKind<List> = { noun: 'list', read: readList, write: toStoredList }

/**
 * Whom lists are shared with: one document per shared list, at
 * `shares/{listId}` — between accounts rather than under one, so both the owner
 * and the people it is shared with can ask for theirs (STORE-66).
 */
function sharesCollection(firestore: Firestore): CollectionReference {
  return collection(firestore, 'shares')
}

/** Whom each of the account's own lists is shared with, now and whenever it changes. */
function watchOwnShares(
  firestore: Firestore,
  accountId: string,
  onShares: (shares: ReadonlyMap<ListId, ListShare>) => void,
): Unsubscribe {
  return onSnapshot(
    query(sharesCollection(firestore), where('share.ownerId', '==', accountId)),
    (snapshot) => {
      onShares(new Map(readRecords(snapshot.docs, SHARE).map((share) => [share.listId, share])))
    },
    (error) => {
      // The lists themselves are still the account's to show.
      console.warn('Could not load whom the lists are shared with.', error)
      onShares(new Map())
    },
  )
}

/**
 * The lists other accounts shared with this one, each read from its owner's
 * account — the list itself, and with `withTasks` every task filed under it —
 * now and whenever any of it changes. A list's tasks are all read, done ones
 * too: what is held back as history is the owner's to hold back (STORE-67).
 * Firestore shares one listener between every caller asking the same, so two
 * callers cost no more reads than one.
 */
function watchSharedWithMe(
  firestore: Firestore,
  accountId: string,
  email: string,
  withTasks: boolean,
  onShared: (shared: SharedWithMe) => void,
): Unsubscribe {
  interface Watched {
    share: ListShare
    list: List | null
    tasks: readonly Task[]
    readonly stops: Unsubscribe[]
  }
  const watched = new Map<ListId, Watched>()
  const warned = new Set<string>()
  let stopped = false

  function emit() {
    if (stopped) return

    const lists: List[] = []
    const tasks: KeptTask[] = []
    const owners = new Map<ListId, string>()
    const handedToMe: ListShare[] = []
    for (const { share, list, tasks: filed } of watched.values()) {
      owners.set(share.listId, share.owner.id)
      if (share.handingTo === email) handedToMe.push(share)
      // Its tasks wait for the list itself: a task naming a list not there reads as the Inbox's.
      if (list === null) continue
      lists.push(asSharedWithMe(list, share))
      for (const task of filed) tasks.push({ accountId: share.owner.id, task })
    }
    onShared({ lists, tasks, owners, handedToMe })
  }

  // Taken off the list, or the list deleted, a moment before the share says so:
  // what was shown of it goes, and the share going stops the rest.
  function lost(entry: Watched, error: unknown) {
    console.warn(`Could not load a list ${entry.share.owner.email} shared.`, error)
    entry.list = null
    entry.tasks = []
    emit()
  }

  function watch(share: ListShare): Watched {
    const entry: Watched = { share, list: null, tasks: [], stops: [] }
    entry.stops.push(
      onSnapshot(
        doc(accountCollection(firestore, share.owner.id, 'lists'), share.listId),
        (snapshot) => {
          entry.list = snapshot.exists() ? readList(snapshot.data()) : null
          emit()
        },
        (error) => { lost(entry, error) },
      ),
    )
    if (withTasks) {
      entry.stops.push(
        onSnapshot(
          query(accountCollection(firestore, share.owner.id, 'tasks'), where('task.listId', '==', share.listId)),
          (snapshot) => {
            entry.tasks = readRecords(snapshot.docs, TASK, warned)
            emit()
          },
          (error) => { lost(entry, error) },
        ),
      )
    }
    return entry
  }

  function unwatch(listId: ListId, entry: Watched) {
    for (const stop of entry.stops) stop()
    watched.delete(listId)
  }

  const stopShares = onSnapshot(
    query(sharesCollection(firestore), where('share.members', 'array-contains', email)),
    (snapshot) => {
      const shares = new Map(
        readRecords(snapshot.docs, SHARE)
          .filter((share) => share.owner.id !== accountId)
          .map((share) => [share.listId, share]),
      )
      for (const [listId, entry] of [...watched]) {
        const share = shares.get(listId)
        if (share === undefined || share.owner.id !== entry.share.owner.id) unwatch(listId, entry)
        else entry.share = share
      }
      for (const share of shares.values()) {
        if (!watched.has(share.listId)) watched.set(share.listId, watch(share))
      }
      emit()
    },
    (error) => {
      console.warn('Could not load the lists shared with this account.', error)
    },
  )

  return () => {
    stopped = true
    stopShares()
    for (const [listId, entry] of [...watched]) unwatch(listId, entry)
  }
}

/** As many times as a list's tasks are read again for any filed under it while it moved. */
const TAKE_OVER_ROUNDS = 5

/**
 * Takes a list its owner is handing to this account (LST-37, STORE-71): the list
 * and every task filed under it are written into this account, deleted from the
 * owner's, and then the share is made this account's, with the old owner among
 * the people it is shared with, and the old list deleted — in that order, each
 * step waiting for the one before, so nothing is ever in neither account.
 *
 * Every step can be taken again: stopped half way, the share still names this
 * account, and the next time the app is open it starts over from what is left.
 * The tasks are copied as they are stored, whatever version they are in, so
 * none is lost to being read. `ownLists` are the account's own as they stand,
 * for the list to go last among them.
 */
async function takeOver(
  firestore: Firestore,
  me: ListOwner,
  share: ListShare,
  ownLists: readonly List[],
): Promise<void> {
  const theirLists = accountCollection(firestore, share.owner.id, 'lists')
  const theirTasks = accountCollection(firestore, share.owner.id, 'tasks')
  const myLists = accountCollection(firestore, me.id, 'lists')
  const myTasks = accountCollection(firestore, me.id, 'tasks')

  const snapshot = await getDoc(doc(theirLists, share.listId))
  const theirs = snapshot.exists() ? readList(snapshot.data()) : null
  if (theirs === null) {
    console.warn(`Could not take over a list ${share.owner.email} is handing over: it cannot be read.`)
    return
  }
  // At the top of the new owner's lists: what held it stays with the old owner (LST-38).
  const moved = { ...theirs, parentId: null }
  const placed = appendList(ownLists.filter((list) => list.id !== theirs.id), moved).at(-1) ?? moved
  await commitInBatches(firestore, [(batch) => batch.set(doc(myLists, theirs.id), toStoredList(placed))])

  // Read again until none is left, for a task filed under it while it moved.
  for (let round = 0; round < TAKE_OVER_ROUNDS; round += 1) {
    const filed = await getDocs(query(theirTasks, where('task.listId', '==', share.listId)))
    if (filed.empty) break
    await commitInBatches(firestore, filed.docs.map((task) => (batch: WriteBatch) => batch.set(doc(myTasks, task.id), task.data())))
    await commitInBatches(firestore, filed.docs.map((task) => (batch: WriteBatch) => { deleteRecord(batch, task.ref) }))
  }

  await commitInBatches(firestore, [
    (batch) => batch.set(doc(sharesCollection(firestore), share.listId), toStoredShare(takenOver(share, me))),
    (batch) => { deleteRecord(batch, doc(theirLists, share.listId)) },
  ])
}

/**
 * An account's lists and tasks with sharing woven in (LST-27): its own lists
 * carry whom each is shared with, the lists others shared with it are among
 * them, and so are their tasks. Every change is written where it belongs
 * (./sharing): a task in someone else's list to their account, whom a list is
 * shared with to its share, and a list left by taking this account off it.
 *
 * `own` are the account's own repositories, which this reads through, so
 * everything they promise — history held back (STORE-55), offline — holds for
 * the account's own tasks as before.
 */
export function createFirestoreSharing(
  firestore: Firestore,
  owner: ListOwner,
  own: { readonly lists: ListRepository; readonly tasks: TaskRepository },
): { lists: ListRepository; tasks: TaskRepository } {
  const email = normalizeEmail(owner.email)
  const shares = sharesCollection(firestore)
  const ownLists = accountCollection(firestore, owner.id, 'lists')

  // What the latest answers said, for the next change to be routed by.
  let ownShares: ReadonlyMap<ListId, ListShare> = new Map()
  let owners: ReadonlyMap<ListId, string> = new Map()
  let keptIn: ReadonlyMap<TaskId, string> = new Map()

  // The lists being taken over (LST-37), each once while the app is open.
  const takingOver = new Set<ListId>()

  const lists: ListRepository = {
    subscribe(onLists, onError) {
      let mine: List[] | null = null
      let known: ReadonlyMap<ListId, ListShare> | null = null
      let shared = NOTHING_SHARED

      // Not before whom they are shared with is known, or a person added in that
      // moment would be written over everyone the list was shared with already.
      function deliver() {
        if (mine === null || known === null) return
        onLists(withSharing(mine, known, shared))
        takeOverHanded(mine)
      }

      function takeOverHanded(current: readonly List[]) {
        for (const share of shared.handedToMe) {
          if (takingOver.has(share.listId)) continue
          takingOver.add(share.listId)
          takeOver(firestore, owner, share, current).catch((error: unknown) => {
            // Left to the next time the app is open: every step can be taken again.
            console.warn(`Could not take over a list ${share.owner.email} is handing over.`, error)
          })
        }
      }

      const stops = [
        own.lists.subscribe((saved) => {
          mine = saved
          deliver()
        }, onError),
        watchOwnShares(firestore, owner.id, (current) => {
          known = current
          ownShares = current
          deliver()
        }),
        watchSharedWithMe(firestore, owner.id, email, false, (current) => {
          shared = current
          owners = current.owners
          deliver()
        }),
      ]
      return () => {
        for (const stop of stops) stop()
      }
    },

    save(changes) {
      const writes = routeListChanges(changes, owner, ownShares, new Set(owners.keys()))
      return commitInBatches(firestore, [
        ...writes.lists.saved.map((list) => (batch: WriteBatch) => { writeRecord(batch, doc(ownLists, list.id), LIST, list) }),
        ...writes.shares.saved.map((share) => (batch: WriteBatch) => batch.set(doc(shares, share.listId), toStoredShare(share))),
        ...writes.shares.removed.map((id) => (batch: WriteBatch) => batch.delete(doc(shares, id))),
        ...writes.lists.removed.map((id) => (batch: WriteBatch) => { deleteRecord(batch, doc(ownLists, id)) }),
        ...writes.left.map((id) => (batch: WriteBatch) => batch.update(doc(shares, id), { 'share.members': arrayRemove(email) })),
      ])
    },
  }

  const tasks: TaskRepository = {
    subscribe(start, onTasks, onError) {
      let mine: { tasks: Task[]; heldSince: LocalDay | null } | null = null
      let shared = NOTHING_SHARED

      function deliver() {
        if (mine === null) return
        const merged = mergeTasks(mine.tasks, owner.id, shared)
        keptIn = merged.keptIn
        onTasks(merged.tasks, mine.heldSince)
      }

      const subscription = own.tasks.subscribe(
        start,
        (saved, heldSince) => {
          mine = { tasks: saved, heldSince }
          deliver()
        },
        onError,
      )
      const stopShared = watchSharedWithMe(firestore, owner.id, email, true, (current) => {
        shared = current
        owners = current.owners
        deliver()
      })

      return {
        reachBack(day) {
          subscription.reachBack(day)
        },
        // A shared list's tasks are all held, so none of them is left to count.
        unheld(scope) {
          if (scope.kind === 'list' && scope.listId !== null && shared.owners.has(scope.listId)) return Promise.resolve(0)
          return subscription.unheld(scope)
        },
        stop() {
          subscription.stop()
          stopShared()
        },
      }
    },

    save(changes) {
      const writes: BatchWrite[] = []
      const deletes: BatchWrite[] = []
      for (const [accountId, { saved, removed }] of routeTaskChanges(changes, owner.id, owners, keptIn)) {
        const kept = accountCollection(firestore, accountId, 'tasks')
        for (const task of saved) {
          const at = doc(kept, task.id)
          // Filed in from another account it is written whole: whatever was once
          // read here is gone, deleted when it was filed away.
          const movedIn = (keptIn.get(task.id) ?? accountId) !== accountId
          writes.push((batch) => {
            if (movedIn) batch.set(at, toStoredTask(task))
            else writeRecord(batch, at, TASK, task)
          })
        }
        deletes.push(...removed.map((id) => (batch: WriteBatch) => { deleteRecord(batch, doc(kept, id)) }))
      }
      // Written before deleted, so a task moved between accounts is never only deleted.
      return commitInBatches(firestore, [...writes, ...deletes])
    },

    importTasks: (incoming) => own.tasks.importTasks(incoming),
  }

  return { lists, tasks }
}
