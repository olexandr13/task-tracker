# Interface

How the screen is laid out, and the behaviour that is not tied to one feature.

## The three areas

- **UI-1** The screen is three areas: **navigation** down the left, **the work** — the box for
  adding a task, then the list — in the middle, and on Today, Tomorrow, Week and Month a **rail**
  down the right of it holding the progress bars, with today's quote below them (UI-2). On a wide screen the work and the rail sit under a
  strip of **pinned tabs** (UI-75), which starts level with the sidebar's mark.
- **UI-89** The page grows with the screen up to a limit — wider on a big monitor — and the extra
  width goes to the work: the sidebar and the rail keep their size, so a task's title has room.
- **UI-2** The rail belongs to the views named after a period — Today, Tomorrow, Week and Month —
  not to the app. Those views ask where the day, the week and the month stand, which is what the
  bars answer, and the quote comes with them. Tasks, the Inbox, each list's, each tag's and each
  goal's tasks do without it: there the bars would speak of work the page is not
  showing. So do habits, rewards, More, Organize, Reflect, the modes, the lists, the tags, the
  notes, Balance, the Activity log, the Journal, the Assistant, the trash and settings. The habits page is already
  a record of progress (HAB-15), and how much of the week is cleared says nothing about what was
  thrown away. Nobody needs spurring on to empty a bin.
- **UI-90** On a wide screen the pages of tasks without the rail — Tasks, the Inbox, a list's, a tag's
  and a goal's — and the Lists page **leave its room empty**, so the rows are as wide as Today's and
  do not stretch or shrink on the way between them. With the rail switched off altogether (FEAT-3)
  no room is kept, and the work is full width everywhere.
- **UI-3** There is **no view heading** over the work. The navigation already marks which view you
  are on (UI-8), so a title would say it twice and cost a strip of the screen to do it; the work
  starts at the top of the page instead. The view's name is still there for a screen reader, as the
  page's heading, unseen. The app's own mark sits in the sidebar on a wide screen (UI-52), not over
  the list. The pinned tabs above the work (UI-75) are navigation, not a heading: the tab marked is
  the view's name, said once. Nor is the strip across the top of a section's pages (UI-84): it is
  the way between them, the one you are on marked.
- **UI-52** On a wide screen the sidebar opens with the app's mark — the progress-ring icon (UI-39)
  beside the name **PickMe**. A phone has none: the home-screen icon already says which app it is,
  and there is no strip for one above the work.

## On a phone

- **UI-4** Below `md` there is no room for three columns, so they stack into one and the navigation
  moves to a **bar along the bottom of the screen**, in reach of a thumb (UI-32). A sidebar is a poor
  use of a phone. The end of the page, and the undo toast (TRASH-3), stay clear of the bar — and of
  the Plus (UI-54) where there is one: the page ends with room to scroll its last row above the Plus,
  and what the screen has to say (the sync notice, a running timer) sits beside the Plus rather than
  under it. The undo toast stays in the **middle** of the screen, as clear of the left edge as of the
  Plus.
- **UI-5** Stacked, the rail comes **after** the work — the bars, then the quote at the very bottom
  of the page.
- **UI-6** Nothing is reachable only on a wide screen. On a phone a tap on a task opens a sheet
  with its details and its row of action icons (UI-63), so the list, the tags, the clock and the
  reward are there (LST-23, TAG-16, TIME-10, RWD-8); a wide screen has the last two on the row and the first
  two on the woken strip and in the task's menu (UI-53). The Lists page (UI-34), the Tags page
  (UI-45) and every rewards page (RWD-30) is on a phone too. The task's menu itself needs no right-click: a finger
  opens it by holding a row (UI-44).
- **UI-47** On a phone the **completion box is drawn small** — about the height of the title
  beside it, as on a wide screen — so a list stays dense and reads like a list, not a column of
  buttons. It still does not need a precise tap: it **answers a touch well past its drawn edge** — a
  thumb's 44 pixels square — and shrinks a touch while pressed. A habit's card (HAB-4) and the head
  of a task's sheet (UI-48) use the same box. The rows are a little taller and sit a little further
  apart than on a wide screen, so a tap aimed at one task is less likely to land on the next, and a
  task's title is a step larger, as is a habit's. Checklist items stay a step smaller than the
  task's box, so they never read as the same rank, and answer a touch past their edge the same way;
  the × that takes one off is a thumb's size too, and so is a habit card's ⋮ (HAB-25) — both
  without making their line any taller. On a wide screen the rows stay as short as they can be
  (UI-23).
- **UI-49** On a phone a **menu's items are large enough for a thumb** — taller, with larger type
  and icons — so choosing one does not need a precise tap: the menus of the bottom bar
  (UI-33, UI-43), More's list of links (UI-45), the strip across a section's pages (UI-84), and a
  task's menu (UI-31, UI-44). The Inbox and the lists indented under
  Lists grow with them. On a wide screen they stay compact with the rest of a panel (UI-40).
- **UI-48** On a phone, tapping a task — the title or the rest of the row, not the completion box —
  opens a **sheet from the bottom of the screen**, overlapping the bar (UI-4). It holds the title,
  which is the only place a title is edited (TASK-8), the checklist and the description, the row of
  action icons (UI-63) — the schedule, the list, the time, the tags, the priority, inactive (TASK-76), the reward — and, at
  its foot, Duplicate, a Skip while the task's occurrence can be passed over (RPT-34, HAB-31), and
  Delete. The
  row behind it stays a single line. The sheet **rises** from the bottom as the page behind dims.
  It closes on a tap on the dimmed page or on Escape (UI-9, UI-10), on **back** (UI-71), or **pulled down by its handle**
  — the bar at its top: let go far enough down, or with a flick, and it closes; a shorter pull lets
  it settle back. A tap on the handle closes it too, so a screen reader has a **Close** button. The
  title at its head is larger than the row's. Opening it never takes the caret (UI-22). Its controls
  and the panels they open are sized for a thumb (UI-59).
- **UI-59** A control in a sheet (UI-63) is large enough for a thumb: larger type and icons, and a
  **44-pixel square** to hit rather than the glyph it draws. The panels those controls open
  (schedule, list, time, tags, reward) grow with them, as menus do (UI-49). On a wide screen the
  same controls stay compact on the woken strip (UI-53, UI-40).
- **UI-63** What a task carries is **one row of icons** in the sheet (UI-48) — and the same row in
  the add sheet (UI-54): the schedule, the list, the time, the tags, the priority and the reward, each
  tinted when it holds something, in that order. A line each of name and value would be most of a
  phone's screen before the checklist was reached, so the names go and **what is set is spelled out
  under the icon it belongs to**: `Tomorrow` under the calendar with the hour `09:00` on the line
  below it, `20m/1h` under the clock, `High` under the flag, `+5` under the star. Nobody has to
  count along a line to see which value came from which icon, and what is not set says nothing.
  A column is a seventh of a phone wide, though, which is enough for a day, an hour or a reward but
  not for **what a person names themselves**: a list's name and a row of tags are as long as they
  were typed. Those two are **spelled out nowhere in the row** — the tinted icon says the task has
  one, and the panel a tap opens says which, which is worth more than words wrapped three deep under
  an icon or trailed along a line beneath them all. An icon says nothing by itself the first time it
  is met and a tooltip never reaches a thumb, so an **i** at the end of the row **names every icon**,
  above whatever that icon holds, for as long as it is left on. Nothing else about the task moves:
  the title, the checklist, the description, Duplicate and Delete are where they were. The schedule
  panel's Date row has an **i** of its own, for the same reason (DUE-25).
- **UI-64** A picker's panel opened from **inside a sheet** is a **sheet of its own** over the one
  it came from, rather than an aside hanging off its icon: a sheet is only as tall as what it
  holds, so an aside dropped inside it would be cut off at the sheet's edge with no room to scroll
  to the rest. It closes on its backdrop, on Escape, pulled down (UI-48), or on back (UI-71), leaving the sheet it
  came from open. On a row, where there is a page behind it, the same panel is the aside it always
  was (UI-40). Which of the two it is, is not the caller's to say: it is where the control ended up.
- **UI-54** The one-line add box is a **wide screen's**: on a phone the line it sits on is given back
  to the list, and a task is added from the **Plus** instead. Every page with the box also has a Plus
  button in the bottom-right corner — above the bar on a phone (UI-4), and in the same corner on a
  wide screen. A tap opens a **sheet** for
  adding a task with the same fields the edit sheet has (TASK-66), so more than a title can be set
  before it is saved. On a wide screen the sheet — like a habit's (HAB-25) — opens as a **dialog in
  the middle of the window**, no wider than its fields need, rather than along the whole bottom of
  the screen. On a wide screen the one-line box at the top still adds a title on Enter (TASK-4);
  on a phone the sheet is the only way in. In the sheet,
  Enter in the title — including the phone keyboard's Done/Return — adds the same way (TASK-66).
  Closing the sheet without adding keeps nothing. Procrastination mode is started from **Modes**
  (JUST-1, MODE-3), not from beside the Plus. Its actions are the same row of icons (UI-63).
- **UI-55** On every page that lists tasks, pressing **N** opens the add sheet too, so a keyboard
  reaches it without Tabbing to the Plus. Typing in a box, or holding a modifier, leaves `N` alone —
  it is a letter then, not a shortcut. Habits has **H** instead (UI-56).
- **UI-56** Pressing **H** opens the add sheet for a **habit** — daily, named for a habit (HAB-24).
  From anywhere else in the app it opens Habits first, then the sheet. Typing in a box, or holding a
  modifier, leaves `H` alone, as with `N` (UI-55).
- **UI-57** Pressing **R** opens **Rewards** (RWD-19). From anywhere in the app; typing in a box, or
  holding a modifier, leaves `R` alone, as with the other letter shortcuts (UI-55, UI-56).
- **UI-72** Pressing **C** opens **Cases** (CHST-22). From anywhere in the app; typing in a box,
  or holding a modifier, leaves `C` alone, as with the other letter shortcuts (UI-55, UI-56, UI-57).
  It is the one page under Rewards with its own letter: it is the only one with something waiting on
  it, and a key is worth least the longer it goes unnoticed (CHST-22).
- **UI-58** Pressing **P** on **Today** starts **Procrastination mode** whenever its switch on
  Modes would (JUST-1), and ends it while the mode is on (JUST-8). Elsewhere, or while there is
  nothing to focus on (MODE-6), `P` does nothing. Typing in a box, or holding a modifier, leaves
  `P` alone, as with the other letter shortcuts (UI-55, UI-56, UI-57).
- **UI-60** On a phone, **swiping a task row** is a shortcut to put it off or remove it: **right**
  uncovers an orange calendar and, let go there, opens a sheet of the task's **day choices** — the
  same quick days, calendar and hour as the menu's date panel (DUE-14) — so the task can be moved
  to another day. Picking a day saves it and closes the sheet; closing it any other way changes
  nothing. Where no day can be picked, the sheet says why (DUE-27). A swipe right never completes
  a task: that is the box's job. **Left** deletes it the same way the sheet's Delete does — into
  the trash, with the undo toast (TRASH-1, TRASH-3). A short swipe snaps back and does nothing.
  Vertical still scrolls the list, and a hold still picks the row up to move it (TASK-39). The first
  tap in the day sheet counts, though the swipe that opened it ended on the row.
- **UI-61** On a phone the app runs to the edges of the screen and keeps clear of what is in the way
  there: the page starts below the notch and keeps off the rounded corners when the phone is turned,
  the bottom bar (UI-4) grows by the height of the home indicator so its tabs sit above it, and the
  Plus, the notices and the sheets keep the same clearance. Every control answers a touch with a
  **pressed look of its own** — a row or a button darkens, a tab's mark, the Plus and the completion
  box shrink a touch — rather than the browser's grey flash. Buttons that are a page's only way on —
  Settings' **Sign out**, **Export** and **Import**, the **Lists** and **Trash** at the foot of Tasks
  (UI-34), **Add** beside a new list or tag — are a thumb's height.
- **UI-62** On a phone every box that takes typing — the add sheet's title, a task's title, a checklist item, a tag, a
  list's name, a redemption, the time and the reward — is set in type at least 16 pixels high, so the
  phone does not zoom the page in when one is tapped. On a wide screen they stay compact with the
  rest of their panel (UI-40).

## Navigation

- **UI-7** Thirty-nine views: **Today**, **Tomorrow**, **Week**, **Month**, **Tasks**, **Inbox**, **Habits**,
  **Rewards** with **Cases**, **History**, **Prizes**, **Wishlist** and **Rules** under it (RWD-30),
  **Level** (LVL-10), **Lists**, **Goals** (GOAL-16), **Modes** with a page for each of **Procrastination**, **Warm-up**, **Nudge** and
  **Check-in** under it (MODE-1), **Organize** with **Tags** and **Notes** (NOTE-1) under it
  (UI-81), **Reflect** with **Balance** (BAL-1), **Areas of life** (AREA-1), **Activity log** (ACT-1), **Journal** (JRN-1) and
  **Assistant** (AI-1) under it (UI-83), **More**,
  **Notifications** (NOTIF-1), **Trash**, **Settings** with **Account**, **Today's blocks**, **Features**, **Appearance**
  and **Contact** under it (UI-35), and a view for each list, opened from Lists, one for
  each tag, opened from Tags, and one for each goal, opened from Goals (GOAL-10). Each is named and carries an
  icon — every tag's view the same `#` as Tags, every list the same folder as Lists, every goal the same target as Goals, **Habits**
  the looping arrows a repeating task wears (HAB-1), and each mode the glyph it wears everywhere
  else. On a phone **Goals**, **Modes**, **Organize**, **Notifications** and **Settings** are
  reached from **More** (UI-45), and **Reflect** has a tab of its own (UI-88); the sidebar gives each an entry of
  its own, Modes with each mode under it (MODE-7), Organize with Tags and Notes under it (UI-81),
  Reflect with Balance, Areas of life, the Activity log, the Journal and the Assistant under it (UI-83), and has no More
  (UI-30); **Rewards** has an entry of its own in
  the sidebar and a tab of its own on a phone, with its pages under both (UI-30, UI-32, UI-67). See
  [Views](views.md), [Lists](lists.md), [Goals](goals.md), [Habits](habits.md),
  [Rewards](rewards.md), [Tags](tags.md), [Notes](notes.md), [Balance](balance.md), [Areas of life](areas.md),
  [Activity log](activity-log.md), [Journal](journal.md), [Assistant](assistant.md), [Modes](modes.md) and
  [Notifications](notifications.md).
- **UI-30** In the sidebar the views come in eight groups, by what they are for, with a thin line
  between each:
  - **when** — the period views, **Today**, **Tomorrow**, **Week** and **Month**;
  - **the work and where it is filed** — **Habits**, **Tasks**, **Lists** and **Goals** (GOAL-16);
  - **what pushes it along** — **Level** (LVL-10), **Rewards** and **Modes** (MODE-1);
  - **Organize**, with **Tags** and **Notes** (NOTE-1) under it (UI-81);
  - **Reflect**, looking back at the day, with **Balance**, **Areas of life**, the **Activity log**, the
    **Journal** and the **Assistant** under it (UI-83);
  - **Notifications** (NOTIF-1), with how many notices are waiting (UI-82);
  - **Trash**;
  - **Settings**, with **Account**, **Today's blocks**, **Features**, **Appearance** and **Contact** under it
    (UI-35).

  A group whose every page is switched off (FEAT-2) is left out whole, so two lines never meet with
  nothing between them. There is **no More**: every page on More's page has an entry here, so it
  would only be a click on the way to one of them (UI-45). **Lists**, **Rewards**, **Modes**,
  **Organize**, **Reflect** and **Settings** each keep their pages indented under them — the **Inbox** and every
  list (LST-13), the **Cases**, **History**, **Prizes**, **Wishlist** and **Rules** (RWD-30),
  **Procrastination**, **Warm-up**, **Nudge** and **Check-in** (MODE-7), **Tags** and **Notes**
  (UI-81), and **Balance**, **Areas of life**, the **Activity log**, the **Journal** and the **Assistant** (UI-83), and Settings' five pages (UI-35). Each of the six has a
  **chevron at its end that folds them away** and
  opens them again, without leaving the view you are on. Open, the page you are on is marked
  itself; folded, the entry above stands for it. All start open but **Settings**, which is seldom
  needed and starts folded, and how they are left is kept on this device (STORE-31). **Tags** has nothing folded under it: a
  tag's view has no entry of its own, and **Tags** stays marked while one is open (TAG-17). The
  same six are drawn again as a strip across the top of their own pages (UI-84).
- **UI-84** Each of the six sections with pages under it in the sidebar (UI-30) — **Lists**,
  **Rewards**, **Modes**, **Organize**, **Reflect** and **Settings** — has a **strip across the top of its pages**:
  a row of pills, each an icon and a name, the section's own page first and then the pages under it
  in the sidebar's order, with the one you are on filled in. Tapping a pill goes to that page. The
  strip is on the section's own page and on each page directly under it: the Inbox and every list,
  the five rewards pages (RWD-30), each mode's page (MODE-7), Tags and Notes, Balance, Areas of life, the Activity
  log, the Journal and the Assistant, and Settings' five pages (UI-35). A goal's tasks and a tag's are a step further down, under Goals and Tags, and
  have a link back instead (UI-85). It is on a
  phone and a wide screen alike: a phone has no sidebar, so it is how to step between them there,
  and on a wide screen it saves going back to the sidebar to do it. The pills are a thumb's height
  on a phone and compact on a wide screen (UI-49). A strip longer than the screen is **scrolled
  sideways** rather than wrapped onto a second line, so the page itself is not pushed down, and a
  long list's name is cut short with `…` rather than widening its pill. Opening a page brings **its
  pill into sight**: a strip scrolled sideways is moved just far enough that the pill of the page
  you are on is inside it, so Check-in or the last of the lists is never marked out of view past
  the edge of a phone. Only the strip moves; the page still opens at its top (UI-80). A page switched off on
  Settings has no pill (FEAT-2), and a section left with nothing under it has no strip, as one pill
  would go nowhere. On a task view the strip sits above the box for adding a task, over the work
  rather than the rail. Cases keeps the dot saying a key is waiting (CHST-22).
- **UI-85** A **goal's tasks** (GOAL-10) and a **tag's** (TAG-13) are a step below a section's
  pages and have no strip (UI-84), so a **link back** sits where the strip would be: a chevron
  pointing left and the name of the page they were opened from — **Goals** or **Tags**. Tapping it
  goes there, as back does (UI-37), which matters most where nothing on screen goes back: an app
  added to a phone's home screen has no back button of its own. A screen reader hears it as
  *Back to Goals*. It is drawn as the strip's pills are, a thumb's height on a phone and compact on
  a wide screen (UI-49). No other page has one: a section's pages step between themselves on the
  strip, and the rest are reached from the bar or the sidebar.
- **UI-8** The view you are on is marked, in the sidebar, the pinned tabs (UI-75) and the bottom bar
  alike.
- **UI-32** The bottom bar has six tabs — fewer where a page is switched off, the rest sharing the
  bar (FEAT-2) — each an icon over its name, from left to right:
  **Rewards** (UI-67), **More** (UI-45), **Reflect** (UI-88), **Tasks** (UI-43), **Habits** and
  **the period** (UI-33). Settings has no tab: it is the last row on More's page (UI-45). The Rewards tab goes to how the points stand and stays marked on any of the
  rewards pages, which are reached from its own menu (UI-67) and from the strip across the top of
  them (UI-84).
- **UI-33** Today, Tomorrow, Week and Month share the last tab. It shows the one last on screen —
  Today to begin with — and a tap goes to it. **Holding it down**, or **tapping it again** while one
  of them is on screen — so a double tap from anywhere — opens a menu above it, as a panel on the
  bar (UI-66), to switch between Today, Tomorrow, Week and Month, **each with its icon**; letting go of a hold
  does not also go to
  the tab. A right-click, the context-menu key or Shift+F10 open the same menu, and so does Enter
  on the tab while its period is on screen, from the keyboard starting on its first item. It closes
  as a task's menu does (UI-31), and on a tap on the tab while it is open, which does not open it
  again.
- **UI-34** The bar has no tab for the lists or the trash. **Tasks** ends with a **Lists** and a
  **Trash** button instead, the Tasks tab's menu has them too (UI-43), **More's page links to
  Lists** for anyone who does not know the tab's menu is there (UI-45), and **Tasks** stays marked
  while either is open, or one list or the Inbox. The sidebar keeps its own entries, so the buttons
  are only on a phone.
- **UI-35** **Settings** is a short list of **pages**, each a row with its icon, and under them the
  **version** of the app that is open — `MAJOR.MINOR.PATCH` from `package.json`, baked in when the app
  is built. The number is bumped with each change to the app (patch for a small fix, minor for a
  feature, major when something breaks for the person using it). In order:
  - **Account** — the signed-in account and the way out (AUTH-9), and under them **Backup**:
    exporting the account to a file and importing one back (BAK-1, BAK-4).
  - **Today's blocks** — which of the day's tasks must be done, and which can wait (LIST-30).
  - **Features** — a switch for each part of the app that can be done without (FEAT-1), in groups
    under small headings by what the parts are for (FEAT-11), and under a
    part with settings of its own, those settings, folded under its switch (FEAT-10): **Show habit
    details by default** under Habits (HAB-23); **Count unrewarded tasks** (CHST-32) under Cases,
    and **Practice mode** (CHST-21) after it only where a build offers it.
  - **Appearance** — the **Theme** (UI-63), the **Language** (LANG-3) and **Show task details**
    (UI-42), this device's alone (STORE-30).
  - **Contact** — how to write to the author (UI-87).

  The pages are under Settings in the sidebar (UI-30) and in the strip across the top of each
  (UI-84), and have addresses of their own, as `#/settings/today` (UI-36). Each holds everything it has
  open on the page; only a feature's own settings start **folded**, so the features read as a list, and
  how they are left is kept on this device (STORE-57). Anything new to set goes on the page it belongs
  to, and a setting of one part of the app under that part's switch. What belongs to one
  **mode** is set on that mode's own page instead, not here (MODE-12): the nudge's span and the hours
  it may speak in are read beside what the nudge does (NUDGE-9).

  Every section starts **open**, so the page shows everything the first time it is opened, and a
  feature's own settings start **folded**, so the features read as a list. What is folded is kept
  on this device (STORE-57), as the sidebar's groups are (STORE-31): a phone and a desktop are each
  folded their own way, and the page opens as it was left. Anything new to set goes in the section
  it belongs to, and a setting of one part of the app under that part's switch, rather than on a
  card of its own. What belongs to one
  **mode** is set on that mode's own page instead, not here (MODE-12): the nudge's span and the hours
  it may speak in are read beside what the nudge does (NUDGE-9). Under those, the **version** of the app that is open — `MAJOR.MINOR.PATCH` from `package.json`,
  baked in when the app is built. The number is bumped with each change to the app (patch for a
  small fix, minor for a feature, major when something breaks for the person using it).
- **UI-36** The view you are on is **in the address** — `#/week`, `#/habits`, `#/inbox`,
  `#/rewards/wishlist`, `#/level`, `#/list/{id}`, `#/goal/{id}`, `#/tag/work` — so reloading the page
  keeps you on it, and a bookmark or a link opens on it. An address naming no view opens on Today.
- **UI-37** **Back goes one level up**, not to the view before. The views make a tree: at the top
  the bar's tabs — the period views, Tasks, Habits, Rewards, More and Reflect; under Tasks the
  Lists page and the Trash (UI-34), and under Lists the Inbox and each list; under Rewards its five
  pages (RWD-19); under More Goals, the Level, Modes, Organize, Notifications and Settings (UI-45); under
  Goals each goal's tasks (GOAL-10); under Modes each mode's page (MODE-7); under Organize Tags and Notes (UI-81); under Reflect Balance, the
  Activity log, the Journal and the Assistant (UI-83); under Settings its five pages (UI-35); and under Tags each tag's tasks. So from a mode's page back
  goes to Modes, then to More; from Appearance to Settings, then to More; from the Journal to Reflect; from a list to
  Lists, then to Tasks; and from a tab back **leaves the app**, as it leaves any other. It is the
  same wherever you came from — a phone's back button, the browser's, or a keyboard's — and the
  same after a reload or from a link: nothing is kept of the views you went through, so back never
  retraces them, and the history does not pile up as you move around. A sheet over the page sits
  **above** that ladder (UI-71): back closes it first.
- **UI-80** Every view **opens at its top**. Scroll down a page and go to another — from the bar,
  the sidebar, a tab, a link on the page or with back (UI-37) — and the new page starts at its first
  line, not as far down as the last one was. Going to a task or habit on another page (TIME-20) still
  brings it into view, and the Assistant opens on its latest turn (AI-7). Reloading starts at the top
  too.
- **UI-43** The **Tasks** tab has a menu of its own, opened as the period tab's is (UI-33): held
  down, or tapped again while Tasks is on screen, and closed by a tap on Tasks while open. It holds
  what the sidebar has in its place, laid out as the sidebar lays it out (UI-30) — **Lists**, with
  the **Inbox** and every list **indented under it** in the sidebar's order, then a line and
  **Trash**, each entry with its icon — so any list is two taps from anywhere, however long Tasks
  runs, and no heading repeats the name of the entry above it. Choosing one goes there. From any
  other view, a list's included, a tap on Tasks goes to Tasks.
- **UI-67** The **Rewards** tab has a menu of its own, opened as the Tasks tab's is (UI-43): held
  down, or tapped again while how the points stand is on screen, and closed by a tap on Rewards
  while open. It holds what the sidebar has in its place, laid out as the sidebar lays it out
  (UI-30, RWD-19) — **Rewards** itself, with the **Cases**, **History**, **Prizes**, **Wishlist**
  and **Rules**
  **indented under it**, each entry with its icon — so any of the six pages is two taps from
  anywhere, however long a page of history runs. Choosing one goes there. From one of the pages
  under Rewards a tap on the tab goes to how the points stand, as it did before the menu: a tap
  only opens the menu where it has nowhere further to go. The strip across the top of the rewards
  pages stays (UI-84), for anyone who does not know the tab's menu is there, as **Lists** is on
  More's page as well as in the Tasks tab's menu (UI-34, UI-45).
- **UI-88** **Reflect** (UI-83) has a **tab of its own** on a phone, marked with its crescent moon,
  between More and Tasks (UI-32), so the Journal and the Activity log — written in every day — are
  not behind More. A tap goes to Reflect's page, and the tab stays marked there and on **Balance**,
  **Areas of life**, the **Activity log**, the **Journal** and the **Assistant**; More does not. It has a menu, opened
  as the Rewards tab's is (UI-67): held down, or tapped again while Reflect's page is on screen, and
  closed by a tap on Reflect while open. It holds **Reflect** with its five pages **indented under
  it**, each with its icon, so any of them is two taps from anywhere. A screen reader hears what the
  menu holds on the tab. A page switched off is not in the menu, and the tab goes once all four are
  (FEAT-2). Reflect is at the top of the views (UI-37): back from it leaves the app, as from any tab.
- **UI-66** A tab's menu (UI-33, UI-43, UI-67) opens as **a panel across the width of the screen, rising
  from the bar and resting on it** — not as a slab floating over the middle of the page, which
  belongs to neither the list behind it nor the bar that opened it. It **stops at the bar** rather
  than covering it, so the tab it came from is still there and still marked (UI-8); the page above
  it is **dimmed** instead, which says the panel is the thing to answer and leaves somewhere plain
  to tap it away. A strip of that dimming is always left, however many lists the panel runs to: past
  that it scrolls inside itself. It has a **handle** at its top, as a sheet does (UI-48) — pulled
  down it goes, and a tap on it closes it, so a screen reader has a button for it. It closes on the
  dimming, on Escape, on a tap on the bar, and on choosing something (UI-9). The items are the
  thumb-sized ones every phone menu has (UI-49). A task's menu is unchanged: it still opens at the
  pointer (UI-31).
- **UI-68** While a sheet (UI-48, UI-54) or a tab's panel (UI-66) is over the page, **the page does
  not scroll**; the moment the last of them is gone, it scrolls again. This holds however they were
  stacked and in whatever order they closed — a picker's sheet over a task's sheet (UI-64), a
  sheet and a panel at once, all of them closing in one go — so the page is never left stuck until
  a reload. The page is held once, by a count of what is over it, not once per sheet.
- **UI-71** While a sheet is over the page (UI-48, UI-54, UI-64), **back closes the sheet** rather
  than climbing a view or leaving the app (UI-37). A picker's sheet over a task's sheet (UI-64)
  closes first, leaving the one it came from. Closing the sheet any other way (UI-9, UI-48) drops
  that extra step, so the next back is the same as if the sheet had not been opened. It is the same
  wherever back comes from — a phone's back button, the browser's, or a keyboard's.
- **UI-45** The bar has no entry for Goals, the Level, Modes — each mode's page — Organize — the tags and the notes — Notifications or Settings:
  they are under **More**, a tab marked with three dots. More is **on a phone only** — the sidebar
  lists each of them itself, and so has no More (UI-30, UI-81).
  **A tap opens More's page** — eight links, **Lists**, **Goals** (GOAL-19), **Level** (LVL-10), **Modes**, **Organize**,
  **Reflect**, **Notifications** and **Settings** (UI-35), in the sidebar's order, each with its icon, large enough
  for a thumb (UI-49) and a chevron at its end marking it as a page to go to. The **Modes** row says
  how many modes are on — `2 on` — so whether any is can be seen without opening it (MODE-1).
  Choosing any of them goes there.
  **Lists** and **Reflect** are only ways in: Lists is reached from the Tasks tab as well (UI-34,
  LST-24) and Reflect has a tab of its own (UI-88), so **Tasks** or **Reflect** is what stays marked
  once one of them is open, and More is not, or two tabs would be marked at once. **More** stays
  marked while its own page, Goals or a goal's tasks, the Level, the Modes page or one mode's page,
  Organize or anything under it — the Tags page, a tag's view, the Notes page — Notifications or
  Settings, or a page of it, is open; in the sidebar those mark themselves (TAG-17, UI-81, MODE-7). With Settings on
  it, More is always there, however much else is switched off (FEAT-2). The views
  are one tree on both (UI-37), so on a wide screen back from one of them still climbs to More's
  page, which opens there as it does on a phone, with nothing in the sidebar marked — as back from
  Lists climbs to Tasks. Procrastination and the warm-up were rows
  here while they were switches with nothing to say; each has a page of its own now (MODE-5), as the
  rewards took a tab of their own once a phone's bar had room (UI-32, RWD-19). Its address is
  `#/more` (UI-36).
- **UI-81** **Organize** gathers **Tags** (TAG-18) and **Notes** (NOTE-1) — what files the work,
  kept apart from the work itself. In the sidebar it is a group of its own, after the group with
  Rewards and Modes, with the two **indented under it** and a chevron that folds them away (UI-30).
  Clicking **Organize** itself opens **its page**, at `#/organize` (UI-36): two links, **Tags** and
  **Notes**, in the sidebar's order, drawn as More's are (UI-45), under the strip across the top of
  Organize's pages (UI-84). On a phone it is a row on More's page, so Tags is two taps from More,
  and **More** stays marked on Organize and everything under it. A page under it switched off on
  Settings is not listed, and Organize goes from the sidebar and from More once both are off
  (FEAT-2). **Modes** was once under it too; it is an entry of its own now (MODE-1), since what
  changes how the work goes is not a way of filing it.
- **UI-82** While any notice is **waiting** (NOTIF-3), **Notifications** says how many: a number at
  the end of its entry in the sidebar — `3` — and `3 waiting` at the end of its row on More's page,
  before the chevron. A screen reader hears the entry as *Notifications, 3 waiting*. With nothing
  waiting there is no number at all, not a `0`. The count follows the notices as they are, so one
  answered anywhere takes it down at once.
- **UI-83** **Reflect** gathers **Balance** (BAL-1), **Areas of life** (AREA-1), the **Activity log** (ACT-1), the
  **Journal** (JRN-1) and the **Assistant** (AI-1) — looking back at the day, at where the time went,
  which parts of life the work reached and what was good in it, and at what to do next from there, kept apart from the work itself. It is marked with a crescent moon and a star, the evening the day
  is looked back on from. In the sidebar it is a group of its own, after Organize, with the five
  **indented under it** and a chevron that folds them away (UI-30). Clicking **Reflect** itself opens
  **its page**, at `#/reflect` (UI-36): five links, **Balance**, **Areas of life**, **Activity log**, **Journal** and **Assistant**,
  in the sidebar's order, drawn as More's are (UI-45). On a phone it has **a tab of its own** in the
  bar, with a menu of its pages (UI-88), and is a row on More's page as well. A
  page under it switched off on Settings is not listed, and Reflect goes from the sidebar, the bar
  and More once all five are off (FEAT-2) — Balance and Areas of life going with Tags too (FEAT-4).
- **UI-87** **Settings** has a **Contact** page, its last (UI-35): a sentence asking for a question,
  an idea or something that does not work, and under it a button, **Write on Telegram,
  @olexandr13**, with a speech bubble in front of the words. It opens the author's Telegram in a new
  tab; nothing in the app changes when it is pressed. It is on Settings alone, on a wide screen and
  on a phone: the sidebar and More's page have no link to it.

## Pinned tabs

- **UI-75** On a wide screen a strip of **tabs** runs across the top of the work, right of the
  sidebar, with a thin line under it. It keeps the pages used most a click away, as a browser's
  tabs do; the sidebar still lists everything. The **pinned tabs** come first, in the order they
  are arranged (UI-78). After them comes **the page you are on**, if it is not pinned: an
  outlined tab rather than a filled one, there only while you are on it. So the strip always shows
  where you are, and exactly one tab is marked (UI-8). A tab is **a fixed page**: clicking it
  always opens the page it was pinned on, and going somewhere from the sidebar never changes the
  tabs. Each tab carries the page's icon and name, as the sidebar draws them. The tabs share the
  strip's width: each is as wide as a name needs, up to a limit, and all of them narrow together
  when there are many, the names shortened and the icons kept. Room for the outlined tab is kept
  at the end even while the page you are on is pinned, and both kinds of tab are the same height,
  so going between a pinned page and one that is not moves no tab and nothing below the strip. A
  phone has no strip: its bar is its navigation (UI-4).
- **UI-76** To pin the page you are on, click the **pin** at the end of its outlined tab. It
  becomes a pinned tab, last in the strip. To unpin a tab, click the **×** at its end. The × shows
  on the tab marked, and on any other while the pointer is over it or the keyboard reaches it.
  Unpinning **is not asked about**: pinning again is one click. Unpinning the page you are on
  leaves it in the strip as the outlined tab, with the pin where the × was.
- **UI-77** **Any page can be pinned**: a period, Tasks, Habits, a list, the Inbox, a tag's tasks,
  Rewards or one of its pages, Organize, Tags, Notes, Modes or one mode's page, Balance, the
  Activity log, the Trash or Settings. A pinned tab whose page is **switched off** on Settings is not drawn (FEAT-2), nor one
  whose list has been deleted or whose tag no task carries any more; it is still pinned, and comes
  back with its page. A **Cases** tab carries the dot for a waiting key, as the sidebar's entry
  does (CHST-22). While Procrastination mode is on, every tab but a **Today** tab is softened, as
  the sidebar's entries are (JUST-5).
- **UI-78** **Drag a pinned tab** left or right to change the order. The others make way, and it
  lands where it is let go. The page you are on, unpinned, stays at the end. A tab is picked up
  only once the pointer has moved a few pixels, so a click still opens it. It is picked up by the
  pointer only: on a tab, **Space** and **Enter** open it.
- **UI-79** Pressing **1** to **9** opens the first to ninth tab in the strip, counting the
  outlined tab when there is one. It works from anywhere on a wide screen; typing in a box, or
  holding a modifier, leaves the number alone, as with the letter shortcuts (UI-55, UI-57). A
  number with no tab does nothing.

## Popovers

- **UI-9** Panels that open in place — the schedule (date and repeat), time, tag, list and reward pickers, a task's menu, the menus
  of the bottom bar's tabs (UI-66), the View panel (UI-41), a phone's task sheet (UI-48), and the add
  sheet (UI-54) — close on a click outside them or on Escape. A sheet opened from a panel, as an
  **i**'s (UI-73), is not outside it: closing that sheet leaves the panel as it was. A sheet also closes on back (UI-71). The tags offered while typing
  `#` in a description close on Escape too, but a click outside is leaving the description (TAG-9).
- **UI-10** Escape inside an open panel closes the panel rather than reaching anything behind it.
- **UI-40** A panel's buttons are **compact** and the same in every panel — its choices, a
  stepper's **−** and **+**. A panel is a quick aside beside its button, kept inside the window's
  gutter and brought into view, so nothing in it outweighs the screen behind it. Once open it
  **stays where it is on the screen** while the row it hangs off moves — an hour picked in it can
  carry the row into the Overdue run or out of it (TASK-68) — since the next click is aimed at where
  the panel was; it goes with the page only as the page scrolls. On a phone a menu's items are the
  exception (UI-49), and so is a panel opened from inside a sheet (UI-64).
- **UI-15** A description is **not** a popover: on a wide screen it opens as an area inside the row, pushing the list
  down rather than floating over it, and a click outside keeps what was written instead of
  dismissing it. On a phone it is in the sheet (UI-48).
- **UI-16** A checklist opens the same way. The checklist sits above the description, being the
  parts of the task rather than a note about it.

## The task row

- **UI-17** A row at rest is the completion box, the title and its tags, the controls holding
  something and the clock (UI-18), and the delete button.
  Clicking anywhere on the row **opens what the task holds** — its checklist and its description,
  both at once — and spells its date or repeat rule and its checklist count out under their buttons (UI-27). Clicking a task is asking to see the whole
  of it, not to be handed buttons to press. It all goes again when you click the row again (UI-28),
  click away, press Escape, or click into another row. Escape does it wherever the focus is — a
  click on the row leaves it on the page, not on the row — unless a panel or an edit box on the row
  has it first (UI-10). On a phone a tap opens that as a sheet instead of growing the row (UI-48).
- **UI-18** A resting row shows the controls that **hold something**, and no others — the schedule
  (the date, or the rule on a repeating task, DUE-13), the checklist, the time (TIME-10), the reward
  (RWD-5), a high or low priority (TASK-62), the description — tinted (UI-26), so the list reads as what its tasks carry rather than as
  rows of the same empty buttons. The **clock** is the one exception, **out on every row** set or
  not, plain while empty, so logging time is a click on it and one in its panel, without waking the
  row first (TIME-10). A task with nothing set is its title and its clock. Waking the row brings
  the other empty ones out (UI-17), so the task being worked on has every control one click away, and they
  go again when it rests. A control's **slot keeps its place and its width while it is empty**
  (UI-27), so an icon means the same thing in the same column on every row, however much the rows
  beside it hold. Deleting is always on show, at the far end of the row, so it keeps its place as the
  row wakes and rests. On a phone the rest row is the box, the title and **marks** for what is set
  (UI-50); the controls themselves live in the sheet a tap opens (UI-48).
- **UI-50** On a phone, a resting row shows **tinted icons** for what the task carries — the
  schedule (calendar, or looping arrows once it repeats), the checklist, the clock, the star, the
  flag of a high or low priority (TASK-62) and the description — **set ones only**, and **not as buttons**: a tap on them is a tap on
  the row and opens the sheet (UI-48). Empty ones stay off, so a task with nothing set stays the
  box and the title alone. Tags have no resting mark: they are in the sheet (TAG-16). An overdue date is red, as on a wide screen (DUE-10). A task put off again and again
  carries its **Put off 2×** beside the title, as on a wide screen (DUE-29). The words those
  icons stand for are inside the sheet (UI-48), and on the row only once **Show task details** is
  on (UI-42) — all but the priority's, whose flag is enough (TASK-62).
- **UI-27** The controls **line up down the list**: each is its icon alone, in a slot of its own
  that sits in the same place on every row, whatever the rows beside it hold — and whether or not
  the control is there, an unset one other than the clock leaving its slot empty at rest (UI-18). A slot is **no wider than the button in it** — an icon with no words
  beside it is padded to a square — and a small gap is between one slot and the next, enough that each icon
  reads as its own button while the controls still sit together and read as one group at the end of the row rather than as buttons scattered along it. The list and the
  tags have no slot at all on the resting row: they are set from the task's menu (LST-14, TAG-7),
  from a strip on the woken row (UI-53). On a phone the rest row
  has no control slots; the clock, the reward, the list, the tags and the priority are set from the sheet a tap opens
  (UI-48, TIME-10, RWD-8, LST-23, TAG-16, TASK-63), and set ones still read at a glance as marks on the row
  (UI-50) — the tags being the exception, with only the button in the sheet (TAG-16). What a control holds — the due date
  (DUE-5) or the repeat rule (RPT-17), the checklist count (CHK-5), the time (TIME-12), the reward (RWD-7), the priority (TASK-62) — is not put
  beside its icon but on a **line of details under the task's line**, in muted small text, each
  detail **under its own button**, centred on it and free to run wider than it. The task's tags,
  having no button at rest, are on that line under the title, starting where it does (TAG-12), and
  **Inactive** after them (TASK-78). The line belongs
  to the **woken row** only, unless **Show task details** is on (UI-42) — and on a phone, where a
  tap opens the sheet rather than waking the row, to that option alone: without it the tinted icons
  say what is set, so every resting row is the same single line high, dated or not. The schedule's detail, the first,
  ends under its button instead of centring on it and runs left over the title's column, the tags
  there giving up room to it, so however long a rule is it never reaches the details beside it. The priority's, the last, starts
  under its button and runs right, below the description's, which has no detail (TASK-62). A woken row with nothing to
  spell out has no such line. The line is part of the task's own line (UI-28).
- **UI-53** On a wide screen, waking a row also brings a **strip of the menu's actions** under the
  task's line — list (once there is one to choose), tags, inactive and Duplicate — so those need not
  wait for a right-click (UI-31, LST-14, TAG-7, TASK-76, TASK-51). They sit as **icons on one row**,
  each naming itself on hover, and rest with the row. **No day is set from the strip**: the schedule
  control on the row's own line, out on every woken row (UI-18), opens the date panel (DUE-9), which
  holds the quick days, the calendar and the skip in one place, so the same days are not offered
  twice a row apart. Using a control here leaves the row open — it is working on the task, not
  finishing with it. A phone already has all of this in the sheet (UI-48).
- **UI-51** A task still to do of **high priority** carries a **thin amber bar on the left of its
  row** (TASK-64) — a quiet mark, not a badge or a tinted whole row — so the list stays readable and
  only high priority tasks stand out at a glance.
- **UI-26** A control with something set is **tinted quietly**, and brightens on hover. Every row
  can carry several, so a strong tint would turn the list into a column of highlights and drown the
  titles. An overdue date is the exception, being a warning (DUE-10). The
  priority's flag is the other, amber when high and grey when low (TASK-62), and so is a high one's bar (UI-51).
- **UI-19** The completion box is the exception: ticking a task off leaves its row as it was. That
  is finishing a task, not settling down to work on it.
- **UI-20** Keyboard focus wakes a row too, so nothing on it is reachable by mouse only. The row
  rests again when focus leaves it. On a phone the controls live in the sheet, so focusing the box
  does not open it.
- **UI-21** The checklist and the description belong to the woken row and rest with it. While it is
  awake the two are independent: either button puts its own away without disturbing the other or
  leaving the row, and brings it back. On a phone both come up with the sheet and rest when it
  closes (UI-48).
- **UI-22** Waking a row never takes the caret. The boxes it opens are there to be clicked into,
  not to start typing in: a row is clicked for many reasons, and two boxes competing for the
  keyboard on each one would be reaching for something they had not been asked for.
- **UI-23** On a wide screen a row is as short as its contents allow — the completion box, one
  line of title, and the small controls beside it. The list is meant to be run down at a glance, so
  every row costs the same and none of it is padding. On a phone the row is taller and the list
  leaves a little more room between one and the next, so a finger lands on the task it aims at
  (UI-47).
- **UI-28** Clicking a woken row **on the task's own line** — anywhere on it that is not the title,
  a control, or an open picker — puts it away again, so a row opens and closes from the same place.
  A finger's tap there opens the task's menu instead (UI-44); a tap anywhere else puts the row away.
  Clicks inside its controls, pickers, checklist or description leave it awake: those are about the
  thing clicked, not the row. On a phone there is no second tap: a tap on the dimmed page closes the
  sheet (UI-48).
- **UI-29** The title takes **only the room its words need, plus 13 pixels past the end** — that
  is where a click edits it (TASK-8). The rest of the line is the row, and a click there opens or
  closes it. Once open, the title's box takes the whole width, so there is room to type. On a phone
  the title on the row is not an edit: a tap there opens the sheet, and the title is edited in the
  sheet (UI-48).
- **UI-31** **Right-clicking a row opens the task's menu** at the pointer — on the other side of it
  where the window runs out — and marks the row's border while it is open, so it is plain which
  task the menu is for. It holds, first, the **Date** row of icons (DUE-14), then a **Priority** group of
  **High**, **Normal** and **Low**, the task's own checked (TASK-63), then **Inactive** (TASK-76), **Duplicate**
  (TASK-51), **Tags**, which opens the tag panel in the menu's place (TAG-7) — each marked with a
  small glyph before its name, a pause, two sheets and the `#` — and, once there are
  lists, a **List** group to file the task in, its own checked (LST-14). Inactive is a mark that is
  on or off rather than one of a set: it is **tinted when it is on**, heard as a toggle, and **not
  ticked** — a tick's column would indent it alone, out of line with the actions beside it. A group
  has a small heading and a line above it;
  a long menu scrolls rather than running off the window. The row stays as it was, at rest or awake:
  the menu is about the task as a whole, not working on it (as UI-19). Choosing an item, Escape, Tab,
  a click outside, scrolling the page or resizing the window closes it; scrolling a long menu itself does not. Right-clicking text being typed in —
  an open title or description — keeps the browser's own menu, which is there for the text. From
  the keyboard, the context-menu key or Shift+F10 opens it under the task's line; the arrow keys,
  Home and End move between items — a group's too, left and right stepping along a row of icons as
  down and up do — and focus goes back where it was when it closes.
- **UI-44** A finger has no right-click, so on a touch screen the task's menu (UI-31) opens at the
  finger by **holding a row** until it is picked up (TASK-39) and letting go without moving — moved
  first, it is a drag, even let go back where it started. The phone's own long press opens nothing
  on a row that can be picked up, so a hold that wobbled too far to pick the row up never opens the
  menu under a finger about to drag; a done row, which cannot be picked up, opens it on one. On a wide screen a **tap on a woken row** on its own line (UI-28) opens it
  too, so a double tap opens it on any row. On a phone a tap opens the sheet instead (UI-48); the
  menu is still there on a hold. It is the same menu, the Date row, Duplicate, Tags and List alike,
  the row staying as it was behind it, and letting go clicks nothing the menu opens over. A mouse
  keeps the right-click.

## The View settings button

- **UI-41** On a wide screen, every view that lists tasks has a **View settings** button beside the add box: a square as tall
  as the box, marked with sliders, opening a panel of how the tasks are shown. A phone has neither the
  box (UI-54) nor this button: its option is on **Settings → Appearance** instead (UI-42). The options hold for
  **every** such view at once — Today, Week, Month, Tasks, the Inbox, each list and each tag — and
  are kept on this device (STORE-30). Each option is a **switch**: the whole line is the switch —
  an icon, its name, a line under the name saying what it does, and the track at the end, blue when
  on, whose icon takes a set control's tint. Like the pickers there is nothing to confirm: a change
  shows at once and the panel stays open for the next. The button lights up while its panel is open,
  and is tinted while anything in it differs from how the app starts, as a set control is (UI-26).
  The panel sits **above** the list under it, so a row's controls never show through.
- **UI-42** **Show task details** puts the line of details (UI-27) under **every row**, at rest as
  well as woken: the date or the repeat rule, the checklist count, the time, the reward, the priority and the tags. Nothing
  else changes — a row's checklist and description still come up only when it is clicked into
  (UI-17). Off, which is how the app starts, the details are the woken row's alone. It is set from
  the View settings button (UI-41) and from **Settings → Appearance** (UI-35), the same option in
  both, kept on this device (STORE-30) — so a phone, which has no View settings button, turns it on
  there, and a phone and a desktop can each be set their own way. On a **phone** the details are a
  **line of their own under the title**, starting where it does, in small grey words a size up from a
  wide screen's: the **tags** first, then inactive, then the date or rule, the checklist
  count, the time, the reward and the priority, wrapping onto a second line rather than cutting any off. The tinted
  marks stay beside the title (UI-50); the line is labels, not controls, so a tap on it opens the
  sheet as a tap on the row does (UI-48). Off, a phone's row is the box, the title and its marks,
  and the words are in the sheet (UI-6).

## Everywhere

- **UI-11** Dark mode follows the system unless a theme is picked on Settings (UI-63) — the
  browser's own parts too, such as scrollbars and the caret.
- **UI-12** Every control carries a name for a screen reader, and one that names its task where
  several of the same control are on screen at once.
- **UI-13** Toggles report whether they are on — the completion box, the repeat kinds, the weekday
  chips.
- **UI-69** Every box that is typed into or chosen from — a title, a tag, a list's name, a number of
  points, the day of the month, the backup file — carries a **name for the browser** as well as one
  for a screen reader (UI-12), so its autofill and its developer tools can tell one box from another
  and raise no issue about one they cannot. The same kind of box has the same name wherever it
  appears: a task's title in the add box, in the sheet and in the row alike.
- **UI-73** A page, a settings card or a part of a panel that has something to explain — what it is
  for, how it works, what it takes (TIME-11) — carries an **i** beside its heading rather than the explanation sitting on the page itself: a tap
  opens it in a sheet (UI-48), headed with what it explains — or with a heading of its own where
  that says more, as Cases' does (CHST-22) — **centred**, and closing the same ways any sheet does.
  The **i** itself is always named for what it explains: *About Cases*. The page stays to its controls;
  the words are a tap away for whoever wants them, read once or come back to.
- **UI-24** The box a description is written in reads as a multi-line text box, and the emphasis
  in it is marked up as well as drawn: bold words are heard as bold rather than only seen.
- **UI-25** Lists in that box are marked up as lists, so an item is heard as one of so many rather
  than as a line that happens to start with a bullet. At rest the description is a single control
  that opens the box — reached with Tab and opened with Enter or Space, like any button.
- **UI-38** Every control that **deletes or removes** something — a task, a checklist item, a task
  in the trash for good, a tag, a redemption, a Balance category or a tag bound to one, a record of
  the Activity log — is muted at rest like the controls around it and **turns red under
  the pointer**, so what a click would do is plain before it is done. Closing the undo toast deletes
  nothing, and stays neutral. The sheet's **Delete** (UI-48) is the exception: a word with a bin
  beside it rather than a bare ×, and **red at rest**, since a phone has no pointer to hover over it
  and warn first.
- **UI-74** What cannot be taken back is **asked about first, in a sheet of the app's own**, never
  the browser's confirm, which speaks in the browser's voice under the site's address and reads as
  a fault rather than a question. It slides up on a phone and is a dialog in the middle of a wide
  screen (UI-48, UI-54). Its heading is the question — *Delete the list "Work"?* — and under it,
  a plain sentence each, what saying yes costs and what it spares. Two buttons end it: **Cancel**,
  and one named for what it does — **Delete**, **Empty trash**, **Disable** — red at rest, as the
  sheet's **Delete** is (UI-38). Cancel, Escape, back (UI-71) and a tap outside the sheet all leave
  things as they were. Should what was asked about go elsewhere while the sheet is up — on another
  device — the sheet goes too, there being nothing left to ask. Asked before deleting a list
  (LST-19), a tag (TAG-22) or a prize (RWD-34), emptying the trash (TRASH-10) and disabling the
  warm-up (WARM-9).
- **UI-14** The whole screen is drawn for one moment, so the list order, each row, the three bars,
  the trash countdown and the quote can never disagree about which day it is.
- **UI-86** **A reload keeps the page on screen.** The page as it was left (STORE-68) is shown
  again the moment the reloaded app starts, frozen, while the sign-in is read back and the account's
  data arrives underneath; once nothing on the page is still loading, it fades into the live page in
  a moment — at once with reduced motion. A thin blue line across the top says it is catching up,
  and nothing in it can be pressed: a press always reaches the live page, never a copy that may be
  behind it. It is shown only on the **same view, the same day and the same size of screen** it was
  left on, so it never pictures a page other than the one about to be drawn; a new tab, a closed and
  reopened app, or a page still loading when it was left starts with `Loading…` instead (TASK-20).
  Signed out by then, the sign-in screen is shown at once. Should the page still be loading after
  **six seconds**, it is shown as it is.
- **UI-39** The app's icon, shown in the browser tab, is a **progress ring** about three-quarters full
  around a check, drawn in the app's blue on a dark tile, so it reads well on light and dark tab bars.
  The same icon stands for the app once installed on a home screen or a desktop (OFF-10).
- **UI-63** **Settings** has a **Theme**, under **Appearance** (UI-35): **System**, **Light** or **Dark**, one always chosen, side by
  side as one control. **System** — where it starts — follows the device's light or dark mode, and
  changes with it; **Light** and **Dark** stay put whatever the device is set to. Picking one colours
  the whole app at once, the sign-in screen included, the browser's own parts (UI-11) and the bar a
  phone or an installed app draws around the page. The choice is kept on this device, not in the
  account (STORE-40), and the app **opens in it** — never in the other theme for a moment first.
  The arrow keys move along the three, as in any set of options where one is chosen.
- **UI-64** The **tick** inside a box that is ticked off — a task's row, a habit's card, the head of
  a task's sheet (UI-47), a checklist item — is drawn **thick, with rounded ends**, like the tick in
  ✅ rather than the thin one a font draws, so it still reads as a tick at the small size a row draws
  its box. It is the same mark wherever a box is ticked off, white on green when done and a faint
  green when a time goal says the task is ready to be (TIME-5) or its checklist is through
  (CHK-32).
- **UI-65** A **tick lands** where it was clicked. The box answers the click at once — it flashes a
  lighter green and bounces, the mark (UI-64) sweeps in rather than appearing whole, and a green ring
  opens past the edge and fades — and the **task is left where it is** while that plays, for half a
  second. Only then is it ticked off: it greys out and is struck through (TASK-16), and sinks under
  the work still to do (TASK-17) — bar a repeating one in the Inbox or a list, which keeps its
  place (TASK-80) — once the tick has landed rather than sliding away from under it.
  **Clicking the box again before the tick lands takes it back**, and nothing was done. A box that
  will not finish the task at all — its checklist still having a part to do (CHK-11) — plays no
  flourish and starts no wait: it turns the click down there and then, and the row says why
  (CHK-31). Taking a tick
  back from a task already done (TASK-15) happens at once and without the flourish: undoing
  something is quiet. A device asking for less motion is given neither the flourish nor the wait —
  its tick is done as it is clicked.

---

**Where it lives:** `src/app/TasksScreen.tsx` (the three areas), `src/app/taskActions.ts` (everything a
row, a habit card or a task's sheet can do to its task), `src/app/components/TaskItem.tsx` (the
row at rest and awake), `src/app/components/TaskSheet.tsx` and `src/app/components/BottomSheet.tsx` (a
phone's look at a task, and a wide screen's dialog), `src/app/components/SheetActions.tsx` and
`src/app/components/InfoIcon.tsx` (the row of icons, the line of what is set, and the **i** that
names them, UI-63), `src/app/components/InfoButton.tsx` (the **i** beside a heading that opens a
sheet with what the page explains, UI-73), `src/app/components/ConfirmSheet.tsx` (asking before what
cannot be taken back, UI-74), `src/app/sheetDrag.ts` and `src/app/useSheetDrag.ts`
(pulling a sheet down to close it), `src/app/pageSnapshot.ts` and `components/Loading.tsx` (the page kept through a reload), `src/app/usePhoneLayout.ts` (whether the screen is a phone's, and
how high above the bar the Plus and the notices float), `index.html` (the page running under the
notch and the home indicator), `src/app/components/TaskList.tsx` (the room between rows), `src/app/components/ContextMenu.tsx` (a task's menu), `src/app/components/FloatingPanel.tsx` (a menu or panel floating where the pointer was), `src/app/textOffsetAtPoint.ts` (which character a click landed on), `src/app/components/SideNav.tsx`,
`src/app/components/TelegramLink.tsx` (Settings' link to the author's Telegram, UI-87),
`src/app/components/BottomNav.tsx` (the phone's bar), `src/app/components/AddTaskForm.tsx` (the one-line
add box, the View button beside it and the Plus), `src/app/components/AddTaskSheet.tsx` (the detailed add sheet), `src/app/letterShortcut.ts`
and `src/app/useLetterShortcut.ts` (`N` and `H` open the sheet, `R` opens Rewards, `P` toggles
Procrastination mode), `src/app/components/MorePage.tsx`, `OrganizePage.tsx` and `ReflectPage.tsx` (More's,
Organize's and Reflect's lists of links, drawn by `PageLinks.tsx`), `src/app/components/SectionNav.tsx` (the strip across a section's pages, UI-84, its sections from `sectionOf` in `src/app/view.ts`), `src/app/components/UpLink.tsx` (the link back atop a goal's or a tag's tasks, UI-85, its page from `upLinkOf` in `src/app/view.ts`), `src/app/components/ModesPage.tsx` and `ModePage.tsx` (the modes), `src/app/components/ViewMenu.tsx` (the View
button and its panel), `src/app/components/ViewOptionsMenu.tsx` (the
task views' options), `src/app/useDeviceSetting.ts` (keeping them on this device), `src/app/components/TagPicker.tsx` (the tag panel), `src/app/components/RewardPicker.tsx` (the reward panel), `src/app/components/TimePicker.tsx` (the time panel), `src/app/components/PickerPanel.tsx` (what all of them open: the aside beside a row, the sheet inside a sheet, UI-64), `src/app/usePanelPlacement.ts` (an aside kept inside the window, brought into view, and kept in its place on the screen as its row moves), `src/app/useLongPress.ts` (a press told from a
long press), `src/app/useRowSwipe.ts` and `src/app/rowSwipe.ts` (a phone's swipe to postpone or
delete), `src/app/components/SettingsPage.tsx` (Settings and its pages, and the version on it, from `package.json` via
`vite.config.ts`), `src/app/components/SettingsCard.tsx` (a card on one), `TodaySettings.tsx` (Today's blocks, LIST-30),
`src/storage/settingsLayoutRepository.ts`, `settingsLayoutSchema.ts` and
`localStorageSettingsLayoutRepository.ts` (which features' settings are folded, kept on this device),
`src/app/components/AccountSummary.tsx` (the account on it), `BackupActions.tsx` (the backup on it),
`ThemePicker.tsx` (the theme on it), `FeatureSwitches.tsx` (the features, and a feature's own settings under it),
`CasesSettings.tsx` (Cases' settings under Cases: counting tasks without points, CHST-32, and practice where the build offers it, CHST-21), `src/app/theme.ts` and `src/app/useTheme.ts` (the theme worn by the page),
`index.html` (the theme put on before the page is first drawn), `src/app/view.ts` (the views, and which is above which), `src/app/useView.ts` (the view kept in the address, and back climbing a level), `src/app/overlayHistory.ts` (back closing a sheet rather than leaving the app, UI-71), `src/app/viewIcons.ts` (each
view's icon), `src/app/components/TickIcon.tsx` (the tick in a box that is ticked off),
`src/app/rowControls.ts` (the shape and tones a row's controls share — a thumb's square in a
sheet, UI-59), `src/app/components/CompletionBox.tsx` (the box a task is ticked off in, wherever it
is: how it is drawn, what it is called, and a tick left to land before the task is really done), `src/app/panelControls.ts` (the size a panel's buttons and lines share — larger on a phone with
the sheet's pickers), `src/app/components/PanelRow.tsx` and `src/app/components/PanelBack.tsx` (a
line standing for a group of choices, and the way back out of the ones it opens), `src/app/usePageLock.ts` (the page held still under a sheet or a panel, UI-68), `src/styles.css`,
`public/favicon.svg` (the app's icon; the PNGs beside it are the same icon for installing),
`src/app/components/AppLogo.tsx` (the mark in the sidebar).
**Tested in:** `src/app/pageSnapshot.test.ts` (the page kept through a reload), `src/app/components/SheetActions.test.tsx` (the row of icons and its **i**), `src/app/components/InfoButton.test.tsx` (the **i** beside a heading and the sheet it opens), `src/app/components/PickerPanel.test.tsx` (the aside and the sheet), `src/app/components/BottomNav.test.tsx` (the bottom bar, and that a phone's menu
items are large enough for a finger), `src/app/components/MorePage.test.tsx`, `OrganizePage.test.tsx` and `ReflectPage.test.tsx` (More's, Organize's and Reflect's links), `src/app/components/SectionNav.test.tsx` (the strip across a section's pages), `src/app/components/UpLink.test.tsx` (the link back atop a goal's or a tag's tasks), `src/app/components/SideNav.test.tsx` (the sidebar, and the mark on it), `src/app/useView.test.ts` (the
view in the address, and back going a level up), `src/app/overlayHistory.test.ts` (back closing a sheet, and a sheet over a sheet first), `src/app/view.test.ts` (which view is above which), `src/app/components/ViewOptionsMenu.test.tsx` (the View panel),
`src/app/components/SettingsPage.test.tsx` (the pages, the version, Show task details under Appearance, and the settings under Habits and Cases),
`src/storage/settingsLayoutSchema.test.ts` (what is folded, read back), `src/app/useDeviceSetting.test.ts`,
`src/app/components/ThemePicker.test.tsx` (picking a theme, by click and by arrow keys),
`src/app/theme.test.ts` (the theme on the page and the bar, and `index.html` reading it back), `src/test/formFields.test.ts`
(that every box in `src/app` carries a name for the browser, UI-69, read from the components' source by
`src/test/formFields.ts`), `src/app/components/TaskItem.test.tsx`
(a row with Show task details on, a finger on a row, a phone's sheet and the sizes a thumb needs on
it, and a swipe to postpone or delete), `src/app/rowSwipe.test.ts` (how far a swipe must travel),
`src/app/components/CompletionBox.test.tsx` (a tick landing where it was clicked, taken back before
it lands, and gone through at once where less motion is asked for),
`src/app/components/AddTaskForm.test.tsx` (the one-line box, the Plus, what a phone is left with, and
the detailed sheet),
`src/app/letterShortcut.test.ts` and `src/app/useLetterShortcut.test.ts` (`N`, `H`, `R` and `P`),
`src/app/components/BottomSheet.test.tsx` and `src/app/sheetDrag.test.ts` (closing a sheet by its
handle, pulled or tapped, and on back), `src/app/usePageLock.test.tsx` (the page scrolling again once every sheet
and panel is gone, whatever order they closed in).
