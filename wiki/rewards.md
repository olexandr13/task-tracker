# Rewards

Points: what a task is worth each time it is done, what was earned, what it was spent on, and what
it is all worth. A reward is set on a task; clearing a whole period earns a bonus of its own; and
the **wishlist** says what the points are being saved up for. What completions earn is kept in a
ledger of its own, so earned stays earned whatever becomes of the task afterwards.

## The reward

- **RWD-1** A task earns **nothing until it is given a reward**, and a new task has none to begin
  with unless a reward for new tasks is set (RWD-45). A reward is a **whole number of points from 1 to 999**, earned on each completion.
- **RWD-2** A new reward **starts at what the task's rule is worth**. Daily is **1**, and so is a weekly
  rule on all seven days, which reads "Daily" (RPT-25). Weekly is **5**, monthly is **25**, and a
  task that happens once is **1**. It is where **+** lands when stepping up **from 0** in the panel
  (RWD-5). The star itself always gives **1**.
- **RWD-3** Changing or removing a reward only affects **completions from then on**. What earlier
  completions earned stays as it was (RWD-13).
- **RWD-4** A duplicated task carries the reward of the original (TASK-51).
- **RWD-45** A **reward for new tasks** can be set on **Rules** (RWD-39): a whole number of points
  from 1 to 999 that **every task added starts with**, whatever its rule, from the one-line box, the
  add sheet and the Habits page alike. There is none to begin with, and **0 is none**, so until one
  is set new tasks start without a reward. It is set with the same star panel a task's reward uses
  (RWD-5, RWD-6, RWD-42), under the line **Points a new task starts with**: **+** from 0 gives **1**.
  On the add sheet the reward starts at it, spelled out under the star (UI-63), and can be changed or
  taken away before the task is added. It is only where a task **starts**: changing it or taking it
  away leaves the tasks already made with the rewards they have, and a duplicated task carries its
  original's (RWD-4) rather than this one. A task added while Rewards is switched off starts at it
  too (FEAT-5).

## Setting a reward

- **RWD-5** The **star button** on a row opens the reward panel. It is tinted while the task has a
  reward (UI-26); a task with none shows no star until its row is woken (UI-18). The panel is a number with **−** and **+** beside it and nothing to confirm. **0 is
  no reward**. **Clicking the star of a task without a reward gives it 1 point** at once, whatever its
  rule, and opens the panel on it; opening the panel of a task that has a reward changes nothing.
  **+** from 0 gives the rule's starting amount (RWD-2); typing a number gives that.
- **RWD-6** **Every step and every number typed is saved as it is made**, as in the other pickers
  (RPT-22). Past 1, **−** and **+** move by one. **Stepping down to 0 or typing 0 takes the reward
  away**, and **−** stops there. A number that is neither 0 nor a reward is not saved, and the box goes
  back to what is saved on leaving it. Enter closes the panel, as do a click outside and Escape
  (UI-9, UI-10).
- **RWD-43** The line above the number says what the points are for, and it matches the task: a
  task that comes round reads **"Points each time it is done"**, a task that happens once reads
  **"Points when it is done"**. The Rules page says what its bonus is for instead (RWD-27).
- **RWD-42** The panel has a **×** at its top right, which closes it from inside, and — while there is
  a reward — a muted **trash** icon **beside the number**, at the panel's right edge under the **×**,
  which takes the reward away in **one tap** and closes the panel, so 10 points
  are not 10 presses of **−**. The number keeps the middle of the panel whether or not the trash is
  there. Closed either way, or with Enter, the focus goes back to the star.
  The trash opened from the Rules page is named **Remove bonus** (RWD-27).
- **RWD-7** The star sits in a slot of its own after the clock (UI-27). A woken row spells the
  reward out under it: `+5`.
- **RWD-8** On a phone the row's line has no room for the star *button*, so the sheet a tap opens
  (UI-48) has it, in its row of icons (UI-63) — tinted when there is a reward, spelled out as `+5`
  under the star itself, named **Reward** by that row's **i** — and it opens the same panel; a
  resting row still shows the star as a mark when a reward is set (UI-50).

## Earning

- **RWD-9** **Every completion earns the reward.** A repeating task earns once for **every
  occurrence it is done**: a daily task done on seven days earns seven times, and a weekly one
  earns each week it is done. A task that happens once earns once. This is unlike the progress
  bars, which count tasks rather than occurrences (PROG-3).
- **RWD-10** A completion earns the reward the task has **when it is done**, on the day it is done
  for. A task without a reward earns nothing, and giving it one later does not earn for what was
  already done.
- **RWD-11** **Taking a completion back takes back what it earned**, whatever the reward is now. That
  covers unticking the box, unticking a checklist item or adding one to a finished task (CHK),
  and clearing a day on the Habits page (HAB-16). Marking an earlier day done on the Habits page
  earns for that day.
- **RWD-12** **A change of rule is not a completion.** Giving a task a rule, changing its rule or
  dropping it earns and takes back nothing, even where it changes which days read as done
  (RPT-13, RPT-14, RPT-30).
- **RWD-13** **Earned stays earned.** Changing or removing a reward, renaming the task, deleting it,
  and the trash purging it (TRASH) all leave what its completions earned in place.
- **RWD-14** A task earns at most once for a day. Completing, reopening and completing again the
  same day leaves one completion's worth, and two devices recording the same completion count
  it once.

- **RWD-44** What **Cases** gave is a row of the ledger like any other (RWD-23), named **Must do
  case**, **Nice to do case**, **Payday**, **Drop** or **Haul** rather than for a task, deleted the same way, and counting the same way towards the
  balance and the period tiles (RWD-17, RWD-21). It is earned on the day Cases was opened, and —
  unlike a period's bonus (RWD-26) — is **never taken back** by the day coming unclear again
  (CHST-5). The rest of it is on [its own page](cases.md).

## Clearing a period

- **RWD-24** Clearing **Today** earns points of its own: a **bonus**, one amount for the whole
  account rather than anything a task carries. It is a **whole number of points from 1 to 999**,
  and there is none to begin with — nothing earns a bonus until one is set (RWD-26). A task's
  reward pays for the task; this pays for the day.
- **RWD-25** The bonus is earned the moment **everything Today asks for is done** — when Today's
  bar reads 100% (PROG-3) — and is earned **for that day**, beside whatever the task itself earned.
  Any way the day comes to be clear earns it: the last open task ticked off, finished through its
  checklist, or leaving Today by being deleted or put off. A day with **nothing on it earns
  nothing**: there was nothing to clear.
- **RWD-26** It is earned **once a day**, however many more tasks are finished after it. **Anything
  that leaves Today unclear again takes it back** — unticking a task, or adding one Today shows — and
  clearing the day again earns it again. Taking back takes the whole of what that day was given,
  whatever the bonus is now (RWD-11). Only **today's** bonus is ever reached: what an earlier day
  earned stays as it was (RWD-13). As with every other earning, the device that makes the change
  records it (STORE-25).
- **RWD-27** The bonuses are set on **Rules** (RWD-39), with the same star panel a task's reward
  uses (RWD-5, RWD-6, RWD-42): **0 is no bonus**, every step and number typed is saved as it is made, and
  **+** from 0 gives **5** for Today, **20** for the week and **50** for the month — a longer
  stretch asks more. Changing one or taking it away only affects **periods from then on**; with no
  bonus set, clearing that period earns nothing and nothing is taken back.
- **RWD-28** A bonus is a row of the ledger like any other (RWD-23), named **All of Today done**,
  **All of this week done** or **All of this month done** rather than for a task, deleted the same
  way, and counting the same way towards the balance and the period tiles (RWD-17, RWD-21).
- **RWD-29** **This week** and **this month** have bonuses of their own, each its own amount, each
  earned and taken back by the rule above (RWD-25, RWD-26) asked of that period's bar rather than
  Today's (PROG-3). One change can earn all three at once: the last task of a month that is also the
  last of the week and of the day. A week's or a month's bonus is earned **on the day it came
  clear**, which may be any day inside it, and is taken back off that day wherever in the period it
  was — so a week cleared on Wednesday and unpicked on Friday loses what Wednesday was given. What
  an earlier week or month earned is never reached (RWD-13).

## Redeeming

- **RWD-15** Points are spent by **redeeming** them: a whole number of points, from 1, and **what
  for**. A note is required, up to 200 characters, trimmed at the ends. Redeem, or Enter, records it
  and clears the form. The form is at the foot of **Prizes** (RWD-36), under **Something else**:
  redeeming a prize or a wish is the same record with its name written in it for you.
- **RWD-16** **Nothing is spent that has not been earned.** Redeem stays off while the points asked
  for are more than the balance, with a line saying how many points there are. With no points at
  all, the form says there is nothing to redeem yet.
- **RWD-17** The **balance** is everything earned less everything redeemed, and less what skipping
  habits took (HAB-34). Taking back a completion whose points were already spent can take it
  **below zero**, and so can a skip, which is taken whatever the balance; it is shown as it is.
  What was spent is not rewritten.
- **RWD-18** Redemptions are listed on **History** among the earnings (RWD-38), **most recent
  first**. Each row shows its day (Today, Yesterday or a short date), what it was for and its points
  as **−3**. The **×** beside one deletes it **at once**, and its points go back to the balance; for
  a few seconds a toast offers to undo (UI-38, TRASH-3). Deleting a redemption does not put back a
  wish it bought: undoing the redemption as it is made is how that is done (RWD-41).

## Prizes and the wishlist

- **RWD-40** What points are spent on comes in **two kinds**, on two pages of their own (RWD-30).
  **Prizes** are the small things, as often as they can be afforded — a square of chocolate, a
  coffee, five minutes of scrolling: redeeming one **leaves it exactly where it was**, to be
  redeemed again tomorrow. The **wishlist** is the big ones, bought once — a phone, a bicycle, a
  trip: buying one **takes it off what the points can buy**. A bought wish stays listed at the end
  of the list, struck through and marked **Bought today** (or the day it was bought), with nothing
  to redeem and nothing to change; the **×** still takes it off the list, and what it was bought
  with stays in the history either way (RWD-38).
- **RWD-33** Each one is a **name** — up to 60 characters, on one line — and a **price**: **in
  money** once a point has a value (RWD-47), in whichever of its currencies is chosen (RWD-49), and
  a whole number of points from 1 until then. There are none of either to begin with. No two can share a name,
  whatever its case and whichever list they are on, so there is never a second Chocolate to wonder
  about; the box says **There is a prize called that already.** rather than making one.
- **RWD-34** One is **changed in place**: the pencil beside it opens its name and its price
  together, Enter or leaving them both keeps the change, Escape gives it up. A price box left as it
  opened, in the currency it opened in, leaves the price as it was, so a rename never reprices. The **×** takes it off
  its list, asking first in the app's own sheet (UI-74), since there is nothing to undo it from:
  **Delete the prize "Coffee"?** — or **the wish** on the wishlist — then `It comes off this list.`
  and `The times you redeemed it stay in "History".` **Delete** goes ahead; anything else leaves it
  on the list. Renaming, repricing or deleting
  one **never rewrites what it was already redeemed for**: that redemption keeps the name and the
  points it was made with, as a completion keeps what it earned (RWD-3, RWD-17).
- **RWD-35** Each list shows **what can still be bought first, cheapest first** in points at the
  rate as it stands (RWD-47), then by name, so what is within reach heads the list and what is being
  saved up for follows it, whatever currency each is priced in. One no rate can count in points
  follows the rest (RWD-48). What has been bought comes last.
- **RWD-36** **Redeem** beside one spends its price on its name, there and then. It is **off while
  the balance does not cover it** (RWD-16), and the row says how many points are still to earn —
  `4 975 to go` — and off for a wish already bought. A row reads across in **columns** that line
  up from row to row, the same whatever the name or the price: the price in points with its unit —
  `100 000 points` — then in money where a point has a value (RWD-32), or as it was set, in its own
  currency, for one priced in money (RWD-47), **Redeem**, and what is
  still to go, so a long price never pushes the button along. A phone has room for the price in
  points alone, written as a bare number. Under the **Prizes** list, **Something else**
  is the plain redeem form (RWD-15), for a treat that is not worth writing down; the wishlist has
  none, a wish being something you write down first.
- **RWD-41** Redeeming **says so**: a toast names what the points went on and how many they were —
  `Redeemed “Chocolate” for 20 points` — and offers to **undo** for a few seconds (UI-38), which
  gives the points back and puts a bought wish back among what can be bought. Without it a click
  would look like nothing happening, since a prize's row is meant not to change.
- **RWD-37** Each list opens with **what there is to spend**, and how the points stand (RWD-30)
  says what that reaches: for the prizes, **Within reach:** the ones the balance covers; for the
  wishlist, **Saving up for** the cheapest one it does not, with how far off it is. With neither
  list started it offers to name something instead.

- **RWD-47** Once a point has a value (RWD-31), **prizes and wishes are priced in money**: the
  price box on either list takes money to the penny, from 0.01 to 1 000 000 000, in the currency
  written after it (RWD-49) — `₴30 000`, what the phone costs in a shop. What one costs **in points
  follows from the rate as it stands**: the fewest whole points worth at least its money, so at
  `1 point = ₴10` the phone is **3 000 points** and a `₴25` cake is 3. A point made worth more
  brings everything priced in money nearer without anything being repriced; what was already
  bought keeps the points it was bought for in History (RWD-34). While a point has no value, both
  lists are priced in points. One priced in points stays so until its price is changed: its pencil
  opens the price in the main currency, starting at what its points come to, and keeping a new
  amount prices it in money from then on. A currency is the same one whatever its case: `uah` is
  `UAH`.
- **RWD-48** One priced in money that **no rate counts** — the value taken away, or its currency
  taken off Rules — **cannot be redeemed**, and says why on a line under it rather than leaving a
  dimmed Redeem to explain itself: `Priced in ₴, and a point has no value yet, so it can't be
  bought.`, with **Set what a point is worth**; or `Priced in ₴, which has no rate on "Rules", so it
  can't be bought. Add one there, or change its price.`, with **Add a rate for ₴** — both of which
  open Rules. Its pencil then opens the price box **empty** in the main currency, since its number
  would mean something else there. It shows its money as it was set — on a phone, where the points
  would be — and `— points` beside it, sorts after those that can be counted (RWD-35), and is never
  what is being saved up for (RWD-37).

## What a point is worth

- **RWD-31** A point can be given a **value in money** — `1 point = 1 UAH` — set on **Rules**
  (RWD-39): an amount of more than nothing, to two decimal places, and a currency of up to 8
  characters, written however it is written: the **main currency**. There is none to begin with.
  Both boxes are saved as they are typed, once they say something that can be a rate; a box left
  saying anything else goes back to what is saved. The **×** forgets the rate again, and the other
  currencies with it (RWD-49).
- **RWD-32** The value **counts nothing** but what a price set in money costs (RWD-47). It
  changes no balance, no earning and no redemption already made — elsewhere it only spells the
  points out in money, in the main currency, beside them: the balance on how the points stand and on
  both lists, and the price of one priced in points. Both lists also say the **rates** themselves
  under the balance — `Rate: 1 point = ₴10 · $1 = ₴41.50` — so a price in money can be checked
  against the points, with **Change** beside them, which opens Rules (RWD-39). With no value set, nothing says it, the rate
  included, and the points are counted in points alone. It is always the rate **as it stands
  now**, never the rate a point was earned at.
- **RWD-49** Beside the main currency, Rules can hold **up to four other currencies**, under
  **Other currencies**: each a row saying what **one of it is worth in the main one** — `1 [USD] =
  [41.50] ₴` — to four decimal places, so a weaker currency can be said in a stronger one too
  (`1 UAH = 0.0241 $`). **Add a currency** opens a row of its own, kept with **Add** or Enter once
  it names a currency not there already and a rate of more than nothing, and given up with Escape or
  its **×**; what will not do is said under it. A row there is changed as it is typed, as the main
  rate is, and its **×** takes the currency off — whatever is priced in it then cannot be bought
  until it is back (RWD-48). The main currency cannot be one of them. With more than one currency,
  the price box on either list has **a switch of their signs** beside it — `₴ | $` — and each prize
  or wish is priced in the one chosen, so a coffee can be `₴60` and a laptop `$1 000` and both cost
  points: its money is said in the main currency at its row's rate, and counted from there (RWD-47).
  A new one starts in the currency **the latest added to that list was priced in**, so a list kept
  in dollars stays in dollars, and else in the main one; one being changed starts in its own. A
  press on the switch keeps the caret in the box, and changing only the currency reprices it at
  the same number. Rates are written as they are typed: nothing fetches them.
- **RWD-50** A currency is written as its **sign** wherever an amount is — `₴`, `$`, `€`, `£`,
  `zł` — where its name is a currency code the browser knows a sign for, whatever its case; any
  other name is written as it was typed (`CHF`, `hours`). A sign of **one character goes in front**
  of the amount, as on a price tag — `$1 000`, `₴62.50`, `-$5` — and anything longer **after it**,
  as a word would be — `100 zł`, `3 hours`. The boxes on Rules where a currency is named keep its
  name as typed.
- **RWD-46** Every amount the rewards spell out has its **thousands set apart** by a space —
  `1 730`, `100 000 points`, `₴1 000 000`, `99 827 to go` — from four figures on, with
  pennies only where there are any (`₴62.50`). The space is one a line never breaks at, so a
  number never splits across two lines, and a space reads the same whichever way the reader's
  country writes a decimal point, as a comma or a dot would not. It is how the balance, a price,
  money, what is still to go, what each period earned and History's rows are written, and what a
  toast says was spent.

## The Rewards pages

- **RWD-19** **Rewards** has its own entry in the sidebar, with its five pages indented under it
  and a chevron that **folds them away** as Lists folds its lists (UI-30, LST-26); folded, Rewards
  itself is marked wherever you are under it, and open, each page is marked on its own. On a phone it
  has a **tab of its own** in the bottom bar, marked on any of its pages (UI-32), and that tab has
  **the same pages in a menu**, indented under Rewards as the sidebar indents them (UI-67) — it is no
  longer under **More** (UI-45). Pressing **R** opens it from anywhere (UI-57), on how the points
  stand.
- **RWD-20** **Rewards** itself is **how the points stand**, top to bottom: the **balance**, an **i**
  beside it (UI-73) saying how points are earned and what the bonus is for; what it is worth in
  money where a point has a value (RWD-32); what was **earned** in each period (RWD-21); **Finish
  everything, earn extra** — the three period bonuses **side by side in one row**, each its amount
  and where it stands: `+5 earned`, `+20 all done = earned`, or `— no bonus` (RWD-27, RWD-29); where
  **Cases** stands — the Must do and Nice to do cases on a day with tasks in those blocks (CHST-34), Payday for clearing Today, the Drop, which arrives at a random time, and the Haul, ready on Monday and planned until then, each with what it can pay (CHST-10), and
  whether one is waiting or, with none waiting, what those opened today gave between them (CHST-26, CHST-28); and what the balance reaches on each
  list (RWD-37). Nothing is spent or set here. None of the five pages has a box for adding a task,
  or a rail (UI-2).
- **RWD-30** Rewards is **six pages**: **Rewards** itself (RWD-20), **Cases**, which finishing Today's blocks
  and all of Today earns keys to ([Cases](cases.md), CHST-22), **History** (RWD-38),
  **Prizes** and **Wishlist** (RWD-40) and **Rules** (RWD-39). Their addresses are `#/rewards`,
  `#/rewards/cases`,
  `#/rewards/history`, `#/rewards/prizes`, `#/rewards/wishlist` and `#/rewards/rules` (UI-36). Cases comes **first of the five under Rewards**: it is the only one with something waiting on it. A **strip of
  all six runs across the top of whichever is open** (UI-84), the one you are on marked, so the
  next one is a click or a tap away without going back to the sidebar or the bar — its pills a
  thumb's height on a phone and compact on a wide screen (UI-49). A wide screen also has them in the sidebar
  (RWD-19); a phone, which has no sidebar, in the **Rewards tab's menu**, so one is two taps away
  from anywhere in the app (UI-67). Each page answers one question:
  where am I, what is today worth, where did it all go, what can I have now, what am I saving for,
  and what earns it.
- **RWD-38** **History** is everything that happened to the points in **one run**, most recent
  first: what was earned (RWD-23) and what was spent (RWD-18) together, each row its day, what it
  was, and how many points it moved — **+5** earned, **−3** spent, told apart by the sign and a
  slight tint and no more, since they are one story. What a habit's skip took (HAB-34) is on the
  spent side, named `Skipped “stretch”` for the habit as it was called then; its **×** gives the
  points back without taking the skip back, and a screen reader hears the points as lost. A row that moved nothing, an empty Drop
  (CHST-11), reads **0**, with no sign. Within a day what was spent comes first. It is
  a page of its own rather than the foot of how the points stand: a year of days is a long page, and
  how you are doing should not be behind it.
- **RWD-39** **Rules** is what earns points and what they are worth, top to bottom: the reward a
  **new task** starts with (RWD-45), the bonus for clearing **Today**, **this week** and **this
  month** (RWD-27) — under **Finish everything, earn extra**, one row each with its amount to set,
  and once that period has paid its bonus, a green **Earned today**, **Earned this week** or
  **Earned this month** beside its name; the tiles of where each stands are on how the points stand
  alone (RWD-20) — and
  what a point is worth in money (RWD-31), with the other currencies under it (RWD-49). What a task earns once it is made is not here — that is
  set on the task, with its star (RWD-5), being that task's own; everything on Rules is one amount
  for the whole account.
- **RWD-21** Points **earned** are shown on how the points stand, for **today**, **this week**
  (Monday to Sunday, PROG-2), **this month** and **this year**, one tile each. Underneath is what
  was redeemed in that period, when anything was, and under that, in red, what skipping habits took — `−6 for
  skips` (HAB-34) — when anything did: off the balance, but not spent on anything, so said apart.
  A completion counts on the day it was done for, so an earlier
  day marked on the Habits page counts on that day. A redemption counts on the local day it was
  made, and a skip on the day skipped. Completions of deleted tasks still count (RWD-13).
- **RWD-22** Until the ledger has loaded, each of the rewards pages says it is loading rather than
  showing zeros; a ledger the account **refused** says **Couldn’t load your points. Reload to try
  again.** in its place, for the same reason a task list that could not be loaded says so rather than looking empty
  (STORE-13). A balance of 0 means no points, never points unread.
- **RWD-23** Completions that earned points are listed on **History** among the redemptions
  (RWD-38), **most recent day first**. Each row shows its day (Today, Yesterday or a short date),
  the task's title — or what a period's bonus cleared (RWD-28) — and its points as **+5**. A task that has been purged still shows as **Deleted task** — earned stays earned
  (RWD-13). The **×** beside one deletes it **at once**, and its points leave the balance; for a few
  seconds a toast offers to undo (UI-38, TRASH-3). That does not reopen the task: undoing the
  completion is how that is done.

---

**Where it lives:** `src/core/reward.ts` (a task's reward, its starting amount, what a change earns
and takes back), `src/core/bonus.ts` (whether a period is clear, and what clearing it earns),
`src/core/penalty.ts` (what a habit's skip costs, HAB-34),
`src/core/prize.ts` (the prizes and the wishlist), `src/core/pointValue.ts` (what a point is worth),
`src/core/redemption.ts` (redeeming, the balance, the totals and the histories),
`src/app/components/RewardPicker.tsx` (the panel), `src/app/components/TaskItem.tsx` (the star on the
row), `src/app/components/AddTaskSheet.tsx` and `src/app/TasksScreen.tsx` (a new task's starting
reward), `src/app/components/RewardsPage.tsx` (how the points stand), `RewardsHistoryPage.tsx`,
`LedgerList.tsx` (the one run of rows), `PrizeListPage.tsx` (both lists), `RewardRulesPage.tsx`,
`BonusTiles.tsx` (where each bonus stands, on both pages),
`SectionNav.tsx` (the strip across the rewards pages, UI-84), `RedeemForm.tsx`, `RewardTotals.tsx`, `StarIcon.tsx`,
`GiftIcon.tsx`, `TrophyIcon.tsx`, `HistoryIcon.tsx`, `src/app/rewardLabels.ts` and
`src/app/prizeLabels.ts` (wording; how an amount is written — `describeAmount` — and a currency's
sign — `currencySign`), `src/app/useUndoToast.ts` (what a toast says), `src/app/useTasks.ts`
(recording what a change earns), `src/app/useRewards.ts`, `src/app/usePrizes.ts`,
`src/app/storageProblem.ts` (what a refused load says), `src/app/useUndoToast.ts` (undo after
deleting an earning or a redemption), `src/app/TasksScreen.tsx`, `src/app/view.ts` (the pages
and their addresses), `src/app/components/SideNav.tsx` (the entry and its fold),
`src/app/components/BottomNav.tsx` (the tab),
`src/app/letterShortcut.ts` and `src/app/useLetterShortcut.ts` (`R` opens Rewards),
`src/storage/rewardRepository.ts`, `firestoreRewardRepository.ts`, `rewardSchema.ts`,
`prizeRepository.ts`, `firestorePrizeRepository.ts`, `localPrizeRepository.ts`, `prizeSchema.ts` —
see [Storage](storage.md).
**Cases**, which finishing Today earns the keys to, has [a page of its own](cases.md).
**Tested in:** `src/core/reward.test.ts`, `src/core/bonus.test.ts`, `src/core/penalty.test.ts`, `src/core/prize.test.ts`,
`src/core/pointValue.test.ts`, `src/core/redemption.test.ts`, `src/core/task.test.ts`,
`src/storage/rewardSchema.test.ts`, `src/storage/prizeSchema.test.ts`,
`src/app/useTasks.test.ts` (what a change records), `src/app/useRewards.test.ts`,
`src/app/usePrizes.test.ts`, `src/app/components/RewardPicker.test.tsx`,
`src/app/components/RewardsPage.test.tsx`, `src/app/components/PrizeListPage.test.tsx`,
`src/app/components/LedgerList.test.tsx`, `src/app/rewardLabels.test.ts` (how an amount is written),
`src/app/components/RewardRulesPage.test.tsx`, `src/app/components/SectionNav.test.tsx`,
`src/app/components/RedeemForm.test.tsx`, `src/app/components/AddTaskSheet.test.tsx`,
`src/app/components/TaskItem.test.tsx`, `src/app/components/SideNav.test.tsx`,
`src/app/components/BottomNav.test.tsx`, `src/app/components/MorePage.test.tsx`,
`src/app/letterShortcut.test.ts` and `src/app/useLetterShortcut.test.ts` (`R` opens Rewards).
