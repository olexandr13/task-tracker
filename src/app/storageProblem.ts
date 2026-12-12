import { t } from './language'

/**
 * Something the database — or, as guest, the browser — refused: reading the
 * account's data in, or keeping a change. Being offline is not one: changes are
 * kept on the device and sent later (STORE-18), and the sync notice says so.
 */
export type StorageProblem = 'load' | 'save'

/** Called by whatever holds the account's data when the service behind it refuses. */
export type ReportProblem = (problem: StorageProblem) => void

/** For a caller with nowhere to say it: the console has it already. */
export const ignoreProblems: ReportProblem = () => {}

export const STORAGE_PROBLEM_LABELS: Record<StorageProblem, string> = {
  load: t({ en: 'Couldn’t load everything from your account. Reload to try again.', uk: 'Не вдалося завантажити все з вашого акаунта. Перезавантажте сторінку, щоб спробувати ще раз.' }),
  save: t({ en: 'Couldn’t save a change. Reload to see what was kept.', uk: 'Не вдалося зберегти зміну. Перезавантажте сторінку, щоб побачити, що збереглося.' }),
}

/** What a list says in place of being empty when its tasks could not be loaded. */
export const TASKS_NOT_LOADED = t({ en: 'Couldn’t load your tasks. Reload to try again.', uk: 'Не вдалося завантажити ваші завдання. Перезавантажте сторінку, щоб спробувати ще раз.' })

/** What the Rewards page says in place of the points when the ledger could not be loaded. */
export const POINTS_NOT_LOADED = t({ en: 'Couldn’t load your points. Reload to try again.', uk: 'Не вдалося завантажити ваші бали. Перезавантажте сторінку, щоб спробувати ще раз.' })

/**
 * The one worth saying of two. A failed load outranks a failed save: the screen
 * is not showing what the account holds, and saving over it is what to avoid.
 */
export function worseProblem(a: StorageProblem | null, b: StorageProblem): StorageProblem {
  return a === 'load' || b === 'load' ? 'load' : 'save'
}
