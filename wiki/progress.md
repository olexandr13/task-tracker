# Progress

Three bars in the rail beside Today, Tomorrow, Week and Month (UI-2) — below the list on a phone — showing how much of each period is cleared. They are
the picture of where the day, the week and the month stand. The points a task earns are counted
separately, on the [Rewards](rewards.md) pages — where clearing a bar of its own earns a bonus (RWD-29).

## What is counted

- **PROG-1** Three periods: **today**, **this week** and **this month**.
- **PROG-2** A week runs Monday to Sunday. A month runs from the 1st to the 1st of the next, and a
  week is free to run past the end of a month.
- **PROG-3** The unit is the **task**, not the occurrence. A task stores one completion time, so
  "done at some point this week" is exactly what the saved data can answer — a daily task counts
  once towards the week, not seven times.
- **PROG-4** A task belongs to a period when an occurrence of its rule falls inside that period,
  when its due day does or went by undone before it (PROG-5), or when it was completed inside it. A
  **skipped** occurrence (RPT-34) asks nothing of its day, so a daily task skipped today is out of
  today's count and still in the week's, and a weekly task whose only occurrence this week was
  skipped is out of the week. An occurrence passed over by reopening a task after its day (RPT-38)
  counts the same way, and so does a day before the one picked for the task (DUE-18): a habit that
  starts next month is no part of this month's count, and a Monday occurrence moved to Thursday asks
  nothing of the Monday — it is in the period Thursday falls in.
- **PROG-5** A task belongs to the period its day falls in and, while it is still to do, to every
  later period as well — letting it slip does not take it out of the count. That holds for a one-off
  past its date. A repeating task whose occurrence went by undone belongs until its own week or month
  is over (DUE-30): a Monday task missed on Monday is in Tuesday's count, as it is in Tuesday's list
  (LIST-3), until it is ticked off, passed over (RPT-34, RPT-38) or the week ends. A one-off with **no due date**
  belongs to the **week and the month** while it is still to do, being work any of their days would
  take, and not to today, whose list leaves it out (LIST-5). So, still to do, a task is counted
  wherever its list shows it (LIST-2, LIST-5, LIST-13, LIST-18) — which means today's bar, and the
  bonus and Cases' key that follow it (RWD-25, CHST-2), ask for everything overdue along with the
  day's own work, but not the undated backlog. Done, a one-off counts in the period it was
  completed in (PROG-7), so one with no due date ticked today counts in today's bar too, and is in
  Today's list under **Done** (LIST-5).
- **PROG-6** A task counts as done for a period when its completion time falls inside that period.
  Yesterday's tick is out of today, and still in this week and this month.
- **PROG-7** A task completed inside a period always counts towards it, even where the occurrence
  it was ticked off for fell just outside, so the completed count can never run past the total.
- **PROG-8** Tasks in the trash belong to no period, however they were counted before — deleting
  takes the completion out of the count along with the task.

## What is shown

- **PROG-9** Each bar shows the period, how many of its tasks are done out of how many there are,
  how many are left to reach 100%, and the percentage.
- **PROG-10** The percentage is rounded **down**, so 100% only ever means everything is done.
- **PROG-11** "all done" replaces the count of what is left once a period is clear.
- **PROG-12** A period with nothing in it reads "Nothing due", with an empty bar and no percentage.
- **PROG-13** The bars appear only once the tasks have loaded, so they never count an empty list.
- **PROG-14** Each bar is announced as a progress bar with its caption as the spoken value.

## Deliberately not counted

- **PROG-15** The bars do not count occurrences — "done on five of this week's seven days". Repeating
  tasks now keep the days they were done on (RPT-27), so this could be counted, but the bars still
  count tasks. How often a habit was kept is on the Habits page instead (HAB-8).
- **PROG-16** The bars can be **switched off** on Settings (FEAT-3), and are gone from beside the
  tasks; with the daily quote off as well there is no rail, and the list takes its width.
- **PROG-17** An **inactive** task (TASK-76) counts in **no bar**, done or not: its list does not show
  it (LIST-27). Setting a task aside can so leave a period clear, and making it active can take that
  back, as finishing and reopening a task would.

---

**Where it lives:** `src/core/progress.ts` (the counting), `src/core/due.ts` (`isInPeriod`: what a
list shows, which is what a bar counts of the tasks still to do), `src/app/components/ProgressPanel.tsx`.
**Tested in:** `src/core/progress.test.ts`.
