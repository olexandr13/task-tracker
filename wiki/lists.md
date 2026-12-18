# Lists

Somewhere to put a task. A list is a **record of its own** — Work, Home, Reading list — and a task
is in **one** of them or in none. That is what makes a list a place rather than another label:
[tags](tags.md) say what a task is about, and a task can carry any number of them; a list says
where the task lives, and there is only ever one answer.

Not to be confused with [Views](views.md) — Today, Week and Month — which are questions asked of
all the tasks rather than places tasks are kept. That page holds the `LIST-` prefix for historical
reasons; requirements here are `LST-`.

## The list

- **LST-1** A list is a record: it has a name and it **stays until it is deleted**, whether or not
  anything is in it. An empty list is not a mistake — somewhere to put the next thing is the point
  of it. This is the difference from a tag, which exists only as long as a task carries it (TAG-6).
- **LST-2** A task is in **one list at a time**, or in none. A new task is in none — a title is
  still all a task needs.
- **LST-3** A list name may be **more than one word** and hold any punctuation: "Reading list" and
  "Work / Home" are fair names. It is trimmed, the spaces inside it are squeezed to one, and it
  must be something other than space, on one line, and at most 40 characters. The address names a
  list by its id rather than its name (LST-8), so no character has to be kept free.
- **LST-4** A list is made on the Lists page (LST-13), on purpose, rather than in passing from a
  task. A list outlives the task that wanted it, so it is not something to create by accident.
- **LST-5** **Case does not make another list**: there is no second list called `work` beside
  `Work`. A name another of the account's own lists has already is refused, when making a list and
  when renaming one, and the box it was typed in says so and keeps what was typed, to fix rather than
  type again. A list someone else shared may share a name with one of these (LST-31).
- **LST-6** A list can be **renamed** at any time. Its tasks are in it by its id, so renaming
  touches the list alone: not one task is rewritten, and no address changes.
- **LST-7** Giving up a rename with Escape leaves the list named as it was, as dropping a title
  edit does (TASK-11).
- **LST-12** A task naming a list that is **gone** — deleted on another device, say — reads as
  being in the Inbox. Nothing is ever out of reach of every view at once.

## A list's tasks

- **LST-8** Every list has **a view of its own**, opened from the Lists page (LST-13): the live
  tasks filed under it, and under the lists inside it (LST-41). It shows what Tasks shows otherwise (LIST-7) — the same rows, overdue
  floating, done sinking, dragging, no rail (UI-2) — its done tasks divided as the Inbox's are (TASK-72),
  its repeating tasks keeping their place once done (TASK-80),
  and **Lists** stays marked in the sidebar while it is open. It is in
  the address as `#/list/{id}` (UI-36), by the list's id, so a rename does not break a bookmark.
- **LST-9** A task added in a list's view **goes into that list**, and has no day, as in Tasks.
- **LST-10** An empty list says nothing is in it yet and to add a task; once everything in it
  is done, it praises the work (TASK-50).

## The Inbox

- **LST-11** The tasks in **no list** are the **Inbox**, which heads the Lists page and has a view
  of its own at `#/inbox`. The Inbox is not a record — it is what "in no list" looks like — so it
  is always there, cannot be renamed or deleted, and has no buttons of its own beside it. A task
  added in the Inbox is in no list, as anywhere else but a list's own view. Of its done tasks the
  Inbox shows today's, the rest folded away under headings that open them (TASK-72), and its
  repeating tasks keep their place once done (TASK-80).
- **LST-20** Tasks is every live task whatever list it is in, so the Inbox is a part of Tasks and
  not the same thing as it.

## Filing a task

- **LST-14** A task is filed from **its menu** — a right-click on the row, or a finger's hold or
  second tap (UI-31, UI-44) — and from a **list button on the woken wide-screen row** once there
  is a list to choose (UI-53). Under
  Duplicate and Tags, a **List** group offers the Inbox and then every list — the Inbox with its
  tray icon and each list with a folder, as in the sidebar, a list inside another drawn in under it —
  the task's own **checked**. A list holding others is a list like any: a task can be filed in it.
  Choosing one files the task and closes the menu — a task is in one list at a time, so choosing is
  the whole of the job. The resting row itself has **no list button** and does not name its list:
  which list a task is in is asked of the task when it matters, not repeated on every resting row.
  A list cannot be made from here (LST-4); while there are no lists at all the menu has no List
  group and the woken strip has no list button, the Inbox alone being no choice.
- **LST-25** A task can be **dragged onto a list in the sidebar** — or onto the Inbox — to file it
  there, from any view that shows tasks. While a task is carried, what moves with the pointer is
  its **title**, just right of it, not the whole row, and the row stays in the list, faded, where
  it would land; the list under the pointer is **lit** as it is reached. A list only counts with the
  pointer on it, so moving a task among the rows never files it by accident, and filing a task
  leaves its place in the order as it was. Dropping it anywhere but a list or a row does nothing.
  Only a pointer does this: from the keyboard a task is filed from its menu (LST-14), and on a phone
  — which has no sidebar — from its menu or the sheet (LST-23). A screen reader hears which list the task
  is over and which it was dropped in.
- **LST-15** The Inbox is first in the group and always offered, so there is always a way back out
  of a list.
- **LST-17** Filing a task changes that and nothing else — same id, same completion record, same
  rule — and counts for nothing in any period's bar.

## The Lists page

- **LST-13** **Lists** has an entry of its own in the navigation, between Tasks and Tags (UI-30).
  Its page is the Inbox (LST-11) and then every list, in the order the account keeps them (LST-42) — the lists
  shared with the account after its own (LST-31), a list inside another straight after it and drawn
  in under it (LST-39) — each opening its own view (LST-8). In the sidebar, Lists opens onto the Inbox and then every list, in the
  same order, indented under it, and a list inside another indented further, each going straight to its view and marked while it is open
  (UI-8). A long name is cut rather than widening the sidebar. Each is also somewhere to drop a
  task (LST-25). The lists can be folded away (LST-26). The Lists page, the Inbox and each list's
  view begin with a strip of the same entries — **Lists**, **Inbox**, then every list — the one
  open filled in, so the next list is a tap away on a phone too (UI-84). It is not somewhere to
  drop a task: the sidebar is.
- **LST-26** A **chevron** at the end of Lists in the sidebar **folds** the Inbox and the lists
  away, and unfolds them again; it points down while they are shown and right while they are
  folded. Folding goes nowhere — Lists itself still opens its page. Lists starts **unfolded**, and
  whichever way it was left is **kept on this device** (STORE-31), so it is the same after a reload.
  While folded, **Lists is marked** whenever a list's view or the Inbox is open, as the entry that
  would be marked is out of sight (UI-8), and no list is there to drop a task on (LST-25): unfold
  them first.
- **LST-18** Beside each list is how many of its tasks are **still to do**, a repeating one for its
  current occurrence — the tasks of the lists inside it counted in (LST-41). A list whose tasks are all done shows no number, and is still listed. The
  Inbox carries its own count the same way. So do the Inbox's and each list's pills in the strip
  atop the Lists pages (UI-84), so a list's own view says how much is left in it.
- **LST-19** Beside each list is a button that **renames** it in place (LST-6), and one that
  **deletes** it, after asking in the app's own sheet (UI-74): **Delete the list "Work"?**, then
  `Its tasks go back to the Inbox.` and `The tasks themselves are not deleted.`, and, when lists sit
  inside it, `The lists inside it move up a level and are not deleted.` **Delete** goes
  ahead; anything else leaves the list as it was. Deleting puts every task that was in it **back in the Inbox** —
  tasks in the trash too, so restoring one does not file it under a list that has gone — and the
  tasks themselves stay as they were otherwise. The lists inside it move up into whatever held it,
  with their tasks and the lists inside them. A finished task not loaded yet (STORE-55) goes on
  naming the list, and reads as being in the Inbox all the same (LST-12). There is no undo.
  Deleting the list whose view is open leaves that view for the Lists page.
- **LST-21** A box at the top of the page makes a list (LST-4), on Enter or with its Add button, and
  **opens the new list** so the next thing typed goes into it. The box is cleared for the next one.
- **LST-22** The Lists page is not a list of tasks, so it has no box for adding one and no rail
  (UI-2).
- **LST-42** The account's own lists are kept in **an order of its choosing**; with two of them side
  by side, a line above them says how: `Drag a list by its name to move it up or down among the
  lists beside it. To put it inside another list, use its folder button.` A list is moved by
  **dragging** it by its name, as an area is (AREA-14): with a mouse once it has moved a few pixels,
  with a finger after holding it a moment, so a click or a tap still opens it and a swipe still
  scrolls; a list being renamed stays put. A **grip** in the margin to the row's left shows when the
  pointer is over it, and is where the keyboard reaches it: Space or Enter picks it up, the arrow
  keys move it, Space or Enter drops it and Escape puts it back, a screen reader hearing the list's
  name and its place among those beside it — `position 2 of 4`. A list moves only **among the lists
  beside it** — at the top, or inside the same list — and the lists inside it **ride along**; it is
  put inside another with the folder button (LST-40), never by dropping it there. The sidebar, the
  strip atop the Lists pages and the List menus (LST-14, LST-23, LST-24) follow the same order. The
  order is the **account's**, every device showing the same; lists made before there was a way to
  move them keep the order they were made in. A list someone else shared has no grip: where it sits
  is its owner's to say (LST-31).

## Lists inside lists

- **LST-39** A list can sit **inside another list** — Work holding Clients and Hiring — so the lists
  of one part of life are kept together. A list holding others is still a list: it has its own
  tasks, its own view and its own count, and a new list sits inside nothing. Wherever lists are
  listed (LST-13, LST-14, LST-23, LST-24), a list inside another comes straight after it, after the
  lists before it in there, and is drawn in under it; the strip atop the Lists pages (UI-84) has no
  room to draw that, and keeps the same order. A list naming one to sit inside that is gone, that
  is kept in another account, or that sits inside it in turn — two devices putting each inside the
  other — reads as being at the top, so every list is always somewhere.
- **LST-40** A list of the account's own is put inside another from a **button beside it** on the
  Lists page, a folder with an arrow, between Share and Rename. It opens a panel — `Put "Clients"
  inside another list, or keep it at the top.` — of **At the top** and then every list of the
  account's own it can go inside, drawn in as they are listed, the place it is in **ticked**.
  Choosing one moves it there, last among the lists already there, with its tasks and the lists
  inside it, and closes the panel. It is not offered itself or a list inside it, and lists go
  **three deep** at most — a list, one inside it and one inside that — counting what the moved list
  holds. When that leaves nowhere, the panel says why: `There is no other list of yours to put it in
  yet.`, or that lists go 3 deep at most and a list cannot go inside itself. A list someone else
  shared has no such button: where it sits is its owner's to say. Nesting is the owner's: the people
  a list is shared with see it inside another only when that one is shared with them too.
- **LST-41** A list's view and its count **gather in the lists inside it**: the view of Work shows
  the tasks filed in Work itself and in Clients and Hiring, however deep, and Work's count is how
  many of all of them are still to do. Clients' view shows Clients' alone. A task added in Work's
  view goes into Work itself (LST-9).

## Sharing

- **LST-27** A list can be **shared** with other people, by their **email address**. Everyone it
  is shared with sees the list and every task in it, and can add tasks to it, change them, tick them
  off, skip them, time them and delete them, as its owner can. They are the same tasks, not copies:
  a change made by anyone is on everyone's screen without a refresh (STORE-2). Sharing needs a
  Google account at both ends — the address is the one someone signs in to PickMe with (AUTH-2) —
  so a guest neither shares a list nor is shared one (LST-36).
- **LST-28** A list of the account's own is shared from the **Lists page**: a button with two
  people on it, beside the rename button, opens a sheet (UI-48) — `Share "Groceries"` — that says
  in three plain sentences what sharing does, and holds a box for an address and a **Share** button
  (Enter does the same). Under it, **People with access**: the owner's own address, marked
  **Owner**, then everyone the list is shared with, in the order added, or `Only you can see this
  list.` An address that does not read as one, the owner's own, or one the list is shared with
  already is not added: the line under the box says which, and the box shakes, as a refused tick
  does (CHK-11). A list is shared with at most 50 people. No one is sent anything: the list is simply
  there the next time they open the app.
- **LST-29** Beside each person in the sheet is a button that **stops sharing** the list with
  them, at once and without asking — sharing it with them again puts it back as it was. The list
  and its tasks go from their app, and nothing of it stays behind with them.
- **LST-30** For someone it is shared with, a list someone else shared is among their lists like one
  of their own — on the Lists page, in the sidebar, in a task's List group and the phone's list panel
  (LST-14, LST-23) — and the Lists page says whose it is: `Shared by Olek`. They cannot rename,
  delete or share it. Its one button **leaves** it, after asking in the app's own sheet (UI-74):
  **Leave the list "Groceries"?**, then `It and its tasks stop showing in your lists.` and
  `Olek can share it with you again.` **Leave** goes ahead; anything else leaves things as they were.
  Leaving changes nothing for the owner or anyone else it is shared with, and moves none of its
  tasks. Leaving the list whose view is open leaves that view for the Lists page.
- **LST-31** The lists shared with the account come **after its own**, wherever lists are listed,
  in the order their owners keep them. One may be called the same as a list of the account's own
  (LST-5): its owner named it, and its mark (LST-35) and its line on the Lists page tell the two
  apart.
- **LST-32** What a shared task **earns** goes to whoever did it: points (RWD-13), the bonus for
  clearing a period and XP (LVL-1) are each account's own, and recorded by the device that made the
  change (STORE-25), as for any task. A shared task is everyone's in every other way too: due today,
  it is in each of their Todays, their bars and their Cases, and overdue it counts against each of
  them.
- **LST-33** **Filing** a task under a list someone else shared hands it to that list — to its
  owner's account, where everyone it is shared with sees it — and filing one of its tasks under a
  list of one's own, or in the Inbox, takes it out of the shared list and out of the others' sight.
  The owner filing a task elsewhere does the same. A task keeps its tags wherever it goes. A goal
  (GOAL-2) is one account's own, so a shared task serving the owner's goal serves none for anyone
  else, and linking it to a goal of one's own unlinks it from the owner's.
- **LST-34** Deleting a shared list (LST-19) takes it from everyone it was shared with, and the
  sheet that asks says so: `The people it is shared with lose the list and its tasks.` Its tasks go
  back to the owner's Inbox.
- **LST-35** A shared list wears **two people** instead of a folder, on the Lists page and in the
  sidebar, for its owner and for the people it is shared with alike. Under its name the Lists page
  says whom it is shared with — `Shared with anna@example.com`, or `Shared with 3 people` — or, to
  the people it is shared with, whose it is (LST-30). A screen reader hears the same after its name.
- **LST-36** A **guest** has no Share button: as guest there is no address to share from, or to be
  shared a list by.
- **LST-37** The owner can **hand a list over** to one of the people it is shared with. Beside each
  of them in the sheet (LST-28) is a **Make owner** button, which asks in the sheet itself, under
  their address: **Make anna@example.com the owner?**, then `The list and all its tasks move to
  their account the next time they open PickMe.` and `You keep the list, shared with you like
  everyone else. Only they can rename, share or delete it.` **Make owner** goes ahead; **Cancel**
  leaves things as they were. Until their app takes the list, they are marked **Becomes owner**,
  with an **Undo** button that keeps the list the owner's, and a line under the people says so:
  `anna@example.com becomes the owner the next time they open PickMe. Press “Undo” to keep the list
  yours.` Under the list's name the Lists page says `Handing over to anna@example.com` (LST-35).
  Handing it to someone else instead replaces the first; stopping sharing with them (LST-29), or
  their leaving it (LST-30), calls the handover off. They are not asked first: the list is shared with
  them already, and once it is theirs they can delete it like any list of their own.
- **LST-38** Once their app has **taken** it (STORE-71), the list is theirs in every way: kept in
  their account, last among their own lists and at the top of them (LST-39) — the lists inside it
  stay with the old owner, at the top of theirs — with every task in it, done ones and those in the trash
  included; shared with everyone it was shared with, and with the old owner last. For the old owner
  it is a list someone else shared (LST-30) — `Shared by Anna` — which they can leave. For everyone
  else nothing changes but whose it says it is. Points, XP and goals stay where they were (LST-32,
  LST-33). It may be called the same as a list the new owner had already (LST-5); renaming either
  tells them apart.

## On a phone

- **LST-23** On a phone the **sheet** a tap opens (UI-48) carries a list button, in its row of
  icons (UI-63) — tinted when the task is in a list, the name itself left to the panel it opens,
  a row of icons having no width for it — so filing is a tap away rather than a menu away (UI-44).
  It opens a panel of the same choices as the menu (LST-14, LST-15), the task's own marked, and closes on a
  choice or as the other pickers do (UI-9, UI-10); with no lists yet, the panel says where to make
  one.
- **LST-24** The Lists page is reached from a **Lists** button at the foot of Tasks, beside the Trash
  button, from the Tasks tab's menu, which offers the Inbox and every list as well
  (UI-43), and from a **Lists** link at the top of **More's page**, which is a tap rather than a
  hold and is where the pages with no tab of their own are looked for (UI-45). Tasks stays marked in
  the bottom bar while the Lists page, a list's view or the Inbox is open, whichever way it was
  reached (UI-34).

---

**Where it lives:** `src/core/list.ts` (the record, names, their order, lists inside lists, filing a task, emptying a list, the
counts), `src/app/components/TaskItem.tsx` (the List group in a task's menu),
`src/app/components/ContextMenu.tsx` (a menu's groups and checked choices),
`src/app/components/SideNav.tsx` (the lists under Lists, and folding them), `src/app/useDeviceSetting.ts`
(whether they are folded), `src/app/useListDropTarget.ts` (a list as a
place to drop a task), `src/app/components/TaskDragAndDrop.tsx` and `src/app/taskDrop.ts` (carrying a
task, and what dropping it does),
`src/app/components/ListPicker.tsx` (the panel on a woken row and a phone's task sheet),
`src/app/components/ListsPage.tsx` (the Lists page, and dragging the lists into order), `src/app/components/NestPicker.tsx` and
`src/app/components/NestIcon.tsx` (putting a list inside another), `src/app/useLists.ts` (the lists on screen,
sharing one), `src/app/useTasks.ts` (filing a task, emptying a list),
`src/core/listSharing.ts` (who a list is shared with, the addresses it can be, and handing it over),
`src/app/components/ShareSheet.tsx` (the sheet for sharing a list), `src/app/shareLabels.ts` (what
is said of a shared list), `src/app/components/PeopleIcon.tsx` (the shared mark), `src/app/view.ts` (the Lists page, a list's view and the Inbox, their
addresses and what they say), `src/app/TasksScreen.tsx`, `src/app/components/SideNav.tsx`,
`src/app/components/BottomNav.tsx`, `src/app/components/MorePage.tsx` (the Lists link on More),
`src/app/components/FolderIcon.tsx`,
`src/app/components/InboxIcon.tsx`, `src/app/components/PencilIcon.tsx`.
**Saved in:** `src/storage/listSchema.ts` and `src/storage/firestoreListRepository.ts` (one document
per list), with `listId` on the task itself; whom a list is shared with in
`src/storage/shareSchema.ts`, read and written across accounts by `src/storage/firestoreSharing.ts`
and routed by `src/storage/sharing.ts` (STORE-66, STORE-67); whether the sidebar's lists are folded in
`src/storage/localStorageSideNavRepository.ts` — see [Storage](storage.md).
**Tested in:** `src/core/list.test.ts` (nesting too), `src/app/view.test.ts` (a list's view gathering in the lists inside it), `src/app/components/TaskItem.test.tsx` (the task's menu),
`src/app/taskDrop.test.ts` (dropping a task on a list),
`src/app/components/ListPicker.test.tsx`,
`src/app/components/ListsPage.test.tsx`, `src/app/components/SideNav.test.tsx`,
`src/app/components/MorePage.test.tsx` (the Lists link),
`src/app/components/BottomNav.test.tsx` (Tasks staying marked, not More),
`src/app/useView.test.ts` (the address), `src/core/listSharing.test.ts`,
`src/app/useLists.test.ts`, `src/storage/sharing.test.ts`, `src/storage/shareSchema.test.ts`,
`src/storage/listRepository.test.ts`,
`src/storage/listSchema.test.ts`, `src/storage/sideNavSchema.test.ts`.
