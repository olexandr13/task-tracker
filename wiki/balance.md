# Balance

Ticking tasks off all day and never resting leaves nothing for the evening. **Balance** is a page
that shows where the logged time went, and how many tasks were completed, divided into **categories
the owner names** — Work, Chores, Rest, any number of them, called anything — so a day spent all on
one of them is seen as that. It shows the amounts and nothing else: no targets and no ratio to keep
to, only the imbalance, plainly.

A category is **bound to tags** the app already has. A task is put in a category the way it is put
anywhere else, by tagging it: a walk with the dog tagged `walk`, with `walk` bound to Rest, is rest —
its time and its completion both.
Time that was never a task — an evening's reading — can be **logged straight to a category** as well.

## The page

- **BAL-1** **Balance** is a page of its own, at `#/balance` (UI-36), with an entry in the sidebar
  under **Reflect**, above the Activity log and the Journal (UI-30, UI-83), and a row on Reflect's page (UI-83). It opens on the heading
  **Work–rest balance**, an **i** beside it (UI-73) saying what the page is for and how categories
  work; then the period (BAL-2); then two cards, **Time spent** (BAL-3 to BAL-6, BAL-13, BAL-16)
  and **Tasks completed** (BAL-17 to BAL-19), side by side on a wide screen and the tasks under the
  time on a narrow one; then the categories themselves, made and
  changed in place (BAL-7 to BAL-10) and dragged into order (BAL-20), each taking time logged straight
  to it (BAL-14, BAL-15) or timed on it (BAL-21). It has no box for adding a task and no Plus: it is not a list
  of tasks.
- **BAL-2** Both cards are shown for **Today**, **Week** or **Month**, chosen with three segments
  over them, so the time spent and the tasks completed are always of the same period — the same
  periods as the progress bars (PROG-1): today from local midnight, the week Monday to Sunday, and
  the calendar month. The page opens on **Today** every time, since whether there has been any rest
  yet today is the question it is mostly asked; which one was chosen is not kept.

## What counts

- **BAL-3** Every **session** logged on a task (TIME-3) counts in the period it was **logged in**,
  to the second (TIME-22), whether or not the task has a time goal. A session logged by hand counts
  when it was logged, not over the time before it. Time on a task **in the trash** still counts,
  until the task is purged. Under a repeating task, the sessions of occurrences gone by still count
  where they fell, though they no longer count toward the task's goal (TIME-7): they are kept for
  thirty days, and never less than the calendar month, so the month on this page is always whole
  (TIME-8). Such a session is not listed in the clock's panel, so it cannot be taken back there; it
  drops out of the history by itself once old enough. Dropping a task's rule lets go of them early
  (TIME-8). A timer still running counts once it is stopped and logged (TIME-15, BAL-21). Time logged on a
  task finished before last week and this month counts once that task is loaded (STORE-55).
- **BAL-4** A task's time is **divided evenly** between the categories its tags are bound to. A
  30-minute walk to the office tagged `job` and `walk` counts 15 minutes toward Work and 15 toward
  Rest; a task bound to one category through two of its tags counts once. So the pieces always add
  up to the total, and every second is counted once.
- **BAL-5** Time on a task none of whose tags is bound to a category — or with no tags at all — is
  **Other**, the last piece of the chart, shown only when there is time in it. The **total** is
  every second logged in the period: the categories and Other added up — time logged straight to a
  category (BAL-14) among it.

## On screen

- **BAL-6** The time spent is **one chart**: the total, large, and under it a single bar divided
  into a piece per category with time in the period, in the order the categories are listed (BAL-20),
  then Other. A piece's length is its time; its **share** in whole percent is written inside it when the
  piece is big enough to hold it (12% and up). Under the bar a **legend** names every piece — a
  swatch, its name, its time and its share — so the colours are never the only way to tell them
  apart. Shares add up to exactly 100: each is rounded down, and the points left over go to the
  largest remainders. Each category has a **colour of its own**, the same wherever it is drawn and
  whatever period is shown, given by its place in the order the categories were made — renaming or
  moving one (BAL-20) leaves its colour alone, deleting one moves the colours of those made after it up one — and Other
  is grey. The eight colours are chosen so neighbouring pieces stay apart for colour-blind eyes too.
  **Pressing a piece in the legend picks it out**: the other pieces fade, in this chart and the
  day-by-day one (BAL-13), until it is pressed again; pointing at a piece or a legend row, or
  focusing the row, picks it out for as long as it is pointed at. What is picked out stays across a
  change of period. A piece pressed also lists the sessions behind it (BAL-16). Time spelled out is in whole minutes, `<1m` for less than one. A screen reader
  hears the bar as one sentence: the period, the total, and each piece with its time and share. With
  nothing logged in the period the chart gives way to **No time logged today.** (this week, this
  month). With no categories yet the whole bar is Other, and the page says to add one below.

- **BAL-16** **Pressing a piece in the legend** (BAL-6) lists the **sessions behind it** at the foot
  of the time spent, under the charts, headed `Time logged to Rest this week` beside its swatch; the
  page never opens on it, and pointing at a piece lists nothing — only a press does, and pressing
  the piece again puts the list away. It lists every session that counts toward the piece in the
  period (BAL-3, BAL-14), the **latest first**: the task it was logged on — a task in the trash among
  them — or **Logged to the category** for one logged straight to it, by hand or by its timer; when it was logged,
  its time today and its date and time before that; its comment under that when it has one; and the
  time it counts here. A session **divided between categories** (BAL-4) counts its share, and says
  what it was split with beside when it was logged: `30m split with Rest`. So the list adds up to
  the piece. **Other** lists the sessions on tasks bound to no category. Changing the period lists
  that period's sessions while the piece is still pressed and has time in it. The list is only to
  read: a session is changed or taken back where it was logged (TIME-4, TIME-24, BAL-15). A long list scrolls inside its
  own box.

## Tasks completed

- **BAL-17** Beside the time spent, a second card, **Tasks completed**, counts the tasks completed in
  the period and divides them between the categories the way time is (BAL-4, BAL-5): a completion
  counts **one**, split evenly between the categories its task's tags are bound to — a walk to the
  office tagged `job` and `walk` counts 0.5 toward Work and 0.5 toward Rest — and Other when bound
  to none. A task that happens once counts once, on the day it was ticked off; a **repeating task
  counts once for every day it was done on** in the period (RPT-27), so a daily walk done all week
  counts seven, where the progress bars count it once (PROG-3). A task still to do counts nothing,
  however much time it has. A task in the **trash** still counts, until it is purged, as its time
  does (BAL-3). Time logged straight to a category (BAL-14) is no task and counts nothing here. It
  is drawn as the time spent is (BAL-6) — the total, large, as `5 tasks`; one bar; a legend naming
  every piece with its count and share, in the same colours; a piece pressed or pointed at picked
  out in this card's charts — and a count is written whole, or to a tenth where a split leaves a
  part: `1.5`, `0.3`. With nothing completed in the period the card says **No tasks completed
  today.** (this week, this month).
- **BAL-18** On **Week** and **Month** the tasks are drawn **day by day** under the legend as the
  time is (BAL-13): a column a day, divided between the categories, against two gridlines in round,
  even counts — the top one the first of 2, 4, 6, 8, 10, 12, 16, 20, 30, 40, 60, 80 and 100 the
  busiest day fits under — and pointing at or pressing a day says how its tasks divided:
  `Tue, Sep 15 · 3 tasks`, then each piece with its count, or that nothing was completed.
- **BAL-19** **Pressing a piece in the tasks legend** lists the **tasks completed** behind it at the
  foot of the card, headed `Tasks completed in Rest this week` beside its swatch, as the sessions
  behind a piece of time are (BAL-16): the latest day first, each task with the day it was
  completed — **Today**, or `Tue, Sep 15` — and the part of it counted here. A task split between
  categories counts its share and says what it was split with: `Today · split with Work`. A
  repeating task done on three days is listed three times. Pressing the piece again puts the list
  away. The list is only to read: a task is ticked off or reopened in its list. A long list scrolls
  inside its own box.

## Categories

- **BAL-7** A box at the head of the categories, **Add a category**, makes one on Enter or its
  **Add** button, bound to no tag yet; the box empties and stays for the next. A name is anything on
  one line of up to 40 characters, its spaces squeezed. A name another category has already,
  whatever its case, makes nothing: the box says so and keeps what was typed. **Add** with nothing
  typed says to type a name first rather than being dimmed. There can be **at most eight**
  categories, one for each colour the chart has (BAL-6): a ninth is refused the same way, saying so.
  The categories are listed in the order they were dragged into (BAL-20), a new one at the end.
- **BAL-8** Beside each category a pencil **renames it in place**, as a tag is renamed (TAG-24): the
  name turns into a box with the caret in it, and Enter or leaving the box renames it. Escape, or the
  name unchanged, leaves it as it was. A name another category has is refused, and the row says so
  and keeps what was typed.
- **BAL-9** Under its name each category shows the tags bound to it, as `#walk` chips, each with an
  **×** that unbinds it — or **No tags bound yet.** Its **tag button** opens the same panel a task's
  does (TAG-7): every tag there is, the bound ones ticked, a click binding or unbinding one, and a
  name typed and Entered binding it, making the tag first if there is none of that name. A tag made
  this way is kept (TAG-6), so it is there to give a task. A tag is bound once, spelled as it is
  spelled everywhere else (TAG-4), and the chips are in alphabetical order.
- **BAL-10** The **×** at a category's end deletes it, with the few seconds' **Undo** a deleted
  task has (UI-38), naming it: `Deleted the category “Rest”`. The tags and the time logged on tasks
  stay as they were; only the division into it goes. Time logged **straight to it** (BAL-14) was
  the category's own, and goes with it; **Undo** brings it back with the category.
- **BAL-11** A tag **renamed** on the Tags page (TAG-24) stays bound to its categories under the new
  name; a tag **deleted** (TAG-22) is unbound from every category. A category bound to both a tag
  and the name it is renamed to is left with it once.
- **BAL-12** The categories are the **account's**, kept as records of their own (STORE-50): every
  device signed in shows the same ones, a guest's are kept in the browser and moved in on signing in
  (STORE-38), and they are in the backup (BAK-2, BAK-17) — with the time logged straight to them
  (BAL-14).

- **BAL-20** The categories are **dragged into any order**; with two or more, a line over them says so:
  `Drag a category by its name to move it.` With a mouse a category moves once it has been dragged a
  few pixels, with a finger after holding its name a moment, so a swipe still scrolls. A **grip** in
  the margin to the name's left shows when the pointer is over the category, and is where the
  keyboard reaches it: Space or Enter picks it up, the arrow keys move it, Space or Enter drops it
  and Escape puts it back, a screen reader hearing its name and its place — `position 2 of 5`. The
  charts and their legends go by the same order (BAL-6), each category keeping its colour. The order
  is the **account's**, every device showing the same; categories made before there was an order keep
  the order they were made in.

## Filtering the tasks

- **BAL-22** Every page of tasks — Today, Tomorrow, Week, Month, Tasks, the Inbox, a list's, a tag's
  and a goal's — and **Habits** has a **strip of the categories** over the tasks, under the add box: a
  chip each, with the category's colour (BAL-6), in the order they are listed (BAL-20), then **Other**
  for the tasks in no category (BAL-5). **Pressing a chip** shows only the tasks in it, in place of
  any chosen before; pressing it again takes it off. With **Shift** or **Cmd/Ctrl** held, a press adds
  a chip to those chosen or takes it off, and the tasks in **any** of them are shown; a plain press on
  one of several leaves only that one. A phone, with no such keys, chooses one at a time. **Show all**,
  at the end while something is chosen, takes them all off. A task in two categories (BAL-4) is under both. A
  category with no tag bound has no chip, having no tasks to show, and with no such category there is
  no strip. More chips than fit scroll sideways. The choice is **one for all these pages**, so going
  from Today to Week keeps it, and it is not saved: opening or reloading the app shows every task. A
  category deleted, or left with no tag, is let go of.
- **BAL-23** The filter changes only **which tasks are listed**. The blocks, headings, order and
  dragging are as without it, over the tasks shown, and so is Habits' count of today's (HAB-41). The progress bars, the counts beside lists and a goal's
  progress still count every task. While it keeps something out, an empty list says there is nothing
  in the chosen categories and how to see the rest, and neither praise is shown — for everything done
  (TASK-50) or for what must be done (LIST-32) — since tasks still to do may be among the hidden.
- **BAL-24** A task **added** while one category is chosen, and that category has **one tag**, gets
  the tag, so it goes where you are looking; the add sheet shows it, to be taken off. With several
  categories or tags to pick from none is guessed. A task added that the filter would hide turns the
  filter **off**, so it is seen.
- **BAL-25** **Going to a task** from elsewhere — a reminder, a nudge, the running timer (TIME-20) —
  turns the filter off when it hides the task. While **Procrastination mode** is on (JUST-1), Today has
  no filter: the mode picks from all of it. A task whose tags are changed out of the chosen
  categories leaves the list at once, as it leaves a tag's.
- **BAL-26** A category with **no tasks on the page open**, done ones counted, has its chip **dimmed**;
  it can still be pressed, and pointing at it says `No tasks here`. **Other** with none is **left out**
  of the strip. One that is chosen is neither dimmed nor left out, so it can be taken off. On Habits
  it is the habits that are counted.

## Logged straight to a category

- **BAL-14** Time that was not spent on a task can be **logged straight to a category**, with no task
  or tag behind it. Each category has a **Log time** button, with a clock, beside its pencil; it opens
  a panel named `Log time to Rest`, laid out as a task's clock is (TIME-3, TIME-23): **+5m**,
  **+15m**, **+30m** and **+1h** log at a click; any other length is typed into the box under them,
  read as a task's is (TIME-11) — `45`, `1h 20m`, `1:30` — and logged with Enter or **Log**; and the
  **comment** box under them, `Add a comment (optional)`, says what the time went on, and goes with
  the next session logged from the panel, after which it is empty again. A length is a whole number
  of minutes from 1 minute to 24 hours, and one that cannot be read marks its box and says what
  would do, logging nothing. A comment is one line of at most 200 characters; spaces alone are none.
  The panel stays open after logging, so the new session is in view. A session counts toward **its
  category whole** — never divided, never Other — in the period it was logged in, on the chart and
  day by day, as a task's session does (BAL-3, BAL-13). Nothing about tasks, tags or how their time
  divides (BAL-3 to BAL-5) changes for it.
- **BAL-15** Under the boxes the panel lists what was logged straight to the category, under
  **Logged here**, the **latest first**: each with when it was logged — its time today, its date and
  time before that — its comment under that when it has one, and its length. The **pencil** beside
  one changes its length and comment in place, as a task's session is changed (TIME-24), and the
  **×** after it takes it back (UI-38), for a session logged by mistake. Sessions are kept as long as a task's history
  is, thirty days and never less than the calendar month (TIME-8), so every period the page shows
  is whole; older ones drop out the next time time is logged to the category. A long list scrolls
  inside the panel.

- **BAL-21** A **timer** can run on a category, for time with no task behind it. The **play button**
  beside **Log time** starts it at one press, counting up from zero; while it runs the button is a red
  **Stop**, and **Log time** gives way to the live clock, pulsing. Its panel has the timer too, as a
  task's has (TIME-15): **Start timer**, or the live clock with **Stop**. Stop logs the time that
  passed straight to the category, to the second (TIME-22), as one session (BAL-14) — with the comment
  typed in the panel when it is open — and it is listed, changed and taken back like any other
  (BAL-15). Under a second logs nothing. It is the **same one timer** a task has (TIME-16): starting
  it on a category stops and logs the one running on a task or on another category, and the other way
  round. Like a task's it is kept on this device and lasts through a refresh (TIME-17), and while it
  runs the chip at the foot of the screen names the category, with the live clock and **Stop**
  (TIME-18); a tap on the chip's name goes to Balance, with the category in view and its panel open.
  A category has no goal, so nothing is said at any length. Deleting a category its timer is running
  on stops and logs the run first, so **Undo** (BAL-10) brings the category back with it.

## Day by day

- **BAL-13** On **Week** and **Month**, under the legend, the period is drawn **day by day**: a
  column for each day — Monday to Sunday, or every day of the month, days with nothing logged
  included — divided between the categories as the bar is (BAL-4, BAL-6), in the same colours, so a
  day with no rest in it stands out. The columns stand against two gridlines in round hours, the top
  one the first of 1, 2, 3, 4, 6, 8, 12, 16 and 24 hours the busiest day fits under, labelled
  (`6h`, `3h`). Under them each day of a week is named (`Mon`); a month names the 1st, 8th, 15th,
  22nd and 29th, so the numbers never crowd; today's name is marked. **Pointing at a day**, or
  focusing it, says how its time divided in the line above the columns — `Tue, Sep 15 · 6h 15m`, then
  each piece with its swatch and time, or that nothing was logged — and **pressing it** keeps it
  said until it is pressed again or another is. A screen reader hears the same for each day. Today
  has no such chart: it is a single day. Nothing logged in the period draws neither chart.

---

**Where it lives:** `src/core/balance.ts` (categories, binding, following a tag renamed or deleted,
their order, filtering tasks by them, time logged straight to a category and changing it, the totals of time and of tasks completed, and
what is behind a piece), `src/core/timeLog.ts` (how long sessions are
kept, and a session as logged), `src/app/useCategories.ts`, `src/app/components/BalancePage.tsx`,
`src/app/components/CategoryFilter.tsx` (the strip over the tasks), `src/app/components/PeriodChoice.tsx` (the period, shared with [Areas of life](areas.md)),
`src/app/components/CategoryTimePicker.tsx` (logging straight to a category, and its timer),
`src/app/useTaskTimer.ts`, `src/app/timerRun.ts` and `src/app/components/TimerControl.tsx` (the timer, shared with
[Time goals](time-goals.md)) and
`src/app/components/TimeLogFields.tsx` (its boxes and list), `src/app/components/BalanceSessionList.tsx` (the sessions behind a piece),
`src/app/components/BalanceCompletionList.tsx` (the tasks behind a piece), `src/app/components/SplitChart.tsx` (the bar and its
legend) and `src/app/components/DayColumnsChart.tsx` (day by day) — both shared with the
[Activity log](activity-log.md) — `src/app/balancePieces.ts` and `src/app/chartPieces.ts` (what each
chart is divided into), `src/app/chartColors.ts` (the colours), `src/app/components/BalanceIcon.tsx`,
`src/app/balanceLabels.ts` and `src/app/chartLabels.ts` (wording, and what each chart measures), `src/app/TasksScreen.tsx` (the page, and tags followed through), `src/app/view.ts`,
`src/app/components/SideNav.tsx`, `src/app/components/ReflectPage.tsx`, `src/app/useUndoToast.ts`;
saving: [Storage](storage.md).
**Tested in:** `src/core/balance.test.ts`, `src/core/timeLog.test.ts` (the history kept),
`src/app/useCategories.test.ts`, `src/app/components/BalancePage.test.tsx`, `src/app/components/CategoryFilter.test.tsx`, `src/app/chartLabels.test.ts`,
`src/app/components/UndoToast.test.tsx`, `src/storage/categorySchema.test.ts`,
`src/storage/localCategoryRepository.test.ts`, `src/app/components/ReflectPage.test.tsx`,
`src/app/components/SideNav.test.tsx`, `src/app/components/BottomNav.test.tsx`, `src/app/view.test.ts`,
`src/app/useView.test.ts`.
