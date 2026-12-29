# Views

Ways of looking at the tasks. A view is not somewhere a task is kept — every task is still one
record — but a question asked of all of them, answered fresh on every render. There are
**Today**, **Tomorrow**, **Week** and **Month**.

Somewhere a task *is* kept is a **list** — see [Lists](lists.md). The two are different things:
Today and Week are views, Work and Home are lists. This page kept the `LIST-` prefix its
requirements were written with, so older references to them still mean what they said.

- **LIST-1** The navigation carries **Today**, **Tomorrow**, **Week** and **Month**, in that
  order, above **Tasks**. Tasks is every live task; Today, Week and Month are the parts of it due
  today, this week and this month, Week and Month taking in whatever has no day at all as well
  (LIST-13), Today only once it is done today (LIST-5), and each taking in whatever was finished in
  it (LIST-4); Tomorrow is the part due tomorrow alone (LIST-22). Each tag has a view of
  its own as well — see [Tags](tags.md) — and so does each list and the Inbox, see
  [Lists](lists.md). The app opens on **Today**, unless the address names another view (UI-36). On
  a phone Today, Tomorrow, Week and Month share one tab of the bottom bar (UI-33).
- **LIST-27** An **inactive** task (TASK-76) is in none of **Today**, **Tomorrow**, **Week** or
  **Month**, done or not, whatever its day. It stays in Tasks, its list, its tags and its goal,
  faded (TASK-78), and making it active again brings it back into whichever of them its day says.

- **LIST-33** The tasks of any view can be **filtered by the Balance categories**, from a strip of
  chips above them — see [Balance](balance.md) (BAL-22 to BAL-26).

## Today

- **LIST-2** A task still to do is in Today when it is **due today or overdue**. A day missed does
  not let a one-off drop out of sight — it stays until it is done or moved, leading the tasks that
  must be done (LIST-28).
- **LIST-3** Repeating tasks are in on their days: a daily task every day, a weekly or monthly one
  on its day and, if it went undone, every day after until its week or month is over (DUE-30),
  among today's tasks and never as overdue (DUE-11) — or until it is done, or passed over, by skipping (RPT-34) or by taking back a tick made after the day (RPT-38), which
  moves it to its next day.
- **LIST-4** A done task is in Today when it was due today, whenever it was finished, and when it
  was **finished today**, whenever it was due — the day it was finished being today. So ticking
  something off does not make it vanish: an overdue task finished today stays, and one finished
  today ahead of a later day joins Today under **Done**, staying on its own day as well (LIST-24).
- **LIST-5** A task with **no day at all** — no date and no repeat rule — is **not in Today** while
  it is still to do: Today is the day's own work, and the backlog is kept out of it. It is in Week
  and Month (LIST-13, LIST-18) and Tasks, and giving it a day of today or earlier brings it into
  Today. Ticked off, the day it was finished is the only day it has, so one **done today** is in
  Today under **Done** (LIST-4) — as it counts in today's bar (PROG-5) — and gone from it tomorrow.
- **LIST-6** A task added in Today is **due today**, unless another day or a repeat rule is chosen
  for it before Enter. Today is the day Enter is pressed: a box or sheet left open past midnight
  adds to the new day, not to the one it was opened on.
- **LIST-7** Otherwise Today shows what Tasks shows: the same rows, the tasks still to do above the
  done (TASK-17), latest finished first (TASK-70) — in one run under **Done** (TASK-69), where Tasks
  divides them by when they were finished (TASK-56) — dragging the ones still to do to reorder
  (TASK-71) — which moves the task everywhere else too. Unlike Tasks it divides what is still to do
  into blocks (LIST-28) rather than under an **Overdue** heading (TASK-68), and it has the rail (UI-2),
  whose bars count every task rather than only today's.
- **LIST-8** An empty Today greets a fresh day and says to add a task. Once everything in it
  is done, it praises the day's work instead (TASK-50), and before that, once what must be done is
  (LIST-32).
- **LIST-9** Nothing moves at midnight. What is in Today follows from the day it is, so a page left
  open picks up the new day on its next render (PRIN-2).
- **LIST-21** Today can enter **Procrastination mode** — one open task in focus, the rest faded —
  see [Just one](just-one.md). While one is in focus the list has **no blocks** drawn over it, and
  none is folded: there is one thing to do.

### The blocks

A short list that has to be done is one that gets done, where one long list of everything is given up
on. So Today asks first for the few tasks that matter, and lets the rest wait.

- **LIST-28** The tasks still to do are divided into **three blocks**, each under its heading with how
  many it holds, in this order:
  - **Must do** — the overdue, those of high priority and those set for an hour, and whatever comes
    from the lists and tags chosen for it (LIST-30);
  - **Nice to do** — every other task for today;
  - **If there's energy left** — those of low priority, and whatever comes from the lists and tags
    chosen for it.

  A task is in **one** block. What must be done is asked first, so a low priority task that is overdue
  is in Must do, never out of sight. Which block it is in is worked out from the task and the rules as
  they stand, not kept on it: give it an hour and it moves up by itself. Inside a block tasks sort as
  everywhere (TASK-17) — the overdue, then high, normal and low priority, then the order they were put
  in — and a drag stays inside the block (TASK-41). An overdue task's date is red (DUE-10) without a
  heading of its own. A block with nothing in it is not drawn, and the done stay under **Done**. Today
  alone has blocks: Tomorrow, Week, Month and the lists are as they were. The progress bars are divided
  by the same three (PROG-18), and finishing Must do, then Nice to do, earns a case each (CHST-34).
- **LIST-29** **Nice to do** and **If there's energy left** fold away from their headings, which keep
  saying how many tasks are in them; **Must do** never folds. The last starts **folded**, so Today
  opens on what matters. What is folded is kept on this device (STORE-30). Going to a task in a folded
  block — from the activity log, a reminder, a nudge (TIME-20) — unfolds it. A task that moves into a
  folded block while its sheet is open keeps the sheet open, and is out of sight once it is closed.
- **LIST-30** What goes in which block is set on **Settings → Today's blocks** (UI-35), a card a block. For Must
  do there is a switch for each of **It is overdue**, **It has a high priority** and **It is set for a
  certain hour**, all on to begin with, and for If there's energy left one for **It has a low
  priority**, on as well. Both have the **lists** and the **tags** whose tasks go there, none to begin
  with, each picked from a panel and taken off with its ×, the tags in
  alphabetical order. A list takes in the lists inside it (LST-41). One true condition is enough. A list or a tag is in one block at most: choosing it for one
  takes it from the other. Nice to do has nothing to set, taking whatever is left. The rules are the
  account's, the same on every device (STORE-74). With **Lists** or **Tags** switched off (FEAT-3) its
  part of the page is gone and its rules are passed over, and both are back with it.
- **LIST-31** A tag **renamed** on the Tags page (TAG-24) stays chosen under its new name, and one
  **deleted** there is taken off. A list deleted is simply no longer among those chosen.
- **LIST-32** Once nothing in **Must do** is left open while other tasks still are, Today shows the
  praise banner (TASK-50) above them, saying that everything you must do today is done and the rest
  is optional: the block itself is gone by then, and only optional tasks would be left to look at.
  It takes **at least one task finished today**, from any block, so a day that starts with nothing in
  Must do is not praised before anything is done. It goes when a task that must be done turns up, and
  gives way to the praise for the whole day once nothing is open. Procrastination mode leaves it out,
  as it does the blocks (LIST-21).

## Tomorrow

- **LIST-22** Tomorrow is a look ahead at **tomorrow alone**, to plan it. A task still to do is in
  it when it is **due tomorrow**. Unlike Today, Week and Month it gathers nothing up: nothing
  overdue, which is still today's to do, and no task with no day at all, which Week shows
  (LIST-13).
- **LIST-23** Repeating tasks are in when their occurrence in play falls tomorrow — one skipped
  today (RPT-34), or one whose picked start day is tomorrow — and when one written since its rule
  last came round is first due tomorrow (LIST-11). A daily task is not: its occurrence in
  play is today's, and ticking it off in Tomorrow would do today's. As in Week, a repeat does not
  appear ahead of its day (LIST-11).
- **LIST-24** A task due tomorrow that is ticked off today, ahead of its day, stays in Tomorrow,
  under **Done**.
- **LIST-25** A task added in Tomorrow is **due tomorrow**, unless another day or a repeat rule is
  chosen for it before Enter.
- **LIST-26** Otherwise Tomorrow is the same list as Today (LIST-7): the same rows and rail, in one run
  with no blocks (LIST-28) — and no **Overdue** heading, nothing in it being late. An empty Tomorrow
  says nothing is due tomorrow yet; once everything in it is done ahead, it praises that. At midnight
  what was in it is in Today, and Tomorrow is the next day's, on its next render.

## Week

- **LIST-10** Week is Today stretched over this week, **Monday to Sunday** — the week the progress
  bars count (PROG-2). A task still to do is in it when it is **due by Sunday**, overdue included, so
  everything in Today is in Week too.
- **LIST-11** Repeating tasks are in on their occurrence in play, as in Today (LIST-3): a daily task
  every day, a Friday task from Friday. One done last week does not appear ahead of its day, last
  week's being the only occurrence there is to show; one **missed** last week is in from Monday, due
  on this week's day (DUE-30). A task written since its rule last came round has no
  such occurrence (DUE-11), and is in from the start when its first day falls this week: a Friday
  task written on a Wednesday is in Week that Wednesday, as it is already in the week's count
  (PROG-4).
- **LIST-12** A done task stays when it was due this week, whenever it was finished, and is in when
  it was finished this week, whenever it was due: an overdue one finished this week, and one
  finished ahead of a later week, which is in that week too.
- **LIST-13** A task with **no day at all** is in Week while it is still to do, alongside what is due
  this week: nothing asks for it on a particular day, so this week suits it as well as any other,
  and a task shown on no day is a task that never gets done. It sits among the rest still to do,
  never under **Overdue** (TASK-68), being late for nothing. Done, the day it was finished is the only
  day it has: it stays when it was **done this week**, and taking the tick back puts it back among
  the tasks still to do. Today leaves it out until it is done (LIST-5), so Week shows everything
  Today does and more.
- **LIST-14** A task added in Week is **due this Sunday**, the day the week closes, unless another
  day or a repeat rule is chosen for it before Enter.
- **LIST-15** Otherwise Week is the same list as Today (LIST-7): the same rows and rail, in one run with
  no blocks (LIST-28), the overdue on top under their **Overdue** heading (TASK-68). An empty Week says
  nothing is due this week yet; once everything in it is done, it praises the week.
- **LIST-16** Nothing moves at the turn of the week either: on Monday the list is the new week's on
  its next render.

## Month

- **LIST-17** Month is the same rule again over this calendar month, the one the progress bars count
  (PROG-2). A task still to do is in it when it is **due by the month's last day**, overdue included,
  so everything in Week is in Month too — bar the days of a week that run into next month.
- **LIST-18** Repeating tasks, done tasks and tasks with no day go as in Week (LIST-11 – LIST-13),
  over the month: a monthly task joins it on its day — or from the day it was written, where that
  came after its last day and its first falls this month, so a task for the 31st written on the 12th
  is in from the 12th — a done task stays when it was due this month
  or was finished this month, and one with no day is in while it is still to do and
  stays once it was done this month.
- **LIST-19** A task added in Month is **due on the month's last day**, unless another day or a
  repeat rule is chosen for it before Enter.
- **LIST-20** Otherwise Month is the same list as Today (LIST-7), says nothing is due this month yet
  when empty and praises the month once everything in it is done. On the 1st the list is the new
  month's on its next render.

---

**Where it lives:** `src/core/due.ts` (`isInPeriod`, `dueFirstOn`, `lastDayOf`, `isDueTomorrow`, `tomorrowDueDay`), `src/app/view.ts` (the
views, their names, what each says when empty, which tasks it shows and the day it gives new ones),
`src/app/TasksScreen.tsx`, `src/app/components/SideNav.tsx`, `src/app/components/BottomNav.tsx`.
Today's blocks: `src/core/todayBlocks.ts` (which task is in which, and the rules), `src/core/order.ts`
(`sortForDisplay`, block by block), `src/app/todayLabels.ts` (what they are called),
`src/app/useTodayRules.ts`, `src/app/components/TaskList.tsx` (the headings and the folding),
`src/app/components/TodaySettings.tsx` and `ListsPicker.tsx` (their page on Settings).
Procrastination mode on Today is [Just one](just-one.md).
**Tested in:** `src/core/due.test.ts`, `src/core/todayBlocks.test.ts`, `src/app/view.test.ts`, `src/app/useTodayRules.test.ts`,
`src/app/components/TaskList.test.tsx`, `src/app/components/TodaySettings.test.tsx`, `src/app/components/AddTaskForm.test.tsx`.
