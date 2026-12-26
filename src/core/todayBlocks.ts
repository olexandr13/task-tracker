/**
 * Today divided into blocks: what must be done, what would be nice to do, and
 * what is left for spare energy. A short list that has to be done is one that
 * gets done, where one long list of everything is given up on.
 *
 * Which block a task is in is derived from the task and the owner's rules, never
 * stored on the task: a task turning overdue, or a rule changed on Settings,
 * moves it by itself.
 */

import { completionSpan } from './completed'
import { isOverdue } from './due'
import { isFeatureOn, type FeaturesOff } from './feature'
import { isInListOrNested, type List, type ListId } from './list'
import { summarize, type Period, type Progress } from './progress'
import { hasTag, sameTag } from './tag'
import { isComplete, type Task } from './task'

export type TodayBlock = 'must' | 'nice' | 'spare'

/** The blocks in the order Today draws them. */
export const TODAY_BLOCKS: readonly TodayBlock[] = ['must', 'nice', 'spare']

/** The blocks with rules of their own: everything no rule speaks for is nice to do. */
export type RuledBlock = Exclude<TodayBlock, 'nice'>

/** The lists and tags whose tasks go in a block. */
interface BlockSources {
  readonly lists: readonly ListId[]
  readonly tags: readonly string[]
}

/** Which of today's tasks go in which block, as the owner set it on Settings. */
export interface TodayRules {
  readonly must: BlockSources & {
    readonly overdue: boolean
    readonly highPriority: boolean
    /** Tasks due at an hour. */
    readonly timed: boolean
  }
  readonly spare: BlockSources & {
    readonly lowPriority: boolean
  }
}

/** The rules until the owner sets their own. */
export const DEFAULT_TODAY_RULES: TodayRules = {
  must: { overdue: true, highPriority: true, timed: true, lists: [], tags: [] },
  spare: { lowPriority: true, lists: [], tags: [] },
}

/** The rules, with every list there is, which a rule naming a list needs to reach the lists inside it. */
export interface TodayPlan {
  readonly rules: TodayRules
  readonly lists: readonly List[]
}

/**
 * The block of Today a task belongs in. What must be done is asked first, so a
 * task both blocks would take — a low priority one that is overdue — is never put
 * out of sight among the spare. A done task keeps the block it was finished in, so
 * finishing one never moves it to another (PROG-18).
 */
export function todayBlockOf(task: Task, { rules, lists }: TodayPlan, now: Date = new Date()): TodayBlock {
  const { must, spare } = rules
  const comesFrom = ({ lists: from, tags }: BlockSources) =>
    from.some((id) => isInListOrNested(task, id, lists)) || tags.some((tag) => hasTag(task, tag))

  if (
    (must.overdue && wasOverdue(task, now)) ||
    (must.highPriority && task.priority === 'high') ||
    (must.timed && task.dueTime !== null) ||
    comesFrom(must)
  ) {
    return 'must'
  }
  return (spare.lowPriority && task.priority === 'low') || comesFrom(spare) ? 'spare' : 'nice'
}

/** Whether the task is late, or was when it was finished: a done task is no longer overdue itself. */
function wasOverdue(task: Task, now: Date): boolean {
  if (task.completedAt === null || !isComplete(task, now)) return isOverdue(task, now)
  return isOverdue({ ...task, status: 'todo', completedAt: null }, new Date(task.completedAt))
}

/** How far one block of a period's tasks has got. */
export interface BlockProgress extends Progress {
  readonly block: TodayBlock
}

/**
 * A period's tasks counted block by block, in the blocks' order: the milestones
 * its bar is divided by (PROG-18). A block with nothing in it is left out. The
 * tasks are those `summarize` counts, each in one block, so the blocks add up to it.
 */
export function summarizeBlocks(
  tasks: readonly Task[],
  period: Period,
  plan: TodayPlan,
  now: Date = new Date(),
): BlockProgress[] {
  return TODAY_BLOCKS.map((block) => ({
    block,
    ...summarize(tasks.filter((task) => todayBlockOf(task, plan, now) === block), period, now),
  })).filter(({ total }) => total > 0)
}

/**
 * Whether the day's must-do work is over with other tasks still open, which
 * Today praises (LIST-32). `tasks` are Today's own. Something has to have been
 * finished today: a day that asked for nothing yet has nothing to praise, and
 * nor has one whose only done task was ticked off ahead, on a day before.
 */
export function isMustCleared(tasks: readonly Task[], plan: TodayPlan, now: Date = new Date()): boolean {
  const open = tasks.filter((task) => !isComplete(task, now))
  return (
    open.length > 0 &&
    open.every((task) => todayBlockOf(task, plan, now) !== 'must') &&
    tasks.some((task) => completionSpan(task, ['today'], now) === 'today')
  )
}

/** The rules less those about a feature switched off, which are kept but ask nothing (FEAT-3). */
export function rulesInPlay(rules: TodayRules, off: FeaturesOff): TodayRules {
  const inPlay = <Block extends BlockSources>(block: Block): Block => ({
    ...block,
    lists: isFeatureOn(off, 'lists') ? block.lists : [],
    tags: isFeatureOn(off, 'tags') ? block.tags : [],
  })
  return { must: inPlay(rules.must), spare: inPlay(rules.spare) }
}

const OTHER: Readonly<Record<RuledBlock, RuledBlock>> = { must: 'spare', spare: 'must' }

/** The rules with one block's lists and tags changed, the rest of that block as it was. */
function withSources(rules: TodayRules, block: RuledBlock, sources: Partial<BlockSources>): TodayRules {
  return block === 'must'
    ? { ...rules, must: { ...rules.must, ...sources } }
    : { ...rules, spare: { ...rules.spare, ...sources } }
}

/**
 * Puts a list's tasks in a block, or takes the rule away. A list is in one block
 * at most, so giving it to one takes it from the other.
 */
export function setBlockList(rules: TodayRules, block: RuledBlock, id: ListId, on: boolean): TodayRules {
  const without = (from: RuledBlock) => rules[from].lists.filter((list) => list !== id)
  if (!on) return withSources(rules, block, { lists: without(block) })
  const other = OTHER[block]
  return withSources(withSources(rules, other, { lists: without(other) }), block, { lists: [...without(block), id] })
}

/** Puts a tag's tasks in a block, or takes the rule away, as `setBlockList` does a list's. */
export function setBlockTag(rules: TodayRules, block: RuledBlock, name: string, on: boolean): TodayRules {
  const without = (from: RuledBlock) => rules[from].tags.filter((tag) => !sameTag(tag, name))
  if (!on) return withSources(rules, block, { tags: without(block) })
  const other = OTHER[block]
  return withSources(withSources(rules, other, { tags: without(other) }), block, { tags: [...without(block), name] })
}

/** The rules once a tag is renamed: whatever named it names it still. The same rules when none did. */
export function renameRulesTag(rules: TodayRules, from: string, to: string): TodayRules {
  const block = (['must', 'spare'] as const).find((name) => rules[name].tags.some((tag) => sameTag(tag, from)))
  if (block === undefined) return rules
  return withSources(rules, block, { tags: rules[block].tags.map((tag) => (sameTag(tag, from) ? to : tag)) })
}

/** The rules once a tag is gone from everywhere. The same rules when none named it. */
export function removeRulesTag(rules: TodayRules, name: string): TodayRules {
  const block = (['must', 'spare'] as const).find((at) => rules[at].tags.some((tag) => sameTag(tag, name)))
  return block === undefined ? rules : setBlockTag(rules, block, name, false)
}
