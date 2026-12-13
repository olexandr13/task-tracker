import { describe, expect, it } from 'vitest'
import {
  appendList,
  clearList,
  countInboxOpen,
  createList,
  findList,
  InvalidListNameError,
  isInInbox,
  isInList,
  isInListOrNested,
  isListName,
  listAndNested,
  listDepth,
  MAX_LIST_DEPTH,
  nestingChoices,
  nestList,
  parentOf,
  removeList,
  isNameTaken,
  listOf,
  MAX_LIST_NAME_LENGTH,
  moveList,
  moveToList,
  normalizeListName,
  renameList,
  sameListName,
  siblingsOf,
  sortLists,
  summarizeLists,
} from './list'
import { completeTask, createTask, deleteTask, type Task } from './task'
import type { List } from './list'

const AT = new Date('2026-09-17T09:00:00Z')

function list(name: string, at = AT) {
  return createList(name, at)
}

describe('naming a list', () => {
  it('takes a name of more than one word, unlike a tag', () => {
    expect(isListName('Reading list')).toBe(true)
    expect(normalizeListName('Reading list')).toBe('Reading list')
  })

  it('keeps the punctuation a tag may not hold: the address names a list by its id', () => {
    expect(normalizeListName('Work / Home #2')).toBe('Work / Home #2')
  })

  it('trims the ends and squeezes the spaces inside', () => {
    expect(normalizeListName('  Side   projects  ')).toBe('Side projects')
  })

  it('refuses a name that is only space, or one spread over two lines', () => {
    expect(isListName('   ')).toBe(false)
    expect(isListName('Work\nHome')).toBe(false)
    expect(() => normalizeListName('')).toThrow(InvalidListNameError)
  })

  it('refuses a name too long to read', () => {
    expect(isListName('x'.repeat(MAX_LIST_NAME_LENGTH))).toBe(true)
    expect(isListName('x'.repeat(MAX_LIST_NAME_LENGTH + 1))).toBe(false)
  })

  it('does not make another list out of a change of case', () => {
    expect(sameListName('Work', 'work')).toBe(true)
    expect(sameListName('Work', 'Home')).toBe(false)
  })

  it('renames in place, keeping the id its tasks are filed under', () => {
    const work = list('Work')
    const renamed = renameList(work, '  Day   job ')

    expect(renamed.name).toBe('Day job')
    expect(renamed.id).toBe(work.id)
  })

  it('hands back the very same list when the name has not changed', () => {
    const work = list('Work')
    expect(renameList(work, 'Work')).toBe(work)
  })

  it('knows when a name already belongs to another list, whatever its case', () => {
    const lists = [list('Work'), list('Home')]

    expect(isNameTaken(lists, 'work')).toBe(true)
    expect(isNameTaken(lists, ' HOME ')).toBe(true)
    expect(isNameTaken(lists, 'Errands')).toBe(false)
    // Its own name is not taken: renaming a list to what it is called already is no clash.
    expect(isNameTaken(lists, 'Work', lists[0].id)).toBe(false)
  })

  it('lets a name match a list someone else shared: they named theirs', () => {
    const shared = { ...list('Groceries'), sharedBy: { id: 'them', email: 'them@example.com', name: null } }

    expect(isNameTaken([shared], 'Groceries')).toBe(false)
  })
})

describe('the order lists are shown in', () => {
  it('puts a new list at the end, with room left to move into', () => {
    const lists = appendList(appendList([], list('Work')), list('Home'))

    expect(lists.map((each) => each.name)).toEqual(['Work', 'Home'])
    expect(lists[1].order).toBeGreaterThan(lists[0].order)
  })

  it('sorts by that number, and settles a tie two merged devices could leave', () => {
    const early = { ...list('Home', new Date('2026-09-01T00:00:00Z')), order: 0 }
    const late = { ...list('Work', new Date('2026-09-10T00:00:00Z')), order: 0 }

    expect(sortLists([late, early]).map((each) => each.name)).toEqual(['Home', 'Work'])
  })

  it('puts the lists shared with the account after its own, whatever their number', () => {
    const shared = { ...list('Groceries'), order: -1024, sharedBy: { id: 'them', email: 'them@example.com', name: null } }
    const own = { ...list('Work'), order: 2048 }

    expect(sortLists([shared, own]).map((each) => each.name)).toEqual(['Work', 'Groceries'])
  })

  it('never modifies the array it was given', () => {
    const lists = [{ ...list('Work'), order: 10 }, { ...list('Home'), order: 0 }]
    const before = [...lists]

    sortLists(lists)
    expect(lists).toEqual(before)
  })
})

describe('filing a task', () => {
  it('starts every task in the Inbox: a title is still all a task needs', () => {
    expect(createTask('Buy milk').listId).toBe(null)
    expect(isInInbox(createTask('Buy milk'), [])).toBe(true)
  })

  it('moves a task to a list, and back to the Inbox with null', () => {
    const work = list('Work')
    const task = moveToList(createTask('Ship it'), work.id)

    expect(isInList(task, work.id)).toBe(true)
    expect(listOf(task, [work])).toBe(work)

    expect(moveToList(task, null).listId).toBe(null)
  })

  it('holds a task in one list at a time: moving it takes it out of the last', () => {
    const [work, home] = [list('Work'), list('Home')]
    const task = moveToList(moveToList(createTask('Call the plumber'), work.id), home.id)

    expect(isInList(task, home.id)).toBe(true)
    expect(isInList(task, work.id)).toBe(false)
  })

  it('changes nothing else about the task', () => {
    const work = list('Work')
    const task = completeTask(createTask('Ship it'), AT)
    const moved = moveToList(task, work.id)

    expect(moved).toEqual({ ...task, listId: work.id })
  })

  it('hands back the very same task when it is in that list already', () => {
    const work = list('Work')
    const task = moveToList(createTask('Ship it'), work.id)

    expect(moveToList(task, work.id)).toBe(task)
  })

  it('reads a task naming a list that is gone as being in the Inbox', () => {
    const task = moveToList(createTask('Ship it'), 'a-list-deleted-elsewhere')

    expect(listOf(task, [])).toBe(null)
    expect(isInInbox(task, [])).toBe(true)
  })
})

describe('deleting a list', () => {
  it('puts every task in it back in the Inbox, the tasks themselves staying', () => {
    const work = list('Work')
    const tasks = [moveToList(createTask('Ship it'), work.id), createTask('Buy milk')]
    const cleared = clearList(tasks, work.id)

    expect(cleared[0].listId).toBe(null)
    expect(cleared[0].title).toBe('Ship it')
    // Untouched tasks come back as they were, so only what changed is ever written.
    expect(cleared[1]).toBe(tasks[1])
  })

  it('empties it in the trash too, so restoring a task never brings the list back', () => {
    const work = list('Work')
    const trashed = deleteTask(moveToList(createTask('Ship it'), work.id), AT)

    expect(clearList([trashed], work.id)[0].listId).toBe(null)
  })

  it('never modifies the array it was given', () => {
    const work = list('Work')
    const tasks: Task[] = [moveToList(createTask('Ship it'), work.id)]

    clearList(tasks, work.id)
    expect(tasks[0].listId).toBe(work.id)
  })
})

describe('what a list is holding', () => {
  const work = list('Work')
  const home = list('Home')
  const lists = appendList(appendList([], work), home)

  const tasks = [
    moveToList(createTask('Ship it'), work.id),
    completeTask(moveToList(createTask('Review'), work.id), AT),
    moveToList(createTask('Fix sink'), home.id),
    createTask('Buy milk'),
  ]

  it('counts only the tasks still to do, list by list, in the order shown', () => {
    expect(summarizeLists(lists, tasks, AT)).toEqual([
      { list: lists[0], open: 1, depth: 0 },
      { list: lists[1], open: 1, depth: 0 },
    ])
  })

  it('lists a list whose tasks are all done, with none to do', () => {
    const done = [completeTask(moveToList(createTask('Ship it'), work.id), AT)]

    expect(summarizeLists([work], done, AT)).toEqual([{ list: work, open: 0, depth: 0 }])
  })

  it('counts the Inbox the same way, a task of a deleted list included', () => {
    expect(countInboxOpen(tasks, lists, AT)).toBe(1)

    const orphan = moveToList(createTask('Old thing'), 'gone')
    expect(countInboxOpen([...tasks, orphan], lists, AT)).toBe(2)
  })

  it('finds a list by id, and nothing for one that is not there', () => {
    expect(findList(lists, work.id)?.name).toBe('Work')
    expect(findList(lists, 'nope')).toBe(null)
  })
})

describe('a list inside another', () => {
  /** Work holding Clients and Hiring, Home on its own: as the Lists page would make them. */
  function folders() {
    let lists = appendList(appendList(appendList(appendList([], list('Work')), list('Home')), list('Clients')), list('Hiring'))
    const [work, home, clients, hiring] = lists
    lists = nestList(lists, clients.id, work.id)
    lists = nestList(lists, hiring.id, work.id)
    return { lists, work, home, clients, hiring }
  }

  it('starts at the top: a new list sits inside nothing (LST-39)', () => {
    expect(list('Work').parentId).toBe(null)
  })

  it('puts a list inside another, shown straight after it, last among what it holds (LST-39, LST-40)', () => {
    const { lists, work, home, clients, hiring } = folders()

    expect(sortLists(lists).map((shown) => shown.name)).toEqual(['Work', 'Clients', 'Hiring', 'Home'])
    expect(parentOf(findList(lists, clients.id)!, lists)?.id).toBe(work.id)
    expect(listDepth(findList(lists, hiring.id)!, lists)).toBe(1)
    expect(listDepth(home, lists)).toBe(0)
  })

  it('takes it back to the top with null', () => {
    const { lists, clients } = folders()
    const back = nestList(lists, clients.id, null)

    expect(findList(back, clients.id)?.parentId).toBe(null)
    expect(sortLists(back).map((shown) => shown.name)).toEqual(['Work', 'Hiring', 'Home', 'Clients'])
  })

  it('never modifies the lists passed in', () => {
    const { lists, clients } = folders()
    const before = structuredClone(lists)
    nestList(lists, clients.id, null)
    removeList(lists, clients.id)

    expect(lists).toEqual(before)
  })

  it('offers neither the list itself nor a list inside it as a place to put it (LST-40)', () => {
    const { lists, work, home, clients } = folders()

    expect(nestingChoices(lists, work.id).map((choice) => choice.id)).toEqual([home.id])
    expect(nestList(lists, work.id, clients.id)).toEqual(lists)
    expect(nestList(lists, work.id, work.id)).toEqual(lists)
  })

  it(`goes ${String(MAX_LIST_DEPTH)} deep at most, counting what the moved list holds (LST-40)`, () => {
    const { lists, work, home, clients } = folders()
    // Work › Clients › Home is as deep as it goes.
    const deep = nestList(lists, home.id, clients.id)
    expect(listDepth(findList(deep, home.id)!, deep)).toBe(2)

    const another = list('Archive', new Date('2026-09-18T09:00:00Z'))
    const more = appendList(deep, another)
    expect(nestingChoices(more, another.id).map((choice) => choice.name)).toEqual(['Work', 'Clients', 'Hiring'])
    // Work holds two levels below it, so it fits inside nothing at all.
    expect(nestingChoices(more, work.id)).toEqual([])
  })

  it('reads a list naming a parent that is gone as being at the top (LST-39)', () => {
    const orphan = { ...list('Clients'), parentId: 'deleted-elsewhere' }

    expect(parentOf(orphan, [orphan])).toBe(null)
    expect(sortLists([orphan])).toEqual([orphan])
  })

  it('reads two lists put inside each other on two devices as both at the top, losing neither', () => {
    const a = { ...list('A'), parentId: null as string | null }
    const b = { ...list('B'), parentId: a.id }
    const looped = [{ ...a, parentId: b.id }, b]

    expect(sortLists(looped).map((shown) => shown.name).sort()).toEqual(['A', 'B'])
    expect(looped.every((one) => listDepth(one, looped) === 0)).toBe(true)
  })

  it('never puts a list of the account\'s own inside someone else\'s, nor theirs inside one of its own', () => {
    const work = list('Work')
    const theirs = { ...list('Groceries'), sharedBy: { id: 'them', email: 'anna@example.com', name: 'Anna' }, parentId: work.id }
    const lists = [work, theirs]

    expect(parentOf(theirs, lists)).toBe(null)
    expect(nestingChoices(lists, theirs.id)).toEqual([])
    expect(nestingChoices(lists, work.id)).toEqual([])
  })

  it('moves the lists inside a deleted list up into whatever held it (LST-19)', () => {
    const { lists, work, clients, hiring } = folders()
    const deep = nestList(lists, hiring.id, clients.id)

    const left = removeList(deep, clients.id)
    expect(findList(left, clients.id)).toBe(null)
    expect(findList(left, hiring.id)?.parentId).toBe(work.id)

    const top = removeList(deep, work.id)
    expect(findList(top, clients.id)?.parentId).toBe(null)
    expect(findList(top, hiring.id)?.parentId).toBe(clients.id)
  })

  it('gathers the tasks of the lists inside it into its view and its count (LST-41)', () => {
    const { lists, work, home, clients, hiring } = folders()
    const tasks = [
      moveToList(createTask('Ship it'), work.id),
      moveToList(createTask('Call Acme'), clients.id),
      completeTask(moveToList(createTask('Invoice Acme'), clients.id), AT),
      moveToList(createTask('Fix sink'), home.id),
    ]

    expect(listAndNested(lists, work.id)).toEqual(new Set([work.id, clients.id, hiring.id]))
    expect(tasks.filter((task) => isInListOrNested(task, work.id, lists)).map((task) => task.title)).toEqual([
      'Ship it',
      'Call Acme',
      'Invoice Acme',
    ])
    expect(tasks.filter((task) => isInListOrNested(task, clients.id, lists)).map((task) => task.title)).toEqual([
      'Call Acme',
      'Invoice Acme',
    ])
    expect(summarizeLists(lists, tasks, AT).map(({ list: shown, open, depth }) => [shown.name, open, depth])).toEqual([
      ['Work', 2, 0],
      ['Clients', 1, 1],
      ['Hiring', 0, 1],
      ['Home', 1, 0],
    ])
  })
})

describe('moving a list among the lists beside it (LST-42)', () => {
  /** Work holding Clients and Hiring, then Home and Reading at the top. */
  function folders() {
    let lists = [list('Work'), list('Home'), list('Reading'), list('Clients'), list('Hiring')].reduce<List[]>(appendList, [])
    const [work, home, reading, clients, hiring] = lists
    lists = nestList(lists, clients.id, work.id)
    lists = nestList(lists, hiring.id, work.id)
    return { lists, work, home, reading, clients, hiring }
  }
  const names = (lists: readonly List[]) => sortLists(lists).map((shown) => shown.name)

  it('moved down, goes just after the one it is dropped on, taking the lists inside it along', () => {
    const { lists, work, reading } = folders()

    expect(names(moveList(lists, work.id, reading.id))).toEqual(['Home', 'Reading', 'Work', 'Clients', 'Hiring'])
  })

  it('moved up, goes just before', () => {
    const { lists, work, reading } = folders()

    expect(names(moveList(lists, reading.id, work.id))).toEqual(['Reading', 'Work', 'Clients', 'Hiring', 'Home'])
  })

  it('moves inside the list that holds it', () => {
    const { lists, clients, hiring } = folders()

    expect(names(moveList(lists, hiring.id, clients.id))).toEqual(['Work', 'Hiring', 'Clients', 'Home', 'Reading'])
  })

  it('changes only the moved list', () => {
    const { lists, reading, work } = folders()
    const moved = moveList(lists, reading.id, work.id)

    expect(moved.filter((one, index) => one !== lists[index]).map((one) => one.name)).toEqual(['Reading'])
  })

  it('numbers the lists beside it afresh when there is no room between two, and nothing else', () => {
    const { lists, work, home, reading, clients } = folders()
    // Halfway between these two is no number of its own.
    const crowded = lists.map((one) =>
      one.id === work.id
        ? { ...one, order: 2 ** 53 }
        : one.id === home.id
          ? { ...one, order: 2 ** 53 + 2 }
          : one.id === reading.id
            ? { ...one, order: 2 ** 53 + 4 }
            : one,
    )
    const moved = moveList(crowded, reading.id, home.id)

    expect(names(moved)).toEqual(['Work', 'Clients', 'Hiring', 'Reading', 'Home'])
    expect(findList(moved, work.id)?.order).toBe(0)
    expect(findList(moved, clients.id)).toBe(findList(crowded, clients.id))
  })

  it('does not move into another list, onto itself, or a list someone else shared', () => {
    const { lists, home, clients } = folders()
    const theirs = { ...list('Groceries'), sharedBy: { id: 'them', email: 'them@example.com', name: null } }
    const all = [...lists, theirs]

    expect(names(moveList(all, home.id, clients.id))).toEqual(names(all))
    expect(names(moveList(all, home.id, home.id))).toEqual(names(all))
    expect(names(moveList(all, theirs.id, home.id))).toEqual(names(all))
    expect(siblingsOf(all, home).map((one) => one.name)).toEqual(['Work', 'Home', 'Reading'])
  })

  it('leaves the lists passed in as they were', () => {
    const { lists, work, reading } = folders()
    const before = structuredClone(lists)

    moveList(lists, work.id, reading.id)

    expect(lists).toEqual(before)
  })
})
