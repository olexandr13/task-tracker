# Repeating tasks

A task that comes back. The whole feature turns on one idea: a repeating task is **one record**,
and whether it reads as done is derived from the occurrence currently in play rather than stored.

## The rules on offer

- **RPT-1** A task can repeat **daily**, **weekly** on chosen weekdays, or **monthly** on a chosen
  day of the month.
- **RPT-2** A repeating task is one task, not a fresh one each day. Nothing is created in the
  background: what builds up is a list of the days it was done on (RPT-27), kept on the task itself.
- **RPT-3** A rule stores no dates of its own. It answers one question — given a moment, which day
  is the occurrence in play? — and whether the task reads as done follows from that answer and the
  single stored completion time. A day **picked** for the task is the task's, not the rule's
  (DUE-18): the same rule with an occurrence moved is the same rule.

## Which occurrence is in play

- **RPT-4** **Daily**: today, from local midnight, whatever the time of day.
- **RPT-5** **Weekly**: today when today is one of the chosen days, otherwise the most recent
  chosen day before it — reaching back into the previous week where it has to. One still to do is
  not carried into a new week: it is due on that week's day instead (DUE-30).
- **RPT-6** **Monthly**: this month's day once it has arrived, otherwise last month's — rolling
  back across the turn of the year on its own. One still to do is not carried into a new month
  either (DUE-30).
- **RPT-7** A monthly day past the end of a short month falls on that month's **last** day: the
  31st lands on the 30th of a 30-day month, and on the 28th or 29th of February.

## Done, and done again

- **RPT-8** Completing a repeating task stamps the time, like any other.
- **RPT-9** It reads as done while its completion sits at or after the start of the occurrence in
  play, and as todo once the next occurrence arrives — without anything rewriting it at midnight.
- **RPT-10** A weekly task ticked off on Monday stays done until its next chosen day comes round,
  not until Tuesday.
- **RPT-11** Un-completing undoes the occurrence in play only, and where that occurrence has gone
  by it passes it over rather than leaving the task on it (RPT-38).
- **RPT-32** Time logged against a repeating task counts for the occurrence in play too, and starts
  from nothing when the next one arrives (TIME-7). The sessions gone by are kept a while all the
  same, as time spent for the Balance page (TIME-8, BAL-3).
- **RPT-38** Taking the tick back off a task whose occurrence **has gone by** passes that occurrence
  over, exactly as skipping it would (RPT-34): the task is due on the rule's next day and is out of Today and this week (LIST-2, LIST-3, LIST-11), rather than dropping back
  onto a day nothing can be done about any more. A task whose occurrence is still in play — every
  daily one, and a weekly one on its own day — simply goes back to to do on that day. It is the
  reopening that does this, so it is the same from the task's own box and from unticking a checklist
  item or adding one to a finished task (CHK-10, CHK-13). Nothing is earned or taken back by the
  passing over itself (RWD-11 covers the tick), and ticking the task off again does that occurrence
  after all (RPT-36).

## Changing a rule

- **RPT-12** An existing task can be given a rule, swapped to another, or have its rule dropped,
  and the change is saved straight away — no separate confirm step. Picking a date for it from its
  schedule button leaves the rule alone: that date is the day the occurrence in play is due on, this
  time only — a habit's, the day it starts (DUE-18) — and only the days that can be are offered
  (DUE-27). A task given a **daily** rule becomes a habit and keeps its place in the list (HAB-30).
- **RPT-13** Giving a rule to a one-off that was finished today keeps that completion: it is still
  done today.
- **RPT-14** Dropping the rule while the task is **not** currently done clears the stale completion
  with it, so a repeat that had already come round again does not reappear as a finished one-off. A
  completion that is still standing is kept.
- **RPT-15** A rule that could never come round is refused: a weekly rule needs at least one
  weekday, and a monthly day must be between 1 and 31.

## The picker

- **RPT-16** Repeat is **one control**, not a row of them — and the same one as the date (DUE-13):
  its choices are behind the schedule panel's **Repeat** line (DUE-23), under the day, so the add
  row stays a single line and the panel stays one screenful. The line reads the rule the task has
  now — "Daily", "Every Mon, Wed" — or "Once", and the **×** beside it drops the rule in a tap.
- **RPT-17** The schedule button shows the looping arrows, tinted, when there is a rule, and the
  calendar when there is not (DUE-13). In the add row it spells the rule out beside its icon. On a
  task row the button is the **icon alone** — enough to say the task repeats, and the rule, with
  the occurrence in play, is its name and tooltip (DUE-12). How often
  is a detail, spelled out once the row is clicked into — on the line of details, **under the
  button**, on every screen width (UI-27), so it moves no icon along. A task with
  neither a rule nor a day shows no schedule button until its row is woken (UI-18).
- **RPT-18** Choosing the kind already chosen turns it back off, so the task happens once.
- **RPT-19** Weekly shows the seven days, Monday first and Sunday last, as weeks run everywhere
  in the app (PROG-2). Taking away the last selected day clears the rule, as choosing Weekly
  again does (RPT-18) — a weekly rule with no day would have no occurrences. The day is kept for
  Weekly chosen again (RPT-21).
- **RPT-20** Monthly offers days 1–31, the 31st labelled **31/last** since it is how to pick a
  month's last day, and warns from 29 up that shorter months fall back to their last day.
- **RPT-21** The weekday and month-day choices survive switching between kinds inside the panel, so
  flipping to Daily and back does not lose them.
- **RPT-22** The choices hand the panel back to the day once there is nothing more to choose —
  on Daily, and on clearing the rule, however it is cleared — so what was set is in front of you on
  the Repeat line (DUE-23). Weekly and monthly open their own choices below and stay for them.
  There is no **OK**: every choice is already saved as it is made, so a confirm step would only
  have been a second way to do nothing.
- **RPT-23** Clicking outside the panel closes it; Escape steps back out of the repeat choices
  first and closes the panel from the day (DUE-23).

## How a rule reads

- **RPT-24** A daily rule reads "Daily"; a weekly rule reads "Mon, Wed", its days in the order
  the picker shows them (RPT-19); a monthly rule reads
  "5th" — short enough for the line of details under its button (UI-27). The tinted repeat icon
  beside it already says "every", so the words leave it out. A screen reader and the tooltip, which
  have no icon, hear it in full: "Every Mon, Wed", "Every 5th".
- **RPT-25** A weekly rule covering all seven days reads "Daily" — it is a daily rule under another
  name.
- **RPT-33** A weekly rule on exactly Monday to Friday, or exactly Sunday to Thursday (the working
  week where the weekend is Friday and Saturday), reads "Workdays", and one on exactly Saturday
  and Sunday reads "Weekends" — plural, since it is every weekend, not the coming one. Like "Daily",
  these say "every" themselves, so the screen reader and the tooltip hear them as they are. Any
  other set of days is listed (RPT-24).

## Skipping an occurrence

- **RPT-34** A repeating task's occurrence can be **skipped** from its menu (DUE-14), its schedule
  panel (DUE-9) or the foot of its sheet (UI-48, HAB-31): passed over
  without being done. The task is then due on the rule's **next** day — a daily task skipped today is
  due tomorrow, a Monday task missed and skipped on Wednesday is due next Monday — so it is
  in Today, Week or Month by that day (LIST-2, LIST-3, LIST-11). The day marked
  as chosen in its menu and panel moves on with it (DUE-14, DUE-15), as the schedule button's
  reading does (DUE-12). An occurrence moved to another day (DUE-18) skips to the rule's first day
  after the one it was moved to. It stays to do, records nothing in its history and earns nothing.
  Only a task still to do, with an occurrence in play (DUE-11), can skip; a one-off has no next day
  to move on to. Picking the skipped day again takes the skip back (DUE-26) — on a habit, which
  takes no day once begun (DUE-27), its pressed skip does (HAB-31).
- **RPT-35** Skipping again passes over the next occurrence too — a Monday task skipped twice is
  away for two Mondays. **A habit is the exception** (HAB-32): its rule comes round every day, so the
  occurrence a rest moves it on to is tomorrow, and passing that over would store a rest for a day
  nobody has reached yet, which would then arrive already resting. A habit rests today and no
  further, and while it is resting nothing offers it another skip — its menu, its schedule panel and
  the foot of its sheet each offer the way back instead, the skip drawn pressed as **Skipped** (HAB-32). A task skipped ahead and
  then made daily drops its skips after today, and a habit holding any is cleared of them as the
  tasks arrive (HAB-33).
- **RPT-36** **Done wins**: ticking a skipped task off does the occurrence in play after all — it
  reads as done on that day, as it would have without the skip. Taking the tick back skips it again,
  which is what reopening does with any occurrence gone by (RPT-38); a day is passed over once,
  however often it is ticked and unticked.
- **RPT-37** The days skipped are kept on the task beside the days done, oldest first — a day
  picked for the rule to start on being the one thing that takes the days from it on back off
  (DUE-26). The Habits page reads them: a skipped day on a habit is a rest, not a miss — the
  streak runs on across it and the rates leave it out — and a habit's card has a skip of its own
  (HAB-31).

## History

- **RPT-27** A repeating task keeps the **days it was done on**: its local days, oldest first, each
  day at most once. This is what [Habits](habits.md) read from, and what lists each day under the
  done spans of Tasks and the lists (TASK-75).
- **RPT-28** The history always agrees with the task's box. Completing a task adds the day, and it is
  always the box that does it — a checklist tick never completes one (CHK-9). Taking the completion
  back, from the box or by unticking an item, removes the days of the occurrence in play, and only
  those (RPT-11), and
  passes that occurrence over where it has gone by (RPT-38). Ticking
  and unticking never touch days from earlier occurrences. Only the Habits page changes those, one
  day at a time (HAB-16).
- **RPT-29** Completing, reopening and ticking the same day again and again leaves one day, not many.
- **RPT-30** A task that happens once records no history. Dropping a rule keeps the days already
  recorded, so a task given its rule back picks its record up where it was.
- **RPT-31** Giving a rule to a task that still reads as done under it records that day, as ticking
  it off under the rule would have: a one-off finished today that becomes daily is done today and
  in its history (RPT-13).

---

**Where it lives:** `src/core/repeat.ts` (the rules and `nextOccurrence`), `src/core/task.ts` (`isComplete`,
`setRepeat`, `startDay`, `doneDays`, `skippedDays`, `settleHistory`, `passOverMissedOccurrence` and `forgetRestsAhead`),
`src/core/due.ts` (`skipOccurrence`), `src/app/repeatDraft.ts` (what the picker holds while choosing),
`src/app/repeatLabels.ts` (wording), `src/app/components/RepeatChoices.tsx` (the repeat half of
`SchedulePicker.tsx`).
**Tested in:** `src/core/repeat.test.ts`, `src/core/task.test.ts`, `src/core/due.test.ts` (skipping),
`src/app/components/SchedulePicker.test.tsx`, `src/app/components/TaskItem.test.tsx`.
