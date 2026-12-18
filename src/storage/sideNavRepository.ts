/**
 * How the sidebar is laid out: which of its groups are folded away. A new
 * setting goes here, with its default below and a bump of
 * `SIDE_NAV_SCHEMA_VERSION`.
 */
export interface SideNavState {
  /** Every list is shown, indented under Lists. */
  readonly listsOpen: boolean
  /** The rewards pages are shown, indented under Rewards. */
  readonly rewardsOpen: boolean
  /** The modes are shown, indented under Modes. */
  readonly modesOpen: boolean
  /** Tags, the notes and Modes are shown, indented under Organize (UI-81). */
  readonly organizeOpen: boolean
  /** Balance, the activity log and the journal are shown, indented under Reflect (UI-83). */
  readonly reflectOpen: boolean
  /** Settings' pages are shown, indented under Settings (UI-35). */
  readonly settingsOpen: boolean
}

/** How the sidebar is laid out until the owner folds anything: everything open but Settings, which is gone to seldom. */
export const DEFAULT_SIDE_NAV_STATE: SideNavState = {
  listsOpen: true,
  rewardsOpen: true,
  modesOpen: true,
  organizeOpen: true,
  reflectOpen: true,
  settingsOpen: false,
}

/**
 * Where the sidebar's layout is kept between visits.
 *
 * It belongs to the device rather than the account, as the View options do:
 * how much of the sidebar a screen has room for is the screen's business. Kept
 * in the browser, it is there the moment the app opens, so the sidebar never
 * folds or unfolds once it is drawn.
 */
export interface SideNavRepository {
  load(): SideNavState
  save(state: SideNavState): void
  /** Calls `listener` when another window on this device saves it (STORE-61); returns how to stop. */
  subscribe(listener: () => void): () => void
}
