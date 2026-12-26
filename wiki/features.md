# Features

The parts of the app that can be **switched off** on Settings, for someone who does not use them:
a page, a panel or a notice they would rather not see. Switched off, a part is gone from every place
it shows itself; switched back on, it is all there as it was left. The tasks themselves are the one
thing every account keeps.

## The switches

- **FEAT-1** **Settings** has a **Features** page (UI-35), with **one switch for each
  part** of the app that can be done without: **Habits**, **Lists**, **Goals** (GOAL-20), **Progress bars**, **Daily
  quote**, **Levels** (LVL-16), **Rewards**, **Cases**, **Modes**, **Tags**, **Balance**, **Areas of life** (AREA-1), **Notes**,
  **Activity log**, **Journal**, **Assistant** (AI-9), **Notifications** (NOTIF-8) and **Reminders**, in groups (FEAT-11). Each carries the glyph its page is
  navigated by — Reminders, with no page, the clock of the hour coming round — its name, and a line saying what it
  is in plain words — *Points for finished tasks, and prizes and a wishlist to spend them on*. A
  switch turns its part on or off **at once, with no confirm**: nothing is lost either way (FEAT-5).
  The **i** beside the heading (UI-73) says what the section is for in three short lines: what off
  means, that nothing is deleted, and that the switches are the account's (FEAT-6). Which parts
  belong to which (FEAT-4) and where a part's own settings are (FEAT-10) the tree shows by itself.
- **FEAT-11** The switches come in **groups**, each under a small heading of its own, by what the
  parts are for and in the order the sidebar groups their pages (UI-30), so a part is looked for
  where its page is:
  - **Tasks** — Habits, Lists, Goals, Progress bars and Daily quote;
  - **Motivation** — Levels, Rewards with Cases under it, and Modes;
  - **Organize** — Tags with Balance and Areas of life under it, and Notes;
  - **Reflect** — the Activity log, the Journal and the Assistant;
  - **Notices** — Notifications and Reminders.

  A part of another sits **right under it** in that one's group (FEAT-4), whatever group its page
  is in: Balance and Areas of life stay under Tags, and are off with it, though their pages are under Reflect. The
  headings only name the groups; they do not fold, the page being theirs alone (UI-35).
- **FEAT-10** A part with **settings of its own** keeps them **under its switch**, one step down
  the same tree, rather than on a card of its own: **Habits** holds how the habit cards start out
  (HAB-23) and whether rests are limited (HAB-36), **Cases** whether tasks without points count
  (CHST-32), and practice where a build offers it (CHST-21), and **Assistant** a key for Claude and one for Gemini, this
  device's alone (AI-2). A
  **chevron** in front of the part's switch, named *Habits settings* or *Cases settings*, folds them
  away and brings them back; they start folded, and what is folded is kept on this device
  (STORE-57). Unfolded, they sit under the part's name, joined to it by a line down from its icon.
  Every switch keeps the chevron's column, so the switches start in one line whether or not they
  have anything under them. A part switched off takes its settings and its chevron with it (FEAT-3).
  A new setting of one part goes under that part.
- **FEAT-7** What cannot be switched off is what the app is: the **tasks**, their days, hours,
  repeats, checklists, time goals and descriptions, the period views, Tasks, the **trash**, and
  Settings itself with the account, the backup, Today's blocks and the theme.

## What off means

- **FEAT-2** A page switched off is **gone from everywhere it is reached from**: its entry in the
  sidebar, with whatever is folded under it (UI-30); its tab on a phone's bar, the tabs left sharing
  the bar between them (UI-32); its entry in the Tasks, Rewards and Reflect tabs' menus (UI-43, UI-67, UI-88) and in
  the strip across its section's pages (UI-84); its row on **More** (UI-45), **Organize** (UI-81) or
  **Reflect** (UI-83) — and Organize itself, once Tags and Notes are both off, Reflect, once
  Balance, Areas of life, the Activity log, the Journal and the Assistant are, with its tab; More stays, Settings
  being on it; its pinned tab, which is kept and comes back with it (UI-77); and its letter: **H** with Habits, **R** with Rewards, **C** with Cases (UI-56, UI-57, UI-72), **P** with the modes (UI-58). An **address** naming it — a bookmark,
  a reload, a notification pressed — opens the **nearest page above it** that is on instead (UI-37):
  Rewards for Cases, Tasks for a list or the Inbox, More for Goals or a goal's tasks, Modes for a mode, Organize for Tags or Notes,
  Reflect for Balance, Areas of life, the Activity log, the Journal or the Assistant, More for Modes, Organize or
  Notifications — or Today, where nothing above it is on — and
  the address is put right to match.
- **FEAT-3** What a part shows **anywhere else** goes with it:
  - **Lists** — the list on a task's sheet, the add sheet and an open row, and the list choices in
    a task's menu, and the lists chosen for a block of Today, which ask nothing meanwhile (LIST-30). A
    task stays filed where it was, and shows in Today, Week, Month and Tasks as ever.
  - **Goals** — the goal on a task's sheet, the add sheet and an open row, and the goal choices in
    a task's menu (GOAL-13, GOAL-14). A task keeps the goal it serves, and comes back serving it.
  - **Tags** — the tags on a task's sheet, the add sheet and an open row, **Tags** in a task's menu,
    the tags spelled out under a title (TAG-12), and the suggestions that `#` offers in a
    description (TAG-8), where a `#` is only a character again, and the tags chosen for a block of
    Today, which ask nothing meanwhile (LIST-30).
  - **Balance** — the strip of categories over the tasks, and any filter chosen on it (BAL-22): every
    task is listed.
  - **Rewards** — the reward on a task's sheet, the add sheet and a row (its column too, an empty
    one on every row being a gap), the points spelled out on a row, and **Reward +1** on
    Procrastination's win card (JUST-9).
  - **Cases** — its card on Rewards (RWD-30), the dot saying a key is
    waiting (CHST-22), and its settings under its
    switch on Settings, counting tasks without points (FEAT-10), and practice where a build offers it (CHST-21).
  - **Levels** — the toast when the level changes (LVL-11).
  - **Habits** — its settings under its switch on Settings: how the habit cards start out and
    whether rests are limited (HAB-23, HAB-36, FEAT-10). A limit left on does nothing meanwhile, as
    the warm-up does nothing (FEAT-9): no skip spends a rest or is turned down for want of one, and
    every skip costs points as it does with the limit off. It is kept, and holds again once Habits is
    back.
  - **Progress bars** and **Daily quote** — each from the rail beside Today, Tomorrow, Week and Month (UI-2); with both
    off there is no rail, and the list takes its width. The quote service is not asked while the
    quote is off.
  - **Reminders** — the notice and the browser notification when a task's hour comes round (REM-1),
    and the browser being asked for permission when an hour is set (REM-7). The hours that strike
    while reminders are off are never said later: turning them on does not bring an afternoon's
    worth at once. An hour can still be set; it orders the list and is said on the row.
  - **Notifications** — the count of notices waiting beside its entry and on More (UI-82). The
    notices themselves and the browser's notifications are not part of it, and carry on: they go with
    Reminders, the modes and Cases, each by its own switch (NOTIF-8).
  - **Assistant** — the key boxes under its switch on Settings (AI-2), and, while it is on, what the
    switched-off parts would have told it: a part off is not sent (AI-5).
- **FEAT-5** **Nothing is deleted.** A task keeps its list, its goal, its tags and its reward; the points,
  prizes, Balance categories and activity log all stay where they are; and a switch turned back on
  finds everything as it was. A task finished while Rewards is off still earns its points, and they
  are there when Rewards is back — what is earned stays earned (RWD-13). XP is counted while Levels
  is off, and the level is where it stands when Levels is back (LVL-16). A task added while it is
  off still starts at the reward set for new tasks (RWD-45). Time logged on a task while the
  Activity log is off is still written into it (ACT-21). The journal (JRN-8) and the notes
  (NOTE-10) stay as they are, and the
  assistant's keys, its model and effort and its chats stay on the device (AI-9). The backup holds everything
  whatever is switched off (BAK-2).

## Parts of another

- **FEAT-4** **Cases** is a way of earning points, so it is part of **Rewards**; **Balance**
  divides logged time by the tags (BAL-1), and **Areas of life** gathers tasks by them (AREA-9), so
  each is part of **Tags**. Each is **off whenever the
  one it is part of is**, whatever its own switch says. On Settings its switch sits **indented under**
  the other and is offered **only while that one is on** — a switch that would do nothing until
  something else were turned on would only puzzle. Its own switch is kept meanwhile, so Cases
  switched off stays off when Rewards comes back, and one left on comes back with it.

## The modes

- **FEAT-9** **Modes** switched off takes all four away: the Modes page and each mode's own, their
  place in the sidebar and on More (UI-30, UI-45), the banners on Today and Habits (MODE-10), the **P** letter, and
  the Check-in's row on the Activity log (ACT-19). A mode built on another part goes **with that
  part**: the **warm-up** with Habits, the habits being what it lets in, and the **check-in** with
  the Activity log, which is where it asks to be written. A mode taken away **does nothing**, whatever
  its own switch says: Procrastination dims nothing and Today has no banner, the warm-up holds no habit
  back (WARM-4), the nudge says nothing (NUDGE-1), and the check-in asks nothing — not on screen and
  not by notification. Its own switch and what it is
  set to are kept, so it carries on as it was when what it needs is back; Procrastination ends with
  the day in any case (JUST-10).

## Where they are kept

- **FEAT-6** The switches are **the account's**, as the modes are (MODE-9): a part switched off at
  the laptop is off at the phone, and what someone uses the app for is theirs rather than the
  machine's (STORE-56). They are in the **backup** (BAK-20). As guest they are kept in this browser
  and moved into the account on signing in (STORE-37, STORE-38).
- **FEAT-8** Until the account has said how they stand, **everything reads as on**, and the card
  says `Loading…` and offers no switch. A part switched off may show for that moment — all but the
  quote, which waits (QUOTE-11) — but nothing is hidden on a guess, no address is sent elsewhere on
  one (FEAT-2), and a switch drawn on a guess would send the guess back to the account.

---

**Where it lives:** `src/core/feature.ts` (the features, what each is part of, what each mode
needs, switching one), `src/storage/featureRepository.ts`, `featureSchema.ts`,
`firestoreFeatureRepository.ts` and `localFeatureRepository.ts` (keeping them),
`src/app/useFeatures.ts` (loading and switching), `src/app/features.ts` (`FeaturesContext` and
`useFeatureOn`, for what is drawn inside a row or a sheet; which pages are there, and where an
address lands), `src/app/featureLabels.ts` (the wording and the groups), `src/app/components/FeatureSwitches.tsx` and
`SettingsPage.tsx` (the switches, and a part's own settings under its switch), `src/app/TasksScreen.tsx` (the shortcuts, the notices, the modes, the
rail), `SideNav.tsx`, `BottomNav.tsx`, `MorePage.tsx`, `OrganizePage.tsx`, `ReflectPage.tsx`, `SectionNav.tsx`, `ModesPage.tsx` (the
navigation), `TaskItem.tsx`, `TaskSheet.tsx`, `AddTaskSheet.tsx`, `TaskDescription.tsx`,
`ProcrastinationMode.tsx`, `RewardsPage.tsx`, `ActivityPage.tsx` (what goes with a part),
`src/app/useReminders.ts` and `useQuote.ts` (reminders and the quote, off), `AssistantSettings.tsx` (the assistant's keys, under its switch), `TasksScreen.tsx` (the
limit on rests going with Habits).
**Tested in:** `src/core/feature.test.ts`, `src/app/featureLabels.test.ts`, `src/storage/featureSchema.test.ts`,
`src/storage/backupFile.test.ts`,
`src/storage/backupRepository.test.ts`, `src/app/features.test.ts`, `src/app/useFeatures.test.ts`,
`src/app/useReminders.test.ts`, `src/app/useQuote.test.ts`,
`src/app/components/SettingsPage.test.tsx`, `SideNav.test.tsx`, `BottomNav.test.tsx`,
`MorePage.test.tsx`, `OrganizePage.test.tsx`, `ReflectPage.test.tsx`, `ModesPage.test.tsx`, `TaskItem.test.tsx`.
