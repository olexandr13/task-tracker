# Wiki

What the app does, feature by feature. These are the requirements **as built** — behaviour that
exists today, written from the owner's side of the screen rather than the code's.

Anything planned and not built stays in the backlog in `CLAUDE.md`. Keeping it out of here is what
lets this be read as a description of the app rather than a wish list.

## Pages

| Page | What it covers |
|---|---|
| [Account](account.md) | Signing in with Google, continuing as guest, staying signed in, signing out |
| [Language](language.md) | English or Ukrainian: the device's language, or one picked on Settings for the whole account |
| [Principles](principles.md) | The rules that hold everywhere: local days, derived time, what is saved, what is not |
| [Tasks](tasks.md) | The record itself — adding, renaming, completing, ordering, priority |
| [Checklists](checklists.md) | Subtasks: ticking them off, and what that does and does not finish |
| [Due dates](due-dates.md) | The day a task is due, setting it, and overdue |
| [Tags](tags.md) | Names a task carries, tagging by picker or by typing `#`, the Tags page and each tag's list |
| [Lists](lists.md) | Somewhere to put a task: one list at a time, the Inbox, the Lists page, and sharing a list with other people by email |
| [Goals](goals.md) | What the work is for: a task serves one goal, and each goal shows the share of its tasks done |
| [Views](views.md) | Views of the tasks — Today, Tomorrow, Week and Month, what belongs in them, and the blocks Today is divided into |
| [Modes](modes.md) | The parts of the app that are turned on and off: where they are listed, switched and explained |
| [Just one](just-one.md) | Procrastination mode on Today: one task, a win, then rest or the next |
| [Repeating tasks](repeating-tasks.md) | Daily, weekly and monthly rules, and how a repeat reads as done |
| [Trash](trash.md) | Deleting, the undo window, retention and purging |
| [Progress](progress.md) | The three bars: today, this week, this month |
| [Habits](habits.md) | Daily tasks as habits: streaks, rates and the grid of days |
| [Warm-up](warm-up.md) | The month that lets the habits in one at a time: one on day one, two on day two. Pausing holds the allowance where it is |
| [Rewards](rewards.md) | Points a task earns on every completion, the bonus for clearing a period, the prizes and the wishlist they are spent on, and the Rewards pages |
| [Cases](cases.md) | Finishing Must do, then Nice to do, earns a case each and clearing Today earns Payday, the Drop arrives at a random time, and the Haul is ready on Monday |
| [Levels](levels.md) | XP for almost everything done, lost for skips, misses, idle days and overdue tasks, and the level it adds up to |
| [Time goals](time-goals.md) | A length of time a task asks for, sessions logged against it, and the hint to tick it off |
| [Balance](balance.md) | Where the logged time went: categories named by the owner, bound to tags and put in any order, time logged or timed straight to one, and the time each took and the tasks completed in each today, this week or this month; and filtering the tasks by category |
| [Areas of life](areas.md) | The areas of life the owner names, each bound to tags, and the wheel of life: each area's tasks today, this week or this month, and how many are done |
| [Activity log](activity-log.md) | The day hour by hour: what was done and for how long, the records added and changed, and what they add up to over a day, a week or a month |
| [Journal](journal.md) | Insights, good things, achievements, gratitude, what to change or improve and thoughts, about three of each a day, bold, italic or struck through, and every day before kept to look back on |
| [Assistant](assistant.md) | A conversation with Claude or Gemini that answers anything and changes tasks when asked — what to do, how a day or week went — knowing the tasks, habits, goals, journal, time and notes; a model and effort to choose, a key given on each device |
| [Notes](notes.md) | Anything written down to keep: newest first, changed in place, bold, italic, strikethrough and lists from buttons over the box |
| [Check-ins](check-ins.md) | The top of every hour asking what was done: the hours it keeps to, the notice, and the notification while the app is open |
| [Reminders](reminders.md) | The hour a task is due at coming round: what is said, when, and how it reaches you |
| [Nudges](nudges.md) | The app noticing nothing is getting done: the quiet stretch, the task it points at, the hours it may speak in, and the notification |
| [Notifications](notifications.md) | Whether this browser shows the app's notifications, and every notice still waiting, in one place |
| [Daily quote](daily-quote.md) | One quote a day, from the quote service, cached for the day |
| [Features](features.md) | Switching parts of the app off on Settings, and everything that goes with each |
| [Interface](interface.md) | Layout, navigation, popovers, phone behaviour, accessibility |
| [Offline](offline.md) | Opening with no connection, changes kept and synced later, the sync notice, installing |
| [Storage](storage.md) | Where data lives, schema versions and migrations |
| [Backup](backup.md) | Exporting the whole account to a file, and importing one back |

## How requirements are written

- Each one has an id — `TASK-3`, `RPT-11` — so a commit, a test or a later change can point at it.
- **Ids are stable.** Add new ones at the end of their section; when a requirement goes, leave the
  gap rather than renumbering, so older references keep meaning what they said.
- A requirement says what is true for whoever is using the app. The **Where it lives** line at the
  foot of each page is the bridge to the source, and the only place file paths belong.

## Keeping it current

A change to behaviour is not finished until this wiki matches it: new behaviour gets new ids,
changed behaviour is rewritten in place, removed behaviour is deleted. The same goes for anything
the owner decides *not* to build — that belongs in the `CLAUDE.md` backlog, not here.
