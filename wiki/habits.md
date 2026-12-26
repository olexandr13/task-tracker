# Habits

A task that repeats every day is a habit, and the Habits page is its record: whether today is
done, how the streak stands, and every day behind it. A habit is not a separate kind of record.
It is the task itself, read over time from the days it was done on (RPT-27).

## What a habit is

- **HAB-1** A habit is a task whose rule comes round **every day**: a daily rule, or a weekly rule
  with all seven days, which reads "Daily" anyway (RPT-25). A task that skips a day, a monthly
  task and a one-off are not habits.
- **HAB-2** The page lists every habit not in the trash, **in the order of the task list**. Under
  the cards a line says they are the tasks that repeat every day. Ticking one off does not move
  it, and the order can be changed from here (HAB-27).
- **HAB-3** With no habits, the page says a task given a daily repeat is tracked there.
- **HAB-41** Above the cards a line says **how many habits are done today, out of those today
  asks of**: `3/7 done today`, the count turning green once every one is done. A habit **resting**
  today (HAB-31) asked nothing of the day, and neither did one whose rule starts later (HAB-12), so
  neither is in the count — unless it was done anyway, which counts as done. An **inactive** habit
  (TASK-76) is in neither count, done or not, and its card is faded (TASK-78). While today asks nothing of
  any habit the line is not there. A screen reader hears it as `3 of 7 habits done today`. With the cards
  filtered by category (BAL-22), the count is of the habits shown.

## A habit's card

- **HAB-4** Each habit has a box to tick **today** off, and to take today back. It is the task's
  own box (UI-47), so it does the same as ticking the task off in a list — and refuses the same,
  where the habit has a checklist with a part still to do today (CHK-11, CHK-31). The lists show
  the change. A habit with a time goal has no clock on its card; its box still
  invites a tick once today's time is in (TIME-13).
- **HAB-5** **Current streak**: the days in a row it was done, counting back from today. While
  today is still to do, the count starts from yesterday instead: today is still in play until it
  is over, so it breaks nothing yet. A day that went by without it ends the streak; a day
  **skipped** (HAB-31) neither adds to it nor ends it — the streak runs on across a rest, whether a
  rest or points paid for it (HAB-40). The flame beside the count is
  lit while there is a streak.
- **HAB-6** **Best streak**: the longest run of days in a row it was ever done, skipped days
  bridged the same way (HAB-31, HAB-40).
- **HAB-8** **Last 7 days**, **last 30 days** and **last year** (the last 365 days): a percentage,
  with the days behind it (`25/30`). The days that count are every day since the habit started,
  and any day it was done on before that (HAB-12), less any day skipped (HAB-31), which asked
  nothing of it. Today counts only once it is done. The percentage is rounded down, so 100% only ever means every day was kept. A
  habit with no record yet shows a dash.
- **HAB-9** Below the numbers is a grid of days: a column per week, Monday to Sunday, with this
  week on the right. Every other row names its weekday, and a month's name sits over the week that
  holds its first Monday. As many weeks show as the card has room for, up to a year. A phone shows
  about four months.
- **HAB-10** A day in the grid is **done** (green), **missed** (a darker gap), **skipped** (a soft
  yellow, the same shade the day's box turns when a rest is marked in it, HAB-31), **not tracked**
  (pale, before the habit started) or **today still to do** (a lighter outlined square). A rest is
  yellow rather than plain so it is told apart from a miss and from a day before the habit began,
  without being read as an alarm the way red would. Days after today are left empty. A legend at the bottom of the page names the shades, and only while any
  habit's card is open (HAB-21) — a folded card shows no grid, only its last week (HAB-21), whose
  green reads without one.
  A day can be clicked (on a folded card: that a habit is tapped to see its days, HAB-21). Pointing at a day shows its date and what it was: `Wed, Sep 16 · Done`.
- **HAB-11** A screen reader hears the numbers as text, and the grid as a group of day buttons,
  named for how many days of the year shown were done. Each day is heard by its date and what it
  was, and as pressed when it was done.

## The record

- **HAB-12** A day can only be **missed once the habit has started**. From the day it starts — the
  day picked for its rule (DUE-18), or the day the task was written when none was — a day
  with no tick is a miss. That day can be picked only until it has gone by (DUE-27): a later start
  on a habit already running would turn its misses back into days nothing was asked of. Before that nothing was asked of it, so an unticked day is **not
  tracked**. A day marked done before the habit started still counts as done, and the days
  around it stay not tracked (HAB-16). This is the same reading a repeating task's due days get
  (DUE-11). A task that was a one-off, or repeated another way, before it became daily counts its
  misses from its start all the same. So does a task saved before history was kept (STORE-6),
  whose history starts at its last completion.
- **HAB-13** A day recorded twice counts once, and a day after today does not count at all, so a
  device whose clock runs ahead cannot put a habit ahead of itself.
- **HAB-14** Nothing is stored for a habit beyond the task's own history, and nothing runs at
  midnight. A page left open picks up the new day on its next render (PRIN-2).
- **HAB-15** The page has no rail. The streaks already are the progress, and the three bars count
  tasks, not habits (UI-2).

## Changing a day

- **HAB-16** Clicking a day in the grid marks it **done**, or takes it back if it was. Any day up to
  today can be changed, so a day that was kept but never ticked can still be recorded, and one ticked
  by mistake taken back. Clicking it again undoes the change. A skipped day (HAB-31) clicked is
  done after all, done winning (RPT-36); taking that tick back leaves it skipped again.
- **HAB-17** Today in the grid is the same as the box on the card (HAB-4): the task is ticked off or
  reopened — so today is refused while the checklist has a part to do (CHK-11), and the way to mark it
  is to tick the parts first and then the day. Ticking the parts alone marks nothing (CHK-9), and
  taking the day back leaves them ticked (CHK-12). An earlier day is only the history, and is marked
  whatever the checklist says: the list speaks for the occurrence in play, not for a day gone by.
- **HAB-18** A day after today cannot be marked. It is not a button at all.
- **HAB-19** On the keyboard the grid is **one stop for Tab**, landing on today, or on the day last
  moved to while the grid had focus. Left and right move a week, to the same weekday. Up and down
  move a day within the week. Enter or Space marks the day. Moving stops at the edges: at the
  oldest week the card has room to show, at Monday and Sunday, and at today.
- **HAB-20** Changing an earlier day changes the habit's history, and its completion time only
  where that time has to follow: it stays the **latest** day the habit was done. That way the week
  and month bars (PROG-6) count what the history says. A day marked later than the last completion
  becomes the completion, stamped at the start of that day. Taking back the day of the last
  completion falls back to the latest day before it, or to no completion if none is left.

## The record

- **HAB-21** A card starts **folded**, unless Show habit details by default is on (HAB-23): the box
  for today (HAB-4), the title, a ⋮ to edit the task (HAB-25) and a chevron. The title has the
  card's width to itself and **wraps rather than being cut off**. Under it a second line gives the
  **current streak** as a flame and days (`6 days`) and the **last 7 days** as a small square each,
  today on the right, in the grid's shades (HAB-10); a screen reader hears them as `Last 7 days: done
  on 5 days`. While rests are limited, the same line ends with how many the habit has, `2 rests`
  (HAB-39). The streak keeps the **same width whatever it says**, so every card's week starts in
  the same place down the page rather than after its own `1 day` or `12 days`; a streak past a
  year's days pushes its own week along instead of being cut off. **Tapping the card** — anywhere
  on it but the box and the ⋮ — unfolds the numbers
  (HAB-5 to HAB-8, and the rests while they are limited, HAB-39) and the grid (HAB-9) beneath it, and tapping it again folds them away. The
  chevron points down while folded and up while open. The ⋮ and the chevron sit **level with the
  title**, so they stay put when the card unfolds. Open, the second line goes, as
  the numbers and the grid below already give it. A list of year-long grids is a long way
  to scroll for a box to tick, and ticking is what the page is visited for.
- **HAB-22** Ticking the box never unfolds a card, and neither does opening the edit sheet (HAB-25).
  Each card folds on its own, so opening one never moves one being reached for, and a card starts
  in the default again when the page is next opened. A screen reader hears the fold as a button
  named for its habit (`Record of "stretch"`), reporting whether it is open.
- **HAB-23** How the cards start is set on **Settings**, under the **Habits** switch in Features,
  folded there until its arrow is pressed (FEAT-10):
  the switch **Show habit details by default**, its name alone with no picture beside it and no line
  under it saying what it does. Under it is **Limit rests** (HAB-36). On, each card starts open, showing its numbers and grid (HAB-21); off, every card starts
  folded, which is how it begins. The choice is kept on this device (STORE-36), and Habits is drawn
  to it when next opened, every card in the default again; a card opened or folded by hand does not
  outlive a change of the switch. Habits itself has no View button, on a wide screen or a phone:
  the add box stands alone (HAB-24), and nothing is at the foot of the cards.
- **HAB-24** On a wide screen the Habits page has the add box, starting on a **daily** rule, so a habit
  can be made there. Its hint reads **Add habit**. Enter adds it unless another rule is chosen first. After
  adding, the box is daily again. A phone has no box (UI-54), and adds a habit from the Plus alone.
  The Plus — and pressing **H** from anywhere (UI-56) — opens the
  same detailed sheet as elsewhere (TASK-66), also starting daily and named for a habit. From a page
  that is not Habits, **H** opens Habits first, then the sheet. While a warm-up is on, the page says
  at its head how many habits may be taken on yet, and one past that allowance is held back — from
  this box, the sheet and anywhere else a habit is made ([Warm-up](warm-up.md)).
- **HAB-25** Each habit has a **⋮** on its line that opens the same sheet a phone uses for a task
  (UI-48): title, schedule, list, tags, checklist, description, reward, priority, duplicate, skip
  (HAB-31) and delete. Editing stays on Habits; a change that stops the task being a habit (HAB-1) takes it off
  the page. Closing the sheet, or deleting the task from it, puts the card away again. A screen
  reader hears the ⋮ as `Edit "stretch"`. A right-click on the card opens the sheet too; a phone's
  own long press does not, a finger held on a card being one picking it up (HAB-29).
- **HAB-26** Escape closes that sheet (UI-9, UI-10), **including while the title is being edited**:
  the edit is dropped as it is anywhere else (TASK-9) and the sheet goes in the same press. The box
  looks much like the title it replaces, so dropping the edit alone would read as nothing having
  happened.

## Moving

- **HAB-27** Habits are put in a new order by **dragging their cards**, the same way rows are
  dragged (TASK-37 to TASK-40): a card is picked up anywhere on it with a pointer, or from the
  **grip** in the margin to its left, which shows on hover and where the keyboard reaches it. The
  habit's title rides with the pointer and the card stays where it was, faded, showing where it
  will land. From the keyboard the grip picks a card up with Space or Enter, the arrow keys move
  it, Space or Enter drops it and Escape puts it back.
- **HAB-28** A habit **moves among every other habit**, whether or not today is ticked off: the
  page is one flat list (HAB-2), not the bands a task view draws (TASK-41). The order it lands in
  is the **task list's own**, so a habit moved here moves in every view that shows it, and a habit
  moved in a view moves here. Nothing is stored for the order beyond the task's `order` (TASK-43),
  so no move counts towards any period's bar.
- **HAB-29** A card can also be dropped on a **list in the sidebar** to file its habit there
  (LST-25), as a row can — the page has the same sidebar. Tapping a card to unfold it (HAB-21),
  ticking it off and opening its sheet all still work: a pointer has to move a few pixels, or a
  finger to hold for a moment, before a card is picked up at all (TASK-39), and letting go never
  unfolds the card. The grip is outside the line that folds, so it only ever carries the card.
- **HAB-30** A habit written in the add box or the sheet goes at the end of the task list, as any
  new task does (TASK-17), and so **joins the habits at the end**. A task **given a daily rule**,
  which is what makes it a habit (HAB-1), **keeps the place it had** among the tasks (RPT-12): the
  list does not move it while it is being changed. On this page it sits among the habits where
  that place falls (HAB-28), and a drag moves it from there.

## Skipping a day

- **HAB-31** A habit's sheet (HAB-25) carries a **Skip** in the row at its foot, between
  **Duplicate** and **Delete**, while today is still to do. Pressing it passes today over
  (RPT-34): the habit is due tomorrow, leaves Today, and records nothing — and today reads as
  **skipped** on the card and in the grid rather than as missed. The card's **box** turns a soft
  yellow with the skip's mark in it instead of a tick, as does the box at the head of the
  sheet and on the task's row; the grid draws the day in the same soft yellow (HAB-10), a square
  that size having no room for a mark. A screen reader hears `Mark "stretch" as done today: skipped
  today`, and ticking it does today after all. A rest is not a miss: the streak
  runs on across it (HAB-5, HAB-6) and it is left out of the days the rates count (HAB-8). For the
  rest of the day the button reads **Skipped**, pressed, and pressing it again takes the skip back,
  so today is in play once more; ticking the box while today is skipped does it after all, done
  winning (RPT-36). Once today is done the sheet offers no skip. While rests are limited (HAB-36),
  pressing **Skip** spends one of the habit's rests instead of points, and taking the skip back gives
  it back; with none left it costs points (HAB-40). The same skip is on the sheet's
  schedule (DUE-9), and a day skipped there — or on the task's row elsewhere — reads the same way.
  A screen reader hears the button as `Skip "stretch"` — `Skip "stretch". It costs 6 points` where
  the skip costs points, `Skip "stretch". It uses 1 of 2 rests` where it spends a rest (HAB-35) — and as pressed, `Skipped "stretch" today`, while today is skipped. Every task's sheet has the button while its occurrence can be skipped
  (RPT-34), a habit's being the one whose page reads the rest. A habit's schedule panel and menu
  have the same skip in their Date row, and the same pressed **Skipped** while today is a rest —
  which is all that row holds once the habit has begun (DUE-27).
- **HAB-32** **A habit rests today and no further.** While today is a rest, nothing offers to skip
  it again: the sheet's schedule (DUE-9) and the task's menu (DUE-14) drop **Skip occurrence** for
  as long as the rest stands, the way they do for a task already done (RPT-34). A habit's rule comes
  round every day, so another skip would pass over **tomorrow** — storing a rest for a day nobody has
  reached yet, which would then arrive asking nothing of the habit, counting for nothing, and never
  having been passed over on purpose. This is the one place a habit parts from RPT-35, where a rule
  with gaps in it does have a further occurrence to pass over. The way back from a rest is the
  pressed **Skipped**, at the sheet's foot and in the Date row of its panel and menu (HAB-31), not
  picking today again: on a habit that has begun, a day picked would start it afresh (DUE-27). A
  habit whose rule has yet to start (DUE-18) offers no skip either — nothing is asked of it today to
  rest from.
- **HAB-33** **A habit keeps no rest for a day still to come.** Before HAB-32, skipping a habit again
  stored a rest for tomorrow, and the day after on the next press. A phone left open on an older
  version could still do it. A weekly task skipped ahead and then made daily carries its skips over
  too. Such a rest stays out of sight until its day: the grid draws nothing after today, and a day
  ticked anyway reads as done (RPT-36). The first day left unticked would show it as a rest nobody
  took. So whenever the tasks arrive (on load, or changed elsewhere) a habit's rests after today
  are dropped and saved back, the way expired tasks are (STORE-10). Giving a task a daily rule drops
  them as well. Rests for today and earlier stay as they are. A task that is not a habit keeps
  every skip, since its rule has further occurrences to pass over (RPT-35). "Today" means this
  device's today (PRIN-1).

## What a skip costs

- **HAB-34** **Skipping a habit costs twice its reward.** Passing today over (HAB-31) takes **2 × the
  habit's reward** off the balance: a habit worth 3 points costs 6 to skip. A rest is allowed, but
  beyond the few a habit earns while rests are limited (HAB-36, HAB-37), which pay for a skip
  instead, it is not free. Free, skipping would be the cheap way to clear Today (RWD-25); at only
  the day's worth it would lose nothing next to a miss. A habit with no reward costs nothing to
  skip, and neither does skipping a task that is not a habit (RPT-34).
  - It is taken at the reward the habit has when it is skipped, **whatever the balance**, which can
    go below zero (RWD-17). Changing the reward, renaming, deleting or purging the habit leaves what
    was taken as it is (RWD-13), and a change of rule takes and gives back nothing (RWD-12).
  - **Taking the skip back gives the points back** — the pressed **Skipped** (HAB-31), or Undo on
    the toast (HAB-35) — and so does **doing the day after all** (RPT-36), which earns the reward as
    well. While rests are limited, so does a rest coming to pay for a skip that cost points: an
    earlier skip done after all on the grid frees its rest for the next one. Taking that tick back makes the day a rest again, and it costs again. A day gone by works
    the same way on the grid (HAB-16): marked done, a skipped day gives back what it cost; unmarked,
    it costs again, counted on that day. What is given back is what was taken, whatever the reward
    is now (RWD-11).
  - As with a completion, the device that makes the skip records what it cost (STORE-25); a skip
    arriving from another device was charged there. Rewards switched off, a skip still costs, as a
    completion still earns (FEAT-5), but nothing on screen says so (FEAT-3). A skip made before
    skipping had a cost cost nothing, and is left so.
- **HAB-35** **The cost is said before and after.** Before: the sheet's **Skip** (HAB-31) has the
  cost beside its name, in red — `Skip −6` — and its tooltip says where it moves the habit and what
  it costs: `Skip to Sep 17 · It costs 6 points`. The **Skip occurrence** in the schedule panel and
  the row's menu says the same in its tooltip. After: a toast says `Skipped “stretch” and lost
  6 points`, with **Undo**, which takes the skip back and the points with it. On the rewards pages
  the points are a row of **History** on the spent side, `Skipped “stretch”` and `−6` (RWD-38), and
  the period tiles show them under what was redeemed, as `−6 for skips` (RWD-21). A skip that costs
  nothing says nothing after, and before says nothing either, unless a rest pays for it (HAB-36):
  then the **Skip** has no cost beside it and its tooltip says `Skip to Sep 17 · It uses 1 of 2
  rests`, or `It uses the last rest`.

## Limited rests

- **HAB-36** **Rests can be limited.** Under the **Habits** switch on Settings (FEAT-10), below
  Show habit details by default (HAB-23), is **Limit rests**, with one sentence under it saying what
  it does. It is **off** to begin with, and off every skip costs points (HAB-34), as before. On, a
  habit's skip (HAB-31) **spends one of its rests first, and costs no points**; taking the skip back
  — the pressed **Skipped**, or Undo on the toast (HAB-35) — gives the rest back. With **none left**,
  the skip costs points instead (HAB-40). Only skips from the day the limit was switched on can
  spend a rest; the ones made before stay paid for as they were. Switching it off and on again
  starts counting from that day. It is the account's, so it is the same on every device
  (STORE-63), and it is in the backup (BAK-23). It goes with Habits: while Habits is switched off,
  no skip spends a rest (FEAT-3). A task that is not a habit skips as often as it likes (RPT-34).
- **HAB-37** **Rests are earned by keeping the habit.** Each habit starts with **1** rest, on the
  day the limit was switched on or the day it started (HAB-12), whichever is later. It earns **1
  more for every 7 days done in a row**, and holds **2 at most**; one earned past that is not kept. A
  skip leaves the count towards the next where it was, as it leaves the streak (HAB-5), whether a
  rest or points paid for it (HAB-40). A day missed starts the count again from nothing, but the
  rests already earned are kept. Today counts once it is done or skipped; while it
  is still to do it ends nothing. Nothing is stored for the rests: they are counted from the habit's
  days each time, like the streak (HAB-14).
- **HAB-38** **A skip with no rest left and nothing to pay with is turned down where it was
  pressed.** A habit with no reward would skip for free with no rest left (HAB-40), which would make
  the limit nothing, so its skip is turned down instead. The sheet's **Skip** (HAB-31), **Skip
  occurrence** in the schedule panel (DUE-9) and in the row's menu (DUE-14) all stay offered — a
  dimmed button cannot say why — and pressing one shakes it and says in amber: `No rests left, and
  this habit has no reward to pay for a skip with. It earns a rest for every 7 days in a row — 3
  more to go.`, the number being the days still to be done in a row. The sheet says it over its foot row, the schedule panel under its row
  of choices and stays open, and the row's menu, which closes as a choice is made, says it on the
  row under the title. A screen reader hears it as it appears. Nothing about the habit changes, so
  there is nothing to undo, nothing is charged (HAB-34) and no toast comes up. The words go after a
  few seconds.
- **HAB-39** **The card says how many rests a habit has.** While rests are limited, a folded card's
  line under the title (HAB-21) ends with `No rests`, `1 rest` or `2 rests`, after the last week
  where there is room and on a line under the streak where there is not, as on a phone. An open
  card has **Rests** among its numbers, after Best streak: the count, and beside it in a quieter voice
  the way to the next, `next in 3 days` — the days still to be done in a row — or `as many as it
  holds` at 2. With the limit off the card shows neither.
- **HAB-40** **With no rest left, a skip costs points instead.** While rests are limited and the
  habit has none left, its **Skip** is still offered and still skips: it costs **2 × the reward**, as
  every skip does with the limit off (HAB-34), and says so before and after (HAB-35) — `Skip −6`.
  A rest first, points only once there is none. Paid in points, the day is a rest all the same:
  **skipped** in the grid and on the card's week (HAB-10), the streak running on across it (HAB-5),
  left out of the rates (HAB-8). A skip arriving from another device finds its place among the days
  like any other: covered while a rest was left for it, paid for in points otherwise.

---

**Where it lives:** `src/core/habit.ts` (what a habit is, streaks, rates, the weeks, the last days, `habitsToday`, `setDoneOnDay`),
`src/core/habitRest.ts` (limited rests: how many a habit has, which skips they covered, `spendsRest`, HAB-36 to HAB-40),
`src/core/task.ts` (`doneDays`, kept in step by `settleHistory`; `forgetRestsAhead`, HAB-33), `src/app/components/HabitList.tsx`
(the page and its cards, and a timed habit's clock — see [Time goals](time-goals.md)), `src/app/components/HabitGrid.tsx`, `src/app/components/ChevronIcon.tsx`, `src/app/components/MoreVerticalIcon.tsx`, `src/app/components/TaskSheet.tsx` (editing a habit), `src/app/habitLabels.ts` (wording),
`src/app/habitTones.ts` (the shades), `src/app/components/FlameIcon.tsx` (the streak), `src/app/components/RepeatIcon.tsx` (the page's glyph),
`src/app/components/SkipIcon.tsx`,
`src/core/due.ts` (`isSkippedToday`, `unskipToday`), `src/core/penalty.ts` (what a skip costs and
gives back, a rest first, `skipCost`, `isSkipRefused`, HAB-34, HAB-38, HAB-40), `src/app/useTasks.ts`
(`setHabitDay`, `unskip`, `changeRepeat` putting a task taken on at the end, rests ahead dropped as the tasks arrive, and what
a skip costs recorded), `src/app/TasksScreen.tsx` and `src/app/useUndoToast.ts` (the toast saying what a skip cost),
`src/app/rewardLabels.ts` (how the cost reads), `src/app/useHabitRests.ts` (the limit on rests, loaded and switched),
`src/app/habitRests.ts` (`HabitRestsContext`, for the cards, rows and sheets that read it), `src/app/components/RestRefusal.tsx`
and `src/app/dateChoices.tsx` (a skip turned down, HAB-38), `src/app/components/DueChoices.tsx` and `TaskItem.tsx` (saying so in a panel and on a row),
`src/storage/habitSettingsRepository.ts` and its schema (keeping the limit, STORE-63), `src/app/components/AddTaskForm.tsx` (the add box), `src/app/components/AddTaskSheet.tsx` (the detailed
sheet, starting daily), `src/app/letterShortcut.ts` and `src/app/useLetterShortcut.ts` (`H` opens it),
`src/app/components/SettingsPage.tsx` and `src/app/useDeviceSetting.ts`
(the switch under Habits on Settings, and keeping whether cards start folded on this device), `src/core/order.ts` (`moveTask`, the order itself),
`src/app/useSortableTask.ts`, `src/app/components/SortableTasks.tsx` and
`src/app/components/TaskDragAndDrop.tsx` (picking a card up and dropping it, shared with the rows),
`src/app/components/GripIcon.tsx` and `src/app/rowControls.ts` (`dragGrip`).
**Tested in:** `src/core/habit.test.ts`, `src/core/habitRest.test.ts` (limited rests), `src/core/due.test.ts` (a skip taken back), `src/core/penalty.test.ts`
(what a skip costs), `src/app/useHabitRests.test.ts`, `src/app/components/TaskItem.test.tsx` (a skip from the row's menu turned down), `src/core/task.test.ts`, `src/app/useTasks.test.ts`, `src/app/components/UndoToast.test.tsx`,
`src/app/components/HabitList.test.tsx`, `src/app/components/SettingsPage.test.tsx`,
`src/app/components/AddTaskForm.test.tsx`, `src/app/letterShortcut.test.ts` and
`src/app/useLetterShortcut.test.ts` (`H` opens the sheet).
