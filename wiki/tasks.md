# Tasks

The record the whole app is about, and the seven things that can happen to one: it is added, it is
renamed, it is described, it is completed, it is moved, it is duplicated, it is deleted. Deleting has a page of its own — see
[Trash](trash.md).

## The record

| Field | Meaning |
|---|---|
| `id` | Its own UUID, fixed for life. |
| `title` | Trimmed, never blank. |
| `description` | Free text about the task, or nothing. Trimmed at the ends; may be empty. |
| `status` | The last thing that happened — `todo` or `done`. Not the answer to "is it done now" for a repeating task. |
| `createdAt` | When it was added. |
| `completedAt` | When it was most recently completed, or nothing while it is todo. |
| `repeat` | A recurrence rule, or nothing for a task that happens once. See [Repeating tasks](repeating-tasks.md). |
| `dueDate` | The local day a one-off is due, or nothing. Always nothing on a repeating task. See [Due dates](due-dates.md). |
| `startDay` | The local day picked for a repeating task: its occurrence in play is due on it, and the rule carries on after it — a habit's, the day it starts. Nothing for one whose rule runs from where it was written, and always nothing on a one-off. See [Due dates](due-dates.md). |
| `subtasks` | The checklist, in the order it was written, or empty. See [Checklists](checklists.md). |
| `tags` | The tags it carries, in the order they were put on, or empty. See [Tags](tags.md). |
| `listId` | The list it is filed under, by id, or nothing for one in no list — the Inbox. One at a time. See [Lists](lists.md). |
| `reward` | The points each completion earns, or nothing. What completions already earned is kept apart from the task. See [Rewards](rewards.md). |
| `priority` | How much it matters: `high`, `normal` or `low`. High floats up among the tasks still to do, low sinks. |
| `timeGoal` | The minutes the task asks for, or nothing. See [Time goals](time-goals.md). |
| `timeLog` | The sessions of time logged, oldest first, each to the second. Under a repeating task only the occurrence in play's count. See [Time goals](time-goals.md). |
| `deletedAt` | When it went to the trash, or nothing while it is live. |
| `order` | Where it sits in the list, as a number: lower comes first. |

- **TASK-1** A title is all a task needs. Everything else is either stamped for it or left empty.
- **TASK-2** Titles are trimmed, and a blank or whitespace-only title is not a task at all — it is
  refused rather than saved as an empty row.
- **TASK-3** Every task gets its own id and is stamped with when it was created.

## Adding

- **TASK-4** Adding is one line: type the title and press Enter. There is no Add button, and Enter
  on an empty box does nothing. The one-line box is a wide screen's; on a phone a task is added from
  the Plus and its sheet (TASK-66, UI-54).
- **TASK-5** A task can be given a repeat rule, or a day it is due, in the same row, before it is
  added.
- **TASK-6** After adding, the box clears, the repeat choice goes back to "once" and the date to the
  list's own day, so the next task never inherits a rule or a date unnoticed.
- **TASK-7** New tasks join the end of the list.
- **TASK-66** A **Plus** button opens a **sheet** for adding with every field the edit sheet has —
  title, schedule, list, time, tags, priority, reward, checklist and description (UI-54). The reward
  starts at the one set for new tasks, where there is one (RWD-45). Pressing **N**
  opens the same sheet from the keyboard on a task page (UI-55). On a wide screen the one-line box
  still adds a title in a hurry (TASK-4); on a phone the sheet is the only way in. In the sheet, **Enter** in the title (or the phone keyboard's Done/Return)
  adds when there is a title, as does the Add button; without a title neither does. Closing the
  sheet without adding keeps nothing. A habit is added with **H** instead (UI-56, HAB-24).

## Renaming

- **TASK-8** Clicking a task's title turns it into a text box in place, with the caret **where you
  clicked or tapped** — between the two characters nearest the pointer, or at the end when the click
  is just past the last word. Nothing is selected: an edit is usually a tweak, not a rewrite. Opened
  from the keyboard, the caret goes to the end. The part of the row that edits the title is the
  words themselves and 13 pixels past them (UI-29). On a phone the title on the row is not an edit:
  a tap opens the sheet, and the title is edited there the same way (UI-48).
- **TASK-9** Enter, or clicking away, keeps the new title. Escape drops the edit.
- **TASK-10** An empty box counts as an abandoned edit rather than a request for a nameless task:
  the old title stays.
- **TASK-11** A rename changes the title and nothing else — same id, same completion record, same
  rule — so nothing counting tasks sees a different one afterwards.

## Describing

- **TASK-21** A task can carry a description: free text about it, of any length. A new task has
  none — a title is still all a task needs.
- **TASK-22** The description **comes up with the row**: clicking into a task shows it under the
  title, alongside the checklist. The button beside the repeat one puts it away again without
  leaving the row, and brings it back. A row at rest shows no description, so the list stays
  something you can run your eye down. On a phone it comes up in the sheet (UI-48).
- **TASK-23** That button shows whether there is anything written: marked when there is. A task
  with nothing written has no such button on its resting row; it comes up, muted, when the row is
  woken — see [Interface](interface.md). On a phone it
  is in the sheet, the rest row having no description button (UI-48) but still a mark when
  there is a description (UI-50).
- **TASK-24** It opens as text either way, a blank one reading as the line that invites you to
  write. Clicking that text turns it into a box in place, as a title does. Opening a row does
  **not** take the caret: the description comes up on every click into a task, and one that grabbed
  the keyboard each time would be reaching for something it had not been asked for.
- **TASK-25** Clicking away, or Cmd/Ctrl+Enter, keeps what was written. Escape drops the edit.
  Enter makes a new line, which is why keeping it has a shortcut of its own.
- **TASK-30** Clicking off the row while the box is open is clicking away: the row rests and takes
  the box with it, and what was written is kept, exactly as if the box alone had been left.
- **TASK-26** An **empty box clears the description** — the opposite of an empty title. Having
  nothing written about a task is an ordinary state, not an abandoned edit.
- **TASK-27** Blank lines inside a description are kept, being part of what was written; whitespace
  around the whole thing is trimmed. The text reads exactly as it was typed.
- **TASK-28** Writing a description changes that field alone — same id, same completion record,
  same rule — and counts for nothing in any period's bar. A description is not a task.
- **TASK-29** The box grows with what is written, up to a point, after which it scrolls rather than
  pushing the rest of the list down the screen.

## Emphasis

- **TASK-32** Text in a description can be bold, italic, struck through, or any of them at once.
  Cmd/Ctrl+B, Cmd/Ctrl+I and Cmd/Ctrl+Shift+X put that on the selected words — Shift, so Cmd/Ctrl+X
  is still Cut — and the same press on words that already carry it takes it off. The words change
  as the key is pressed — there is nothing to confirm and nothing to leave first.
- **TASK-33** Markers are never on screen. The box shows the words already bold, exactly as the
  resting text does. How a description is written down is not something to read.
- **TASK-34** A description is still one piece of plain text. Emphasis is saved into it as Markdown
  — `**bold**`, `*italic*`, `~~struck through~~` — so what is saved keeps its shape and a description stays readable
  anywhere, but that is a fact about the file rather than about the screen.
- **TASK-35** Asterisks and tildes typed as themselves stay themselves, in the box and after
  saving: `2 * 3` is arithmetic and `~5 min` is about five minutes. Typing `**bold**` by hand gives
  those characters, not bold — the shortcut is how emphasis is put on.
- **TASK-36** Text pasted in arrives as text. Another app's fonts, sizes and colours are not part
  of a description; bold, italic and struck through are all one carries.

## Lists

- **TASK-44** A description can hold lists, bulleted or numbered. Typing `- ` at the start of a line
  turns that line into a bullet item, and a number, a dot and a space — `1. ` — into a numbered one.
  The marker goes as the space is typed and a bullet or number takes its place. Typed at the start of
  a line that already has words on it, it turns those words into the item.
- **TASK-45** Enter at the end of an item starts the next one. Enter on an item with nothing in it
  ends the list, and what follows is an ordinary line again. Backspace in an empty item takes it
  away.
- **TASK-46** A numbered list counts from 1 in the order its items are in, whatever number started
  it — `7. ` starts a list at 1 — and adding or removing an item renumbers the rest.
- **TASK-47** Lists are one level deep: an item never holds a list of its own. Turning a line into
  an item right beside a list of the same kind adds it to that list.
- **TASK-48** A list reads the same at rest as in the box, as emphasis does (TASK-33): the bullet or
  number sits outside the text, so an item that runs onto a second line lines up under its own first
  word. Items carry bold and italic like any other text.
- **TASK-49** Saved, a list is plain text like the rest of a description (TASK-34): each item is a
  line starting `- `, or its number and a dot. A line written that way reads as an item wherever it
  came from, so pasted lines starting with a marker show as pasted until the description is next
  opened, and as a list from then on. A dash or number that is part of the words — `-5 degrees`,
  `1.5 kg` — is not a marker.

## Completing

- **TASK-13** The round box at the head of the row toggles the task between done and not done.
  A task with a **checklist** answers to its items
  instead: the box will not finish one with a part still to do, and says so (CHK-11, CHK-31).
- **TASK-14** Completing stamps the time. Completing something already done changes nothing — the
  first completion time stands.
- **TASK-67** For a few seconds after a completion a toast offers to undo it — **only an arrow
  button**, named Undo for a screen reader and as its tooltip, with **no title** of what was done
  (the tick already said that). It follows the completion itself, so a checklist tick offers nothing:
  ticking an item never completes a task (CHK-9). A second completion, or a deletion's undo toast
  (TRASH-3), replaces it rather than stacking.
  Letting it lapse leaves the task done.
- **TASK-15** Un-completing puts the task back to todo and forgets when it was done. For a
  repeating task that undoes the occurrence in play, which is all there is to undo — and where that
  occurrence has gone by, hands the task on to its next day instead of leaving it on the day it
  missed (RPT-38). The completion
  undo toast (TASK-67) does the same for a moment after a tick.
- **TASK-16** A done task reads greyed and struck through.
- **TASK-31** A task carrying a checklist is done **exactly when every item on it is**, in both
  directions, and its own box ticks the whole list. See [Checklists](checklists.md).
- **TASK-55** A task with a time goal is **not** finished by its time: once the time logged reaches
  the goal the box invites a tick, and ticking it is still the owner's. See [Time goals](time-goals.md).

## The list

- **TASK-17** Overdue tasks float to the top, then the tasks of **high priority**, then the normal,
  then the low, and done tasks sink to the bottom. Priority is read inside a run rather than across
  the list, so a high priority task that is also overdue leads the overdue rather than leaving them
  (TASK-60). Otherwise tasks still to do keep the order they were put in — the order they were added,
  until one is moved — and changing one's priority, or a day turning overdue, does not shuffle the
  rest inside their band. Today sorts this way inside each of its blocks (LIST-28).
- **TASK-70** The done are ordered by **when they were finished, latest first**: ticking a task off
  sends it to the head of the done run, so the top of it says what has just been done. A done task
  from before anything recorded the moment (TASK-14) comes last of them. Where a view divides the
  done by when they were finished (TASK-56), the order runs on through the spans, latest first
  inside each. Taking a tick back puts the task among those still to do, back in the order it was
  put in (TASK-15).
- **TASK-18** A repeating task is only at the bottom while its current occurrence is done; it comes
  back up on its own when the next one arrives. The Inbox and a list's view keep it in its place
  instead (TASK-80).
- **TASK-80** In the **Inbox** and a **list's** view, a **repeating task stays in its place** when its
  current occurrence is done: ticked, greyed and struck through (TASK-16), among the tasks still to do
  by its priority and the order they were put in, and **still dragged** like them (TASK-41). It comes
  round again, so the order of a list's repeating tasks can be arranged whichever of them are done.
  It is not under **Done today** nor counted there; the days it was done on before are still under
  their spans (TASK-75). A task that happens once sinks as everywhere else (TASK-17), and Today,
  Tomorrow, Week, Month, Tasks, a tag's view and a goal's sink them both.
- **TASK-68** The tasks still to do are drawn in **two runs**: the overdue under a heading of their
  own — **Overdue**, in the same red the dates read in (DUE-10), with its count beside it — and then
  the rest, under no heading. The heading is the done spans' (TASK-56) in red, the runs set the same
  distance apart, so a day missed is seen at a glance instead of being read off each row. A list with
  nothing overdue is one run, as it was, and the heading goes the moment the last one is done or
  moved. Every list draws the two runs — Today, Week, Month, Tasks, the Inbox, lists and tags — bar
  Today in Procrastination mode, which draws one run so the chosen task still leads it (JUST-5).
  The two runs are **one list**, the heading standing among the rows rather than boxing the overdue
  in, so a task that turns overdue while its row is open — an hour before now picked for it
  (DUE-10), say — moves up into the Overdue run with everything open on it still open: the row's
  panel and a phone's sheet (UI-48) stay where they were.
- **TASK-19** An empty list encourages a start and points at the box above it.
- **TASK-50** A list whose tasks are all done shows a praise banner above the done tasks: a soft
  green panel with a spark icon and clear, high-contrast praise. The moment one is open again, the
  praise goes.
- **TASK-20** Until the saved tasks have loaded, the list area says `Loading…` rather than
  flashing an empty list, with nothing beside it — no bars, no quote — so a page still arriving
  never reads as an empty one. After a reload, the page as it was stays over it instead (UI-86).
- **TASK-56** On **Tasks**, the done tasks are divided by when they were finished, each span under
  a small, muted gray heading with its count, the spans set close together: **Done today**, **Done yesterday**, **Done in the last 7 days**, **Done
  in the last 30 days** and **Done earlier**, most recent first. The spans count back in local days
  and each leaves out the ones before it, so a task is under exactly one; a span with nothing in it
  has no heading. Inside a span the latest completion comes first (TASK-70). Tasks still to do stay
  above, with no heading. Every span but Done today is folded away (TASK-73). The Inbox, lists and
  tags divide their done tasks too (TASK-72). Today, Week and Month keep one run of done tasks,
  under the plain **Done** heading (TASK-69).
- **TASK-69** The done tasks are set apart from the ones still to do by a heading of their own:
  **Done**, in the same small, muted gray the spans read in (TASK-56), with its count beside it and
  the same distance to the run above. Today, Week and Month have it; **Tasks**, the **Inbox**, lists
  and tags do not, spans saying when the work was finished and heading the runs instead (TASK-56,
  TASK-72); nor does Today in Procrastination mode, which draws one run (JUST-5). A list with nothing done has
  no heading, and it goes the moment the last tick is taken back.
- **TASK-57** Where done repeating tasks sink (TASK-80), one is under the span of its latest completion while that completion
  still covers the occurrence in play (TASK-18); once the next occurrence comes it is back among the
  tasks to do, and the day it was done on stays under its span as a row of its own (TASK-75). A
  completion stamped later than today, by a device whose clock ran ahead, counts as today's.
- **TASK-75** Every **day a repeating task was done on** before the occurrence in play (RPT-27) is
  **done work under the span that day falls in**, as a row of its own: a daily habit ticked off
  yesterday is under **Done yesterday** while its row is back among the tasks to do today, and one
  ticked every day this week is under **Done in the last 7 days** once for each day. The day the
  task reads as done for is its own row's, so it is never listed twice. The row reads as a done
  task's — the green box ticked, the title struck through — with the day beside the title:
  **Yesterday**, or a short date such as **Sep 14**. Each counts in its span's heading, and inside
  a span the latest comes first (TASK-70): a day has no time of its own, so it follows the work
  finished later that same day. It is a **record, not the task**: its box is drawn rather than a
  control, an earlier day being the Habits page's to change (RPT-28, HAB-16), and a tap or a click
  anywhere on it **goes to the task's own row** and opens it, as going to it from the timer's chip
  does (TIME-20). Tasks, the Inbox, lists, tags and goals list these days, wherever done work is
  divided into spans (TASK-56, TASK-72); Today, Week and Month, keeping one run of one period's
  work (TASK-69), do not. A task that happens once is its own record and has none, nor has one in
  the trash.
- **TASK-58** Nothing is rewritten when the day turns: what is under each heading follows from the
  day it is, so a page left open moves yesterday's work along on its next render (PRIN-2).
- **TASK-65** Older done spans fade once opened: the rows of **Done yesterday** at 80% opacity,
  **Done in the last 7 days** at 60%, and **Done in the last 30 days** at 40%. **Done today** and
  **Done earlier** stay at full strength, and so does every heading, being what opens its span.
- **TASK-72** In the **Inbox**, a **list's** view and a **tag's**, the done tasks on show are
  **today's**, under **Done today**. The rest are **folded away** under headings of their own, most
  recent first: **Done in the last 7 days**, yesterday included, then **Done in the last 30 days**
  and **Done earlier**. A folded heading shows how many tasks it holds, once they are all loaded
  (TASK-74), with a chevron pointing right. Clicking or tapping the heading opens the span and
  turns the chevron down; clicking it again folds the span away. Every span starts folded each time
  the view is opened, and whichever were left open is not kept. The spans count back in local days
  as on Tasks (TASK-56), a span with nothing in it has no heading, and an opened span's rows fade
  by age (TASK-65). Ticking a task off puts it under Done today, so it stays in sight — a repeating
  one in the Inbox or a list stays in its place (TASK-80). Going to a
  task in a folded span (TIME-20) opens that span.
- **TASK-73** On **Tasks** the spans fold the same way (TASK-72): **Done today** is open, and
  **Done yesterday**, **Done in the last 7 days**, **Done in the last 30 days** and **Done earlier**
  start folded, each opened and folded again from its heading.
- **TASK-74** Done work finished before last week and this month began is **not loaded** when the
  app opens (STORE-55); a folded span reaching back to it **loads it as it is opened**. Until its
  tasks are all loaded, the span's heading has **no count**, and once open it shows the tasks it has
  so far with **Loading…** under them; then the count and the rest arrive. A span is headed while
  folded when it has tasks loaded, or when the view is known to have work not loaded yet — the
  server is asked how many tasks the view has, which loads none of them. Opened and found to hold
  nothing, a span says **Nothing was finished in this time.** while it stays open. A list with no
  tasks loaded but work still to load shows those headings instead of saying it is empty (TASK-19).
  Once loaded, older work stays loaded until the app is reloaded.

## Moving

- **TASK-37** Tasks are put in a new order by dragging them. The task's title rides with the
  pointer, and its row stays in the list, faded, while the other rows slide aside to show where it
  will land; the new order is saved when it is dropped. A task can also be dropped on a list in the
  sidebar to file it there (LST-25).
- **TASK-38** A row still to do can be picked up anywhere on it, or by the grip in the margin to its
  left. The grip shows when the pointer is over the row, and on a woken row; a done row has none
  (TASK-71). A press inside a text box being
  typed in selects text instead, and a press on the row's checklist moves an item on it rather than
  the row (CHK-28). A press inside a panel or sheet the row opened — dragging the clock's hand, say
  — is that panel's alone, and never picks the row up or swipes it.
- **TASK-39** With a mouse, a drag starts only once the pointer has moved a few pixels, so a click
  is still a click. With a finger, you hold for a moment first, so a vertical swipe still scrolls
  the page and a horizontal one can postpone or delete the task (UI-60); let go there without
  having moved, and it opens the task's menu instead (UI-44).
  Letting go never opens the row, the sheet, or starts editing its title.
- **TASK-40** From the keyboard, the grip picks the row up with Space or Enter. The arrow keys move
  it, Space or Enter drops it, and Escape puts it back. Screen readers hear the task's title and its
  position as it moves.
- **TASK-41** A task moves only within its own group — the groups TASK-17 draws among the tasks
  still to do: overdue or not, and then high, normal or low priority; on Today, inside its block too
  (LIST-28). A task can't be dropped among any of the others, so a drag never lifts a task out of the
  Overdue run (TASK-68) or into it. Changing its priority, or a day turning overdue (or a date moving
  so it is no longer), is what moves it between them, and it goes back to its place in the order when
  it returns. Habits draws no such bands, so there a card moves among every other habit (HAB-28).
- **TASK-71** **Done tasks are not dragged.** Their order is when they were finished (TASK-70),
  which no drag could change, so a done row has **no grip** and nothing can be dropped among the
  done. Completing a task takes it out of the reordering, and taking the tick back gives it its
  place — and its grip — back. A done repeating task kept in its place in the Inbox or a list is not
  among the done, and is dragged like those around it (TASK-80). On Habits a card is still dragged whether or not today is ticked off,
  the page having no done band to speak of (HAB-28).
- **TASK-42** A task keeps its place while it is in the trash: restoring it puts it back where it
  was. New tasks still join the end (TASK-7).
- **TASK-43** A move changes the moved task's `order` and nothing else, so it counts for nothing in
  any period's bar. That is all it writes, too (STORE-16): the new order shows on every device signed
  in (STORE-2), and changing something else about the task on another device does not put it back.

## Duplicating

- **TASK-51** **Duplicate**, in the task's menu — a right-click on a row, or a finger's hold
  (UI-31, UI-44) — on a woken wide-screen row (UI-53), and on a phone in the sheet as well
  (UI-48), adds a copy of the
  task carrying what it says: the same title, description, repeat rule, due date or day it starts
  on (DUE-18), checklist items, tags, list, goal (GOAL-15), reward, priority and time goal. A copy of
  an inactive task is active (TASK-79).
- **TASK-52** The copy is a task of its own — its own id, stamped as created now — and each item on
  its checklist is its own too, so changing one never changes the other.
- **TASK-53** It carries **none of what happened** to the original: it is not done, its checklist is
  unticked, it has no time logged (TIME-9), and a repeating one starts with no history of done days
  and no skipped occurrences (RPT-34), so a duplicated habit starts its streak afresh. It has never
  been put off either (DUE-28). A copy is another go at the same thing, not a second record of the first.
- **TASK-54** The copy goes **just below the original**, among the tasks still to do (TASK-17). The
  original is left exactly as it was.

## Priority

- **TASK-60** A task has a **priority**: **high**, **normal** or **low**. It moves the task inside its
  **run** of tasks still to do (TASK-17) — among the overdue, or among the rest, not out of the Overdue
  run and into the tasks above it (TASK-68) — high to the top of it and low to its end, and on Today
  it says which block the task is in (LIST-28). Changing it changes that field alone — same id, same
  completion record, same stored order — and it counts for nothing in any period's bar.
- **TASK-61** A new task is **normal**. Most tasks need no other until one is given: high and low are
  for the few worth telling apart, not a ranking every task has to be put through.
- **TASK-62** A priority is **shown as a flag** when it is **not normal**, its colour saying which:
  **amber** for high, **grey** for low. A normal task has no flag at rest, normal being what every task
  starts as and so nothing to point out. On a wide screen the flag is a control with a **slot of its
  own after the reward** (UI-18, UI-27), with `High` or `Low` under it on the line of details; on a
  phone it is one of the row's marks (UI-50), its flag alone even once **Show task details** is on
  (UI-42), the colour saying enough, and spelled out in the sheet (UI-48). A done task's flag keeps its colour.
- **TASK-63** A priority is set from the **flag on the row** on a wide screen — out on every woken row,
  plain with nothing under it while the priority is normal — from the **task's menu**, a **Priority**
  group of the three, the task's own ticked (UI-31), and from the sheet's row of icons, when adding a
  task and on a phone (UI-63), with `High` or `Low` read under the flag. The flag opens a panel of the
  three that closes on a choice. Every choice is saved as it is made; there is nothing to confirm.
- **TASK-64** A task still to do of **high priority** is highlighted by a **thin amber bar on the left
  of its row**, beside its amber flag — enough to catch the eye when scanning, not enough to turn the
  list into a column of warnings. Done tasks lose the bar, and the other priorities have none.

## Inactive

- **TASK-76** A task can be made **inactive**: set aside for now, for something not relevant at the
  moment but worth keeping rather than deleting. It is set from the **task's menu** — an **Inactive**
  choice that toggles, tinted while it is on (UI-31) — from a **pause icon on the woken wide-screen
  row** (UI-53), and on a phone from the sheet's row of icons (UI-63), read as
  **Inactive** under the icon while it is on. Choosing it again makes the task active. Nothing else
  about the task changes — its day, rule, checklist, history and time stay as they were, so an
  active-again task is back as it was. A new task is active.
- **TASK-77** An inactive task **asks nothing of any day**. It is not in **Today**, **Tomorrow**,
  **Week** or **Month** (LIST-27), done or not; it counts in **no progress bar** (PROG-17), so
  it neither earns a period's bonus nor holds one back; it is **never overdue**, so it costs no
  XP for being overdue (LVL-14) and is never under the Overdue heading; a habit costs no XP for
  days missed while it is inactive (LVL-12) and is not in Habits' count for today (HAB-41); its hour
  is not reminded of (REM-9); and neither a nudge nor Procrastination mode points at it, since both
  pick from Today. It can still be ticked off, and earns its points as any task does.
- **TASK-78** It **stays everywhere else**, **faded to half** its opacity: in **Tasks**, its list or
  the Inbox, its tags, its goal and on the Habits page. In the menu the Inactive choice reads on, and
  the line of details (UI-42) says **Inactive**. In Procrastination mode the deeper fade of a task
  out of focus (JUST-5) is the one shown.
- **TASK-79** A **copy** of an inactive task (TASK-51) is **active**: a copy is made to be done.

---

**Where it lives:** `src/core/task.ts` (the rules), `src/core/priority.ts` (the priority), `src/core/completed.ts` (the spans done tasks are
divided into, and the days a repeating task was done on before — `pastCompletions`, `doneWork`, TASK-75), `src/app/view.ts` (`doneSpans` and `foldedSpans`: which spans each view divides them into, and which it folds away; `repeatsStay`: where done repeating tasks keep their place, TASK-80),
`src/app/completionLabels.ts` (their headings and what an opened span says), `src/core/history.ts`
(what is left to load, and whether a span holds all of its tasks), `src/app/useUnheldHistory.ts`
(asking whether a view has work not loaded), `src/core/due.ts` and `src/core/day.ts` (due dates), `src/core/emphasis.ts` (bold, italic and struck through, written
down and read back), `src/core/descriptionLists.ts` (lists, the same), `src/app/components/AddTaskForm.tsx`,
`src/app/components/AddTaskSheet.tsx` (the detailed add sheet),
`src/app/letterShortcut.ts` and `src/app/useLetterShortcut.ts` (`N` and `H` open the sheet),
`TaskList.tsx`, `PastCompletionRow.tsx` (a day a repeating task was done on before, TASK-75), `TaskItem.tsx`, `TaskSheet.tsx` (a phone's look at a task), `PriorityPicker.tsx` (the priority panel), `src/core/inactive.ts` and `InactiveToggle.tsx` (inactive, TASK-76), `ContextMenu.tsx` (a task's menu), `TaskDescription.tsx`, `src/app/descriptionBox.ts` (the box a
description is written in), `src/app/useTasks.ts`, `src/app/TasksScreen.tsx` (ordering), `src/app/useUndoToast.ts`
and `UndoToast.tsx` (undo after a completion or a deletion), `src/core/order.ts`
(where a task sits, moving it, where a copy goes, and `sortForDisplay` — overdue above, then by priority, done below, latest finished first among them),
`src/core/due.ts` (`splitOverdue`, the two runs still to do), `src/app/dueLabels.ts` (the Overdue heading)
and `src/app/completionLabels.ts` (the Done one),
`src/app/components/TaskDragAndDrop.tsx`,
`src/app/taskDrop.ts`, `src/app/components/SortableTasks.tsx`, `src/app/useSortableTask.ts` and
`src/app/dragSensors.ts` (dragging, and what it leaves to a text box or a checklist).

**Tested in:** `src/core/task.test.ts`, `src/core/priority.test.ts`, `src/core/inactive.test.ts`, `src/core/completed.test.ts`, `src/core/emphasis.test.ts`, `src/core/descriptionLists.test.ts`,
`src/core/order.test.ts`, `src/app/taskDrop.test.ts` (what a drop does), `src/app/components/TaskList.test.tsx` (what a list says, folding its spans, and the days a repeating task was done on before),
`src/app/view.test.ts` (which spans each view uses and folds), `src/core/history.test.ts`,
`src/app/useUnheldHistory.test.ts`,
`src/app/components/TaskItem.test.tsx` (the row, and its menu), `src/app/components/PriorityPicker.test.tsx`,
`src/app/components/AddTaskForm.test.tsx` (the one-line box and the detailed sheet),
`src/app/letterShortcut.test.ts` and `src/app/useLetterShortcut.test.ts` (`N` and `H` open the sheet).
