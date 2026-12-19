# Assistant

A language model to talk to, which **answers whatever it is asked**: what to do now, how yesterday
or the week went, how the habits are doing, a plan for tomorrow — or anything else at all. It knows
where things stand — the tasks open and done, the habits, the goals, the journal, the time logged
and the notes — and uses them when they bear on the question. It is asked through the **model
chosen** (AI-17): Anthropic's **Claude** — Haiku, the default, Sonnet or Opus — or Google's
**Gemini**, on the owner's **own API key** for that service, given on each device by hand and kept
there alone. Nothing is asked until a question is sent, and the app has no server: the question
goes straight from the browser to Anthropic or Google.

## The page

- **AI-1** **Assistant** is a page of its own, at `#/assistant` (UI-36), with sparkles for its
  glyph and an entry in the sidebar under **Reflect**, after the Journal (UI-30, UI-83), and a row
  on Reflect's page. It opens on the heading **Assistant** with an **i** beside it (UI-73), saying
  in plain sentences that it answers anything and what it knows, how questions and follow-ups
  are asked, where the earlier chats are (AI-14), that it can change the tasks when asked and how to
  undo that (AI-15, AI-16), that it is asked through the model shown above the box and how to
  choose another and its effort (AI-17, AI-18), that the data and the conversation are sent to the
  company behind that model each time, that parts switched off are not, and that the chats stay on the device. Under the heading is the conversation
  (AI-11), in a column at most 48rem wide. Before anything is asked, it is a sparkles glyph in a
  round blue badge and a line saying anything may be asked, in the middle of the page. At the foot of the screen — above the phone's bar, over the
  conversation as it scrolls, fading it out above it — is the model button (AI-17), and under it a
  rounded box for a question,
  `Ask anything…`, with a round **Send** button inside it at the right, an arrow pointing up: grey
  while the box is empty, blue once something is typed. The box starts one line high and grows with
  what is typed, up to 160 pixels, then scrolls. So a question can be asked wherever the
  conversation is scrolled to. A question may run to **several lines**: **Enter** in the box sends
  and **Shift+Enter** starts a new line; on a touch screen, whose keyboard has no Shift, **Enter**
  starts a new line (its key reads *return*) and the arrow sends. **Cmd+Enter** (**Ctrl+Enter**
  off a Mac) sends on either, a keyboard on a tablet included. The box empties as a question is
  sent. While the answer is on its way the question shows in the conversation with three pulsing
  dots and `Thinking…` under it; the box and the button stay as they are, and a question sent then
  waits its turn (AI-13). It has no box for adding a task, no Plus and no rail.

## The key

- **AI-2** The keys are given under the **Assistant**'s switch on Settings (FEAT-10), one for each
  service: **Anthropic API key**, for Claude, and **Gemini API key**. Each is a box that hides what
  is typed, with **Save key** beside it, and under it a line saying what it is for, where to get one
  — console.anthropic.com, where Anthropic charges for what is asked, or free at
  aistudio.google.com — and that it is kept on this device only, not synced, not in the backup.
  Once saved, a box gives way to `Key saved on this device, ending in abcd` and a **Remove key**
  button: a key is never drawn back on screen. Removing asks nothing; it is pasted back as easily.
  The keys are **this device's alone** (STORE-69): each device that is to ask is given them by hand,
  and they are never written into the app's code or the account. Each goes to its service in a
  request header, not in the address.
- **AI-3** On a device with **no key for the model chosen**, the page says which key that model
  needs — `Claude needs an Anthropic API key on this device.` — and where to give it — Settings,
  on the Features page, the arrow in front of Assistant — or that another model can be chosen, with an
  **Open Settings** button, in place of the box. The model button stays above it (AI-17), so a
  model whose key is given can be chosen instead. A conversation kept from before still shows
  above it.

## What it knows

- **AI-4** With every question go the conversation so far (AI-11) and instructions made afresh for
  it, so they read things as they stand **at that moment**, a conversation left open overnight
  reading the new day. The instructions say what the assistant is for — answer anything, use the
  data where it bears on the question and general knowledge where it does not, never invent tasks,
  numbers or journal lines; for what to do, three to five specific things, the first small enough to
  start in ten minutes, minding what is overdue, high priority, put off, a streak at stake and a goal
  stalled; for a day or a week, what got done, where the time went, how the habits held, what the
  journal says and what was put off, then one or two things to do differently; for a plan, the day
  in order with the hardest thing early; about 200 words unless more is needed; in the language of
  the last message — and then the
  data, in plain lines, each task, habit and finished task named first by an **id in brackets**
  (AI-15) — the first eight characters of its own id, more where another's starts the same:
  - the day, its weekday and the time;
  - the **open tasks**, the most pressing first — overdue, then high priority, then by the day they are
    due, then the ones with no day, and low priority last, oldest first — each with what makes it pressing: overdue, a high or low priority,
    its day and hour, how it repeats, how many times it was put off, its list, goal and tags, its
    checklist's open steps, the optional ones marked so, its time goal and the start of its description. At most 120, and how
    many more there are. A task **set aside as inactive** (TASK-76) is not among them;
  - the tasks **set aside as inactive**, the same way, under a heading that says they are kept and
    not to be suggested, so it can say what was set aside without offering it as a thing to do;
  - the **habits**, each with its streak, and `INACTIVE` for one set aside, its best, its share of the last 30 days (HAB-5, HAB-6,
    HAB-8), and each of the last 7 days as done, skipped, missed or not yet;
  - each **goal** with how many of its tasks are done (GOAL-7);
  - what was **finished in the last 14 days**, latest first, at the hour it was ticked off where
    that is known, a repeating task once for each day it was done (RPT-27), at most 100;
  - the **journal** of the last 14 days, latest day first, the rest of it (JRN-8) not sent;
  - the **time logged** in the last 14 days, a day at a time, latest first, each activity's total
    that day, the most first;
  - the **notes**, newest first, each by its first line, at most 15.

  A part with nothing in it is left out. Tasks in the trash are never read.
- **AI-5** A part **switched off** on Settings (FEAT-1) is **not sent**: Lists, Goals, the Journal,
  the Activity log and Notes each go from the data with their switch, as they go from the screen.
  The tasks are always read, being what the app is (FEAT-7).

## The conversation

- **AI-6** An answer is drawn as a note is (NOTE-8): `- ` bullets, `1. ` numbers, **bold**,
  *italic* and ~~struck through~~, never their markers. The model is asked for nothing else; what it sends anyway is put
  right as it arrives — `* ` and `•` bullets read as bullets, a heading as a bold line — and runs of
  blank lines close up to one.
- **AI-7** The **conversation is kept on this device** (STORE-69) and shown whenever the page is
  opened, oldest first: each question on the right in a blue bubble, each answer on the left in a
  card, each with its time under it — `14:05` today, `Oct 30, 09:12` on another day. A screen reader hears
  each as *You:* or *Assistant:* and what was said. The page **opens on the latest turn**, its first
  line at the top, rather than at the top of the page (UI-80), so the last answer is what is seen
  first. As an answer arrives it is brought into view the same way, so a long one is read from its
  start. The latest 30 turns are kept,
  always starting on a question; older ones are let go of.
- **AI-8** **Gemini** is asked **model by model**: **Flash** first, and **Flash-Lite** when Flash turns
  the question away as busy or gives no answer within 30 seconds — on the free tier Flash is often
  busy for minutes at a time, while Flash-Lite answers in a second or two. Each is the newest of its
  line, so a model Google retires is not one the app is left asking. **Claude** is asked the model
  chosen, once more when it is busy (AI-20). When no answer comes, a red notice under the
  conversation says why, naming the service, in a sentence that says what to do — the key **not
  accepted** (check it on Settings; no other model is asked), the Anthropic account **out of
  credit** (add some at console.anthropic.com), Gemini **busy or the free quota used up**, or Claude
  **busy or asked too often** (try again in a minute), **too slow** — for Gemini, Flash-Lite too
  having given no answer within a minute (try again in a minute, or choose less effort), **not
  reached** (check the connection), **no answer** to that (ask differently) — with what the service
  said under it, small.
  The question that brought nothing back is **not added** to the conversation, and goes back into
  the box, unless something new was typed there meanwhile, to be sent again; so do any waiting
  behind it (AI-13), none of which are sent, each after the one before it with a blank line
  between.
- **AI-11** It is a **conversation**: each question is sent with the turns before it, so a
  follow-up — *Why that one first?*, *And tomorrow?* — is read in the light of what was said.
  **New chat** — an outlined pill with a pen-on-a-page glyph — beside the heading once anything has been asked, **starts over** at once, with no
  confirm: the conversation goes to the history (AI-14), and an answer still on its way belongs to
  it, and is dropped when it comes.

- **AI-12** **Each day starts a new chat.** A chat is over once a new day has begun since its
  latest turn — or since it was opened from the history (AI-14): the page opens on a fresh one, with
  no **New chat**, and the next question is sent without
  the old turns. Nothing has to happen at midnight: the old chat simply moves to the history.
  Questions waiting their turn (AI-13) stay in the chat they were asked in, past midnight or not.

- **AI-13** A question can be **sent while an answer is on its way**. It **waits its turn**: it
  shows in the conversation after `Thinking…`, in a pale blue bubble with `Sends after this answer`
  where its time would be, and is sent once the answer before it is in, with that answer in the
  conversation it is sent with — so a follow-up typed early reads as one asked after. Any number
  may wait, each going in the order sent. When one brings nothing back (AI-8), those waiting behind
  it are not sent, and come back to the box with it. **New chat** lets go of them all.

- **AI-14** **Earlier chats are kept** — the latest 30 spoken in, on this device (STORE-69) — and
  listed under a round **clock** button beside the heading, there once there is one. It opens a
  sheet, **Chat history**, the latest spoken in first: each chat by the first line of its first
  question, cut short to one line, and under it the day it was last spoken in — `Today`,
  `Yesterday`, `Nov 3`, with the year when it is another — and how many questions it holds. The
  chat on screen is not in it. **Pressing a chat opens it**, at its latest turn, to read or **go
  on** with: a question asked in it is sent with its turns, as in any chat, and it counts as opened
  today (AI-12). A question still out or waiting is let go of, as on **New chat** (AI-11), which
  leaves the chat it was in in the history. Each chat has a **bin**: pressed, the chat is deleted
  at once, and `Chat deleted` with **Undo** takes its place while the sheet is open; Undo puts it
  back where it was. Deleting the chat on screen leaves a new one there.

## Changing the tasks

- **AI-15** The assistant **changes the tasks when asked**: told to, or agreeing to a change it
  offered, never on its own initiative. It is given three tools, each naming a task by its id in
  the data (AI-4):
  - **change a task** — its title, its description, its day, its hour, its priority (TASK-60),
    whether it is **set aside as inactive** (TASK-76), tags put on or taken off (in the spelling a
    tag already has, TAG-4), and ticking it off or **reopening** it. A day is set as picking one
    is (DUE-12): a repeating task takes only a day it can be moved to now (DUE-27);
  - **add a task**, in the Inbox, with a title and, if given, a description, a day, an hour, a priority
    and tags, worth what a new task is (RWD-45);
  - **delete a task**, into the trash (TRASH-1), where it can be restored.

  A change is made **at once**, as one change to the tasks, so the points a tick earns are earned
  and a reopen takes them back, as by hand. What cannot be done is **refused** and the model told
  why in a sentence, the rest of the change still made: no task with that id, or one in the
  trash; a day or an hour it cannot read; an hour on a task with no day; ticking off a task with
  checklist steps still open (CHK-11); a repeating task moved to a day it cannot take. A change to
  what a task already is is no change. The model may ask for several changes in turn, at most five
  rounds of them, then has to answer in words. Once a change is made the model that made it
  finishes the answer: if it is too busy to, no other model is asked (AI-8), and the question is
  **kept** with its changes and the answer `I changed the tasks below, but the model stopped before I
  could say more.`, the red notice saying why under it. In later turns the model is told what each
  answer changed, and whether it was undone, so *move it back* means something.
- **AI-16** Under an answer that changed tasks is a **card**: `Changed 2 tasks`, the tasks counted
  once each, and a line a change, with a tick before it — `Moved “Call the bank” to Fri, Dec 12`,
  `Set “Call the bank” for 09:30`, `Gave “Call the bank” a high priority`, `Set “Call the bank” aside as
  inactive`, `Renamed to “Call the bank back”`, `Tagged “File taxes” #Home`, `Ticked off “Pay
  rent”`, `Reopened “Pay rent”`, `Added “Draft the email”`, `Moved “Old idea” to the trash`.
  **Undo** at its right puts **every task it changed back exactly as it was** — where it now
  stands in its list kept — and takes away the ones it added; the card then says `Undone: the tasks
  are back as they were.` with its lines struck through, and no Undo. Undo works while **nothing
  has changed those tasks since**, here or on another device: pressed after that, it changes
  nothing and says in place that they have changed since, so it can no longer be undone, and
  to change them back by hand or ask the assistant to. The card is kept with the answer, on the
  device (STORE-69), and is there when the chat is opened again (AI-14). An answer that changed
  tasks and arrives after its chat was left — **New chat**, or another opened — is kept in its
  chat, in the history, so its changes can still be seen and undone.

## Choosing the model

- **AI-17** The **model** questions go to is **always on show**: a small rounded button above the
  question box, with the sparkles before it and a chevron after, reading the model and, for Claude,
  its effort — `Claude Haiku 5.5 · Low effort`, `Gemini Flash`. Without a key for it, the button is
  above the notice that says so (AI-3). Pressed, it opens a sheet, **Model**, of the four there are,
  each by name with a line on what it is like:
  - **Claude Haiku 5.5** — quickest and cheapest, a fraction of a cent a question. **The default**;
  - **Claude Sonnet 5.5** — thinks more carefully, about 20 times what Haiku costs, a few cents a
    question;
  - **Claude Opus 5.5** — the most capable, twice what Sonnet costs;
  - **Gemini Flash** — free with a Google key, Flash-Lite answering when Flash is busy (AI-8).

  A model with no key for its service on this device says `Needs a key in Settings.` after its
  line, and can still be chosen (AI-3). Pressing one chooses it at once; the sheet closes as any
  sheet does. The next question goes to it; one already on its way, and those waiting behind it
  (AI-13), still go to the model they were asked of. A chat goes on with whichever model is chosen.
  The choice is **this device's** (STORE-69).
- **AI-18** Under the models, **Effort** says how hard a Claude model thinks before it answers: five
  segments, **Low** · **Medium** · **High** · **Extra high** · **Max**, one always chosen, **Low**
  until another is, with a line saying that more effort gives more considered answers but is slower
  and costs more. The more effort, the longer an answer may take before it counts as too slow
  (AI-8): a minute at Low, up to five at Max. With **Gemini** chosen, the segments give way to a
  line saying Gemini decides for itself how hard to think. The effort is kept with the model, on
  this device, and is there again when Claude is chosen again.
- **AI-19** **Each answer names the model that gave it**, after its time — `14:05 · Claude Haiku
  5.5`, `14:07 · Gemini Flash-Lite` — the one that actually answered, so a question Gemini Flash
  passed on to Flash-Lite (AI-8), or one Claude handed to another model (AI-20), says so. Answers
  kept from before this are shown without one. The answer kept when the model stopped after
  changing tasks (AI-15) names none.
- **AI-20** Claude is asked **straight from the browser**, as Gemini is, the request saying it
  means to, on the owner's own key: the app has no server to keep a key on, and the key is the
  owner's, typed on their own device. Anthropic's library for asking it is fetched the first time
  a question goes to Claude, so a device that never asks Claude never downloads it. Claude is given
  the same instructions, data and tools (AI-4, AI-15) and changes the tasks the same way; what it
  thought while calling them goes back to it with the results, as it needs. On **Sonnet** and
  **Opus**, a question the model declines is answered by another model Anthropic picks, in the same
  request; the answer names it (AI-19). Haiku has none to hand to: what it declines brings `no
  answer` (AI-8).

## Switching it off

- **AI-9** **Assistant** can be switched off on Settings (FEAT-1), in the Reflect group. Off, the
  page goes from the sidebar and from Reflect (FEAT-2), an address naming it opens Reflect, and its
  key boxes go from under its switch (FEAT-3). The keys, the model and effort chosen and the chats
  stay on the device, and are there when it is switched back on (FEAT-5).

---

**Where it lives:** `src/core/assistant.ts` (the instructions and the data, the conversation,
tidying an answer), `src/core/assistantChats.ts` (the chats, which is going on, the history),
`src/core/assistantEdits.ts` (the tools, the ids, making the changes and undoing them),
`src/storage/assistantSource.ts`, `geminiAssistantSource.ts` and `claudeAssistantSource.ts` (asking
Gemini and Claude, and why it failed), `src/storage/assistantModels.ts` (the models, the efforts,
the services and their keys), `src/storage/assistantDeviceRepository.ts`, `assistantDeviceSchema.ts` and
`localStorageAssistantDeviceRepository.ts` (the key and the chats, on this device),
`src/app/useAssistant.ts` (holding them, and asking), `src/app/components/AssistantPage.tsx` (the
page), `src/app/components/AssistantSettings.tsx` (the keys, under its switch),
`src/app/assistantLabels.ts` (wording), `src/app/components/AssistantIcon.tsx`,
`src/app/TasksScreen.tsx` (what is read, less the parts switched off, and the tasks changed),
`src/app/useTasks.ts` (`applyChange`), `src/app/view.ts`.
**Tested in:** `src/core/assistant.test.ts`, `src/core/assistantChats.test.ts`, `src/core/assistantEdits.test.ts`, `src/storage/geminiAssistantSource.test.ts`, `src/storage/claudeAssistantSource.test.ts`,
`src/storage/assistantDeviceSchema.test.ts`, `src/app/useAssistant.test.ts`,
`src/app/components/AssistantPage.test.tsx`, `src/app/components/SettingsPage.test.tsx`,
`src/app/features.test.ts`, `src/app/components/ReflectPage.test.tsx`,
`src/app/components/SideNav.test.tsx`, `src/app/components/SectionNav.test.tsx`.
