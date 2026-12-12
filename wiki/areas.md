# Areas of life

The parts a life is made of, as the owner sees it — Health, Career, Family, whatever they are for
them — drawn together as a **wheel of life**: for today, this week or this month, how many tasks
each area has and how many of them are done. An area the work never reaches shows as a gap in the
wheel.

An area is **bound to tags**, as a [Balance](balance.md) category is. A task is put in an area the
way it is put anywhere else, by tagging it: with `gym` and `sleep` bound to Health, a run tagged
`gym` is Health's. A tag has no special form for it — no `#area:health` — so a tag already on a
hundred tasks puts them all in an area at once, an area can hold several tags, and renaming an area
touches no task.

## The page

- **AREA-1** **Areas of life** is a page of its own, at `#/areas` (UI-36), with an entry in the
  sidebar under **Reflect**, after Balance (UI-30, UI-83), and a row on Reflect's page. It opens on the
  heading **Wheel of life**, an **i** beside it (UI-73) saying what the page is for, how a task reaches
  an area and how to read the wheel; then the period (AREA-6), the wheel (AREA-6 to AREA-8), and the
  areas themselves, made and changed in place (AREA-2 to AREA-4, AREA-9). It has no box for adding a
  task and no Plus: it is not a list of tasks. It goes with **Tags** on Settings (FEAT-4), the
  areas reaching their tasks only through tags.
- **AREA-5** With **no area yet** the page draws no wheel and no period, and says to add the areas of
  life below and bind tags to them. The app offers no areas of its own: every area is one the owner
  made.

## The areas

- **AREA-2** A box at the head of the areas, **Add an area**, makes one on Enter or its **Add**
  button, bound to no tag yet; the box empties and stays for the next. A name is anything on one
  line of up to 30 characters — `Family & friends` will do — its spaces squeezed. A name another area
  has already, whatever its case, makes nothing: the box says so and keeps what was typed. **Add**
  with nothing typed says to type a name first rather than being dimmed. There can be **at most
  twelve** areas, as many as the wheel has room to name round its rim: a thirteenth is refused the
  same way, saying so. The wheel has eight colours; from the ninth area on they come round again,
  the spokes and the names keeping neighbours of one colour apart. The areas are listed in the order
  they were made, a new one at the end, each with its colour's swatch.
- **AREA-3** Beside each area a pencil **renames it in place**, as a Balance category is (BAL-8): the
  name turns into a box with the caret in it, and Enter or leaving the box renames it. Escape, or the
  name unchanged, leaves it as it was. A name another area has is refused, and the row says so and
  keeps what was typed.
- **AREA-4** The **×** at an area's end deletes it, with the few seconds' **Undo** a deleted task has
  (UI-38), naming it: `Deleted the area “Health”`. Its tags and their tasks stay as they were; only
  the area goes. Once the offer lapses it is gone for good.
- **AREA-9** Under its name each area shows the tags bound to it, as `#gym` chips, each with an **×**
  that unbinds it — or **No tags bound yet. Bind one so its tasks count here.** Its **tag button**
  opens the same panel a task's does (TAG-7): every tag there is, the bound ones ticked, a click
  binding or unbinding one, and a name typed and Entered binding it, making the tag first if there
  is none of that name. A tag made this way is kept (TAG-6), so it is there to give a task. A tag is
  bound once, spelled as it is spelled everywhere else (TAG-4), and the chips are in alphabetical
  order. A task is **in an area** when it carries any tag bound to it, in any case; one tag may be
  bound to more than one area, and a task carrying it is then in each.
- **AREA-12** A tag **renamed** on the Tags page (TAG-24) stays bound to its areas under the new name;
  a tag **deleted** (TAG-22) is unbound from every area. An area bound to both a tag and the name it
  is renamed to is left with it once.
- **AREA-13** The areas are the **account's**, kept as records of their own (STORE-72): every device
  signed in shows the same ones, a guest's are kept in the browser and moved in on signing in
  (STORE-38), and they are in the backup (BAK-2, BAK-27).

## The wheel

- **AREA-6** The wheel is shown for **Today**, **Week** or **Month**, chosen with three segments over
  it, as on Balance (BAL-2); it opens on Today every time. For each area it counts the tasks in it
  that **belong to the period** and how many of those are **done**, exactly as the progress bars
  count (PROG-4, PROG-5): the same tasks, the trash and tasks set aside left out, a repeating task
  once. A task in two areas counts whole in each. The wheel has a **wedge for each area**, in the order
  the areas were made, clockwise from the top, in the area's colour. A wedge reaches further the more
  tasks its area has, the busiest area's to the rim — by the wedge's area, not its length, so twice
  the tasks is twice the colour; the **done** part is solid and the rest of the wedge pale, so an
  area half done is half solid. An area with nothing in the period has no wedge, and its gap is the
  point. Round the wheel each area is named — a long name shortened — with its count as `1/3`, or `–`
  for none; under it a **legend** names every area in full with its swatch and `1 of 3 done`, or
  **No tasks**, so the colours are never the only way to tell them apart. A screen reader hears the
  wheel as one sentence: the period and each area with its count. With no area having anything in
  the period the wheel is drawn empty, and says **No tasks in your areas today.** (this week, this
  month).
- **AREA-7** The middle of the wheel says what the areas come to **together**: their tasks done of all
  of them, `3/7`, a task in two areas counted once.
- **AREA-8** Under the legend a line says how many of the period's tasks are **in no area** — untagged,
  or carrying no tag any area is bound to — `2 tasks today are in no area.`, and to tag them with an
  area's tag to put them on the wheel. With none, nothing is said.

---

**Where it lives:** `src/core/area.ts` (areas, their names, being in one, and the wheel for a period,
counted by `src/core/progress.ts`), `src/core/balance.ts` (binding a tag, and following a tag renamed or
deleted, shared with the Balance categories), `src/app/useAreas.ts`, `src/app/components/AreasPage.tsx`,
`src/app/components/WheelOfLifeChart.tsx` (the wheel and its legend), `src/app/components/PeriodChoice.tsx`
(shared with Balance), `src/app/areaLabels.ts` (wording), `src/app/chartColors.ts` (the colours),
`src/app/components/AreasIcon.tsx`, `src/app/TasksScreen.tsx` (the page, tags followed through, the
undo), `src/app/useUndoToast.ts`, `src/app/view.ts`, `src/app/features.ts`; saving: [Storage](storage.md).
**Tested in:** `src/core/area.test.ts`, `src/app/useAreas.test.ts`, `src/app/components/AreasPage.test.tsx`,
`src/storage/areaSchema.test.ts`, `src/storage/localAreaRepository.test.ts`, `src/app/features.test.ts`,
`src/app/components/ReflectPage.test.tsx`, `src/app/components/SideNav.test.tsx`,
`src/app/components/BottomNav.test.tsx`, `src/app/components/SectionNav.test.tsx`.
