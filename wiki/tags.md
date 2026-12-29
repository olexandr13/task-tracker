# Tags

Short names a task carries, so tasks that belong together can be seen together, whatever day
they are due. A task carries its tags by name; each tag is also kept on its own, so it lasts until
it is deleted, whether or not a task carries it.

## The tag

- **TAG-1** A task can carry **any number of tags**, in the order they were put on it, each once. A
  new task has none — a title is still all a task needs.
- **TAG-2** Taking a tag off a task leaves its other tags as they were.
- **TAG-3** A tag name is **one word**: no spaces, and none of `\ / " # : * ? < > |` or commas. A
  `#` typed in front of it is not part of the name. A name that cannot be a tag is not made, and the
  box it was typed in says why.
- **TAG-4** **Case does not make another tag**: `Work` and `work` are one tag. It keeps the spelling
  it was first given, and putting it on another task in any case uses that spelling.
- **TAG-5** Tagging a task changes that and nothing else — same id, same completion record, same
  rule — and counts for nothing in any period's bar.
- **TAG-6** The tags on offer are **every tag there is**, in alphabetical order. A tag comes into
  being when it is made on the Tags page (TAG-23) or first given to a task, and **stays until it is
  deleted** (TAG-22): not when the last task carrying it loses it, goes to the trash or is purged.
  A task tagged anywhere — another device too — keeps its tag this way (STORE-33).

## Tagging a task

- **TAG-7** A task is tagged from **its menu** — a right-click on the row, or a finger's hold or
  second tap (UI-31, UI-44) — and from a **tag button on the woken wide-screen row** (UI-53).
  **Tags**, under Duplicate and marked with the `#` glyph, opens the **tag panel** where the menu
  was: a box to find or add a tag, with the caret already in it, over every tag there is, the
  task's own ticked. Clicking a tag puts it on or takes it off. Enter in the box puts on the tag
  it names, making it first when there is none. The panel stays open for the next one, and closes
  as the other pickers do (UI-9, UI-10), giving focus back where it was. The row stays as it was,
  at rest or awake, and is marked while the panel is open, as for the menu. The resting row's line
  has **no tag button**, and no tags either: they are spelled out on its line of details (TAG-12).
- **TAG-8** **Typing `#` in a description** offers tags at the caret, narrowed as a name is typed
  after it. The arrow keys move between them; Enter, Tab or a click chooses one. Choosing **takes
  the `#name` out of the text** and puts the tag on the task: a tag is something the task carries,
  not something written in it. The description stays open for more writing, and the tag stays on
  even if the edit is then dropped with Escape.
- **TAG-9** Escape puts the suggestions away without dropping the edit, and what was typed stays as
  text; they do not come back until the caret has left that `#`. A `#` inside a word — `C#` — offers
  nothing, and neither does one whose word has ended with a space or a character a tag cannot hold.
- **TAG-10** Suggestions come best first: the tag of that very name, then those starting with what
  was typed, then those holding it anywhere, case ignored. Tags the task carries already are left
  out.
- **TAG-11** When what was typed is a tag name that no tag has, the last suggestion is to **create
  it**.

## On the row

- **TAG-12** A task's tags are **not on its line**: they show as **small labels on its line of
  details** (UI-27), under the title and starting where it does — so on the woken row, or on every
  row with Show task details on (UI-42), and never on a resting row otherwise. On a phone they are
  on that line only with Show task details on, first on it (UI-42). They are in **alphabetical
  order**, whatever order they were put on in, so the same tags read the same on every row; the tag
  button names them in that order too. On a wide screen they keep to one
  line, each giving up room when there is not enough, and give up room to a repeat rule running
  left under the title (UI-27). They are labels, not controls: a click on one is a click on the
  row (UI-28).

## A tag's list

- **TAG-13** Every tag has **a list of its own**, opened from the Tags page (TAG-18): the live
  tasks carrying it, in any case. It shows what Tasks shows otherwise (LIST-7) — the same rows,
  overdue on top, then by priority, done sinking, dragging, no rail (UI-2) — its done tasks divided as the
  Inbox's are (TASK-72), headed with the tag's name, and **Tags** stays marked in
  the sidebar while it is open; a **‹ Tags** link atop it goes back there (UI-85). It is in the
  address as `#/tag/name` (UI-36), so it survives a
  reload even when no task carries the tag, when it says there is nothing tagged yet.
- **TAG-14** A task added in a tag's list **carries that tag**, and has no day, as in Tasks.
- **TAG-15** Once everything in a tag's list is done, it praises the work (TASK-50).

## The Tags page

- **TAG-18** **Tags** has an entry in the sidebar, under **Organize** (UI-30, UI-81), and is
  reached on a phone from **Organize**, on More's page (UI-45). Its
  page lists **every tag there is**, alphabetically (TAG-6), and clicking one opens its list (TAG-13).
  No single tag has an entry in the navigation.
- **TAG-19** Beside each tag is how many of its tasks are **still to do**, a repeating one for its
  current occurrence. A tag whose tasks are all done, or that no task carries, shows no number, and
  is still listed.
- **TAG-20** With no tags yet the page says so, and how to make one: the box above (TAG-23), a task's
  menu (TAG-7, TAG-16), or `#` in its description (TAG-8).
- **TAG-21** The Tags page is not a list of tasks, so it has no box for adding one and no rail (UI-2).
  Its box makes a tag instead (TAG-23).
- **TAG-22** Beside each tag is a button that **deletes it**, after asking in the app's own sheet
  (UI-74) — **Delete the tag "work"?**, then `It comes off every task that carries it.` and
  `The tasks themselves are not deleted.` — **Delete** going ahead and anything else leaving the
  tag as it was. Deleted, the tag comes off every task carrying it — tasks in the trash too, so
  restoring one does not bring it back — the tasks themselves stay as they were otherwise, and the
  tag is gone from everywhere it was offered. It is
  unbound from every Balance category and every area of life too (BAL-11, AREA-12). There is no undo. Reaching every task means
  loading the finished ones not loaded yet (STORE-55) first, so the tag goes once they have
  arrived — with no connection, once there is one.
- **TAG-23** A box at the top of the Tags page, **Add a tag**, makes a tag no task carries yet —
  on Enter or its **Add** button, a `#` in front ignored (TAG-3). The new tag is listed at once, with
  nothing to do, and the box empties, staying on the page for the next one. A name some tag has
  already, in any case (TAG-4), makes nothing, and the box says so and keeps what was typed.
- **TAG-24** Beside each tag is a button that **renames it in place**, as a list is renamed
  (LST-19): the name turns into a box with the caret in it, and Enter, or leaving the box, renames
  the tag, a `#` in front ignored (TAG-3). A task carries its tags by name, so the new name is
  written on **every task carrying the tag** — tasks in the trash too, so restoring one does not
  bring the old name back — where the old one stood among the task's tags; nothing else about a
  task changes, and a task without the tag is not touched. The tag's record is kept under the new
  name (STORE-33), and the Balance categories and areas of life bound to it stay bound under it (BAL-11, AREA-12). A name **another tag has**, in any case, is refused, and the row says so and
  keeps what was typed; the same name in another case is the tag **respelled**, not another tag
  (TAG-4), and goes through. A name a tag cannot have is not taken, and the row says why. As with
  deleting (TAG-22), the new name is written once every task is loaded, so the old one shows until then.
- **TAG-25** Giving up a rename with Escape leaves the tag named as it was, as dropping a title
  edit does (TASK-11); so does Enter on the name unchanged. A tag's list is at its new name from
  then on (`#/tag/name`, TAG-13); an address kept for the old one opens a list with nothing tagged.

## Colour

- **TAG-26** A tag may have a **colour**, or none. A tag has **none** until one is given: its labels
  stay the plain grey they always were. On the Tags page the `#` glyph at the start of each tag's
  row is drawn in the tag's colour, grey while it has none, and clicking it opens a small panel of
  **sixteen colours**, four rows of four — the wheel of life's eight (AREA-15), Blue, Orange, Teal,
  Amber, Pink, Green, Violet, Red, then the tags' own, Sky, Cyan, Lime, Yellow, Purple, Fuchsia,
  Brown, Slate — and **No color**, the one in use marked; a choice closes it, and No color
  takes the colour away again. The glyph tells a screen reader the tag's colour, `Color of work:
  Teal` or `Color of work: No color`. Wherever the tag then shows as a label — on a task's line of
  details (TAG-12), and bound to a Balance category or an area of life (BAL-11, AREA-9) — the
  label is **filled** with its colour, the very one of its swatch in the panel, the name in white
  or near-black, whichever reads on it; in the tag panel (TAG-7) a dot
  of the colour follows the tag's name. Several tags may share a colour. The colour is the tag's
  own, kept on its record (STORE-33): giving or changing it writes no task, it reaches other
  devices as the tag does, it stays with the tag when it is renamed (TAG-24), and it goes when the
  tag is deleted (TAG-22).

## On a phone

- **TAG-16** On a phone the sheet a tap opens (UI-48) has a **tag button**, in its row of icons
  (UI-63) — tinted when the task carries any, the tags themselves left to the panel it opens, a row
  of icons having no width for them — and that is the same panel (TAG-7), a tap away rather than a
  menu away (UI-44). A resting row shows **no tag mark**: tags are in the sheet,
  not among the tinted icons for what is set (UI-50) — and spelled out under the title
  once Show task details is on (TAG-12, UI-42).
- **TAG-17** In the sidebar the Tags page has an entry of its own, under Organize (UI-30, UI-81),
  which stays marked while the Tags page or a tag's list is open — or Organize does, while what is
  under it is folded away. On a phone it is reached from **Organize** on More's page (UI-45,
  UI-81), and **More** stays marked instead.

---

**Where it lives:** `src/core/tag.ts` (names, the kept tag, putting on and taking off, renaming,
deleting, every tag there is, matching and suggesting, the tag being typed), `src/app/useTags.ts`
(keeping tags, renaming and deleting them, and keeping the ones tasks carry; saving:
[Storage](storage.md)),
`src/app/components/TagPanel.tsx` (the panel), `src/app/components/TagPicker.tsx` (the woken row's
and the phone's button), `src/app/components/TaskDescription.tsx` and `src/app/descriptionBox.ts` (typing `#`),
`src/app/components/TaskItem.tsx` (labels on the line of details, the menu's Tags, the woken strip and the phone's sheet), `src/app/components/TaskSheet.tsx`, `src/app/components/TagList.tsx`
(the Tags page, its box, renaming, deleting and colouring), `src/core/hue.ts` (the sixteen colours, the wheel's eight first),
`src/app/tagColors.ts` (each tag's colour, for whatever draws one), `src/app/tagTones.ts` (what a
coloured tag looks like), `src/app/components/ColorPicker.tsx` (the colour panel), `src/app/view.ts` (the Tags page and a tag's list, their addresses and what they say), `src/app/useTasks.ts`, `src/app/TasksScreen.tsx`,
`src/app/components/SideNav.tsx`, `src/app/components/BottomNav.tsx`, `src/app/components/OrganizePage.tsx`,
`src/app/components/TagIcon.tsx`.
**Tested in:** `src/core/tag.test.ts`, `src/app/useTags.test.ts` (keeping and colouring tags), `src/storage/tagSchema.test.ts`, `src/app/components/TagPicker.test.tsx`,
`src/app/components/TaskDescription.test.tsx` (typing `#`), `src/app/components/TaskItem.test.tsx`
(labels on the line of details, tagging from the menu), `src/app/components/TagList.test.tsx` (the Tags page, its box, renaming, deleting and colouring), `src/app/useTasks.test.ts` (renaming a tag on the tasks), `src/app/components/SideNav.test.tsx`,
`src/app/useView.test.ts` (the address), `src/app/components/BottomNav.test.tsx`.
