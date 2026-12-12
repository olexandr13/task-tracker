/**
 * Every test reads the app in English (LANG-1), whatever language the machine
 * running it prefers: the wording the tests look for is the English. Loaded for
 * every test file (`setupFiles` in vite.config.ts), before the file's own
 * imports, so constants are in English too. A test of the Ukrainian itself
 * sets it with `setLanguageForTests` and puts English back after.
 */
import { setLanguageForTests } from '../app/language'

setLanguageForTests('en')
