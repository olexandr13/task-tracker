# Language

The app can be read in English or in Ukrainian. It opens in the language the device prefers, and
the language can be picked on Settings instead, for every device signed in to the account.

## The languages

- **LANG-1** The app is written in **English and Ukrainian**: every page, button, hint, message,
  confirmation, screen-reader label and notification. What the owner wrote — task titles, lists,
  tags, notes, the journal — stays as written. The page tells the browser which language it is in, so
  spelling, speech and hyphenation follow it. Lengths of time read in the language too (`1 год 30 хв`).
  Every box that takes a length accepts `h` and `m` as well as `год` and `хв`, so a length filled in
  for the owner can be changed in place.
- **LANG-2** With nothing picked, the app **follows the device**: Ukrainian where the browser's
  preferred languages put Ukrainian before English, English otherwise, including for any other
  language.

## Picking one

- **LANG-3** **Settings → Appearance → Language** has three choices: **Device** (LANG-2),
  **English** and **Українська**, each language named in itself so it can be found from either. The
  choice is the **account's** (STORE-73), so it is the same on every device signed in. A guest's is
  kept in the browser and moved in on signing in, unless the account has picked one already. The
  page **reloads** in the new language as soon as it is picked, on this device and on any other that
  has the app open.
- **LANG-4** A word with no Ukrainian is said in **English** rather than left out, so a page is never
  missing text.
- **LANG-5** Dates, times and numbers are written the way the language writes them: `13 груд.`,
  weekday names, and Ukrainian plural forms (`1 бал`, `2 бали`, `5 балів`).

---

**Where it lives:** `src/core/language.ts` (the languages and which one applies),
`src/app/language.ts` (`t`, `plural` and `locale`, settled once as the page loads),
`src/app/useLanguage.ts` (the choice, and reloading when it changes),
`src/app/components/LanguagePicker.tsx` (the control on Settings), the `*Labels.ts` modules (what is
said), `src/storage/languageSchema.ts`, `firestoreLanguageRepository.ts`,
`localLanguageRepository.ts` and `localStorageLanguageRepository.ts` (keeping it).

**Tested by:** `src/core/language.test.ts`, `src/storage/languageSchema.test.ts`,
`src/app/useLanguage.test.ts`, `src/app/components/LanguagePicker.test.tsx`.
