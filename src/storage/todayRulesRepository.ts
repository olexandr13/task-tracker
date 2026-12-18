import type { TodayRules } from '../core'

/**
 * Where the rules dividing Today into blocks are kept (LIST-30, STORE-74).
 *
 * Kept in the account rather than on the device, as the feature switches are
 * (STORE-56): what has to be done today is the same at the laptop and the phone.
 *
 * Every call site talks to this interface rather than to the service behind it,
 * as with the tasks (./taskRepository).
 */
export interface TodayRulesRepository {
  /**
   * Calls back with the rules once they are known, and again whenever they
   * change — here, in another tab or on another device. Null is none set yet:
   * the app's own apply. Returns the way to stop.
   */
  subscribe(onRules: (rules: TodayRules | null) => void, onError: (error: unknown) => void): () => void
  /** Keeps the rules as they now stand. */
  save(rules: TodayRules): Promise<void>
  /** Takes on rules from elsewhere — the guest's, a backup file's — only where there are none already. */
  importRules(rules: TodayRules): Promise<void>
}
