import { createContext, useContext } from 'react'
import {
  ALL_FEATURES_ON,
  isFeatureOn,
  isModeAvailable,
  sortLists,
  type Feature,
  type FeatureMode,
  type FeaturesOff,
  type List,
} from '../core'
import {
  DEFAULT_VIEW,
  isGoalView,
  isModesView,
  isOneListView,
  isRewardsView,
  isTagView,
  ON_MORE,
  oneListView,
  parentView,
  UNDER_MODES,
  UNDER_ORGANIZE,
  UNDER_REFLECT,
  UNDER_REWARDS,
  UNDER_SETTINGS,
  type FixedView,
  type ModeView,
  type SectionView,
  type View,
} from './view'

/**
 * The features switched off on Settings (FEAT-1), for whatever is drawn deep
 * inside a row, a card or a sheet — a picker, a chip, a menu entry — to ask
 * without every list between handing it down. The screen provides it; drawn
 * on its own, as in a test, everything is on.
 */
export const FeaturesContext = createContext<FeaturesOff>(ALL_FEATURES_ON)

/** The features switched off, as the screen it is drawn on has them. */
export function useFeaturesOff(): FeaturesOff {
  return useContext(FeaturesContext)
}

/** Whether a feature is in use, as the screen it is drawn on has it. */
export function useFeatureOn(feature: Feature): boolean {
  return isFeatureOn(useFeaturesOff(), feature)
}

/** The mode each mode's page is of, by the name core knows it under. */
const MODE_OF_VIEW: Readonly<Record<ModeView, FeatureMode>> = {
  'modes/procrastination': 'procrastination',
  'modes/warm-up': 'warmUp',
  'modes/nudge': 'nudge',
  'modes/check-in': 'checkIn',
}

/** Whether a mode is there at all: listed, reachable, and doing anything (FEAT-9). */
export function isModeViewOn(off: FeaturesOff, view: ModeView): boolean {
  return isModeAvailable(off, MODE_OF_VIEW[view])
}

/** The modes there are, in the order Modes lists them (MODE-2). */
export function modesShown(off: FeaturesOff): ModeView[] {
  return UNDER_MODES.filter((view) => isModeViewOn(off, view))
}

/** The pages under Rewards there are, in the order they are listed (RWD-30): Cases only while it is on. */
export function rewardsPagesShown(off: FeaturesOff): (typeof UNDER_REWARDS)[number][] {
  return UNDER_REWARDS.filter((page) => page !== 'rewards/cases' || isFeatureOn(off, 'cases'))
}

/** The pages More lists (UI-45), less those switched off: Organize or Reflect once all it holds is. */
export function morePagesShown(off: FeaturesOff): (typeof ON_MORE)[number][] {
  return ON_MORE.filter((page) => isViewOn(page, off))
}

/** The pages Organize lists (UI-81), less those switched off. */
export function organizePagesShown(off: FeaturesOff): (typeof UNDER_ORGANIZE)[number][] {
  return UNDER_ORGANIZE.filter((page) => isViewOn(page, off))
}

/** The pages Reflect lists (UI-83), less those switched off. */
export function reflectPagesShown(off: FeaturesOff): (typeof UNDER_REFLECT)[number][] {
  return UNDER_REFLECT.filter((page) => isViewOn(page, off))
}

/**
 * The pages of a section's strip (UI-84), in the sidebar's order (UI-30): the
 * section itself first, then what is under it there, less what is switched
 * off — for Lists the Inbox and every list, which only `lists` can say.
 */
export function sectionPagesShown(section: SectionView, off: FeaturesOff, lists: readonly List[] = []): View[] {
  switch (section) {
    case 'lists':
      return ['lists', 'inbox', ...sortLists(lists).map((list) => oneListView(list.id))]
    case 'rewards':
      return ['rewards', ...rewardsPagesShown(off)]
    case 'modes':
      return ['modes', ...modesShown(off)]
    case 'organize':
      return ['organize', ...organizePagesShown(off)]
    case 'reflect':
      return ['reflect', ...reflectPagesShown(off)]
    case 'settings':
      return ['settings', ...UNDER_SETTINGS]
  }
}

/**
 * Whether a view is there to go to (FEAT-2): a page of a feature switched off
 * is not, nor More, Organize or Reflect once everything on it is, nor a mode whose
 * feature is off. The tasks, the trash and settings always are.
 */
export function isViewOn(view: View, off: FeaturesOff): boolean {
  const on = (feature: Feature) => isFeatureOn(off, feature)

  if (view === 'habits') return on('habits')
  if (view === 'rewards/cases') return on('cases')
  if (isRewardsView(view)) return on('rewards')
  if (view === 'level') return on('levels')
  if (view === 'lists' || view === 'inbox' || isOneListView(view)) return on('lists')
  if (view === 'goals' || isGoalView(view)) return on('goals')
  if (view === 'tags' || isTagView(view)) return on('tags')
  if (view === 'notes') return on('notes')
  if (view === 'balance') return on('balance')
  if (view === 'areas') return on('areas')
  if (view === 'activity') return on('activity')
  if (view === 'journal') return on('journal')
  if (view === 'assistant') return on('assistant')
  if (view === 'notifications') return on('notifications')
  if (view === 'modes') return on('modes')
  if (isModesView(view)) return isModeViewOn(off, view)
  if (view === 'organize') return organizePagesShown(off).length > 0
  if (view === 'reflect') return reflectPagesShown(off).length > 0
  if (view === 'more') return morePagesShown(off).length > 0
  return true
}

/**
 * Where an address naming a page that is switched off lands (FEAT-2): the
 * nearest page above it that is on — the Rewards page for Cases, Tasks for
 * a list — or Today where nothing above it is.
 */
export function nearestViewOn(view: View, off: FeaturesOff): View {
  for (let at: View | null = view; at !== null; at = parentView(at)) {
    if (isViewOn(at, off)) return at
  }
  return DEFAULT_VIEW
}

/** Every fixed view there is to go to, for a list of them to be filtered by. */
export function fixedViewsOn(views: readonly FixedView[], off: FeaturesOff): FixedView[] {
  return views.filter((view) => isViewOn(view, off))
}
