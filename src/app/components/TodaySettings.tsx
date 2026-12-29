import type { ReactNode } from 'react'
import {
  distinctTags,
  sameTag,
  setBlockList,
  setBlockTag,
  sortLists,
  type List,
  type RuledBlock,
  type TodayRules,
} from '../../core'
import { useFeatureOn } from '../features'
import { t } from '../language'
import { deleteControl } from '../rowControls'
import { tagColorOf, useTagColors } from '../tagColors'
import { tagChipTone } from '../tagTones'
import { MUST_INTRO, NICE_INTRO, SPARE_INTRO, TODAY_BLOCK_LABELS } from '../todayLabels'
import { ListsPicker } from './ListsPicker'
import { Loading } from './Loading'
import { OptionSwitch } from './OptionSwitch'
import { SettingsCard } from './SettingsCard'
import { TagPicker } from './TagPicker'

const note = 'text-xs text-neutral-500 dark:text-neutral-400'
const chip = 'flex min-w-0 items-center gap-0.5 rounded-full py-0.5 pr-0.5 pl-2 text-xs'
const chipPlain = 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'

interface TodaySettingsProps {
  /** How Today is divided (LIST-30), and whether the account has said yet. */
  rules: TodayRules
  loading: boolean
  /** Every list there is, to choose from. */
  lists: readonly List[]
  /** Every tag there is, to choose from. */
  knownTags: readonly string[]
  onChange: (change: (latest: TodayRules) => TodayRules) => void
  /** Keeps a tag named here for the first time, so it is there to give a task. */
  onNewTag: (name: string) => void
}

/**
 * What Today asks for first, set on Settings (LIST-30): a card for each block,
 * in the order Today draws them. What must be done is picked by what a task is —
 * overdue, high priority, due at an hour — and by the lists and tags it comes
 * from; what is left for spare energy by low priority, lists and tags. The block
 * between takes everything else.
 *
 * The lists and the tags go with their features (FEAT-3). Nothing is offered
 * until the account has said how it stands, as a switch drawn on a guess would
 * send that guess back.
 */
export function TodaySettings({ rules, loading, lists, knownTags, onChange, onNewTag }: TodaySettingsProps) {
  if (loading) return <Loading />

  const { must, spare } = rules
  const changeMust = (next: Partial<TodayRules['must']>) => {
    onChange((latest) => ({ ...latest, must: { ...latest.must, ...next } }))
  }
  const sources = { rules, lists, knownTags, onChange, onNewTag }

  return (
    <>
      <SettingsCard title={TODAY_BLOCK_LABELS.must}>
        <p className={note}>{MUST_INTRO}</p>
        <div className="-mx-2 mt-2">
          <OptionSwitch
            label={t({ en: 'It is overdue', uk: 'Воно прострочене' })}
            checked={must.overdue}
            onChange={(overdue) => { changeMust({ overdue }) }}
          />
          <OptionSwitch
            label={t({ en: 'It has a high priority', uk: 'Воно має високий пріоритет' })}
            checked={must.highPriority}
            onChange={(highPriority) => { changeMust({ highPriority }) }}
          />
          <OptionSwitch
            label={t({ en: 'It is set for a certain hour', uk: 'Воно має вказаний час' })}
            checked={must.timed}
            onChange={(timed) => { changeMust({ timed }) }}
          />
        </div>
        <BlockSources block="must" {...sources} />
      </SettingsCard>

      <SettingsCard title={TODAY_BLOCK_LABELS.nice}>
        <p className={note}>{NICE_INTRO}</p>
      </SettingsCard>

      <SettingsCard title={TODAY_BLOCK_LABELS.spare}>
        <p className={note}>{SPARE_INTRO}</p>
        <div className="-mx-2 mt-2">
          <OptionSwitch
            label={t({ en: 'It has a low priority', uk: 'Воно має низький пріоритет' })}
            checked={spare.lowPriority}
            onChange={(lowPriority) => {
              onChange((latest) => ({ ...latest, spare: { ...latest.spare, lowPriority } }))
            }}
          />
        </div>
        <BlockSources block="spare" {...sources} />
      </SettingsCard>
    </>
  )
}

/** The lists and the tags whose tasks go in a block, each with its way off and a picker for more. */
function BlockSources({
  block,
  rules,
  lists,
  knownTags,
  onChange,
  onNewTag,
}: Omit<TodaySettingsProps, 'loading'> & { block: RuledBlock }) {
  const listsOn = useFeatureOn('lists')
  const tagsOn = useFeatureOn('tags')
  const colors = useTagColors()
  const { tags, lists: listIds } = rules[block]
  // A rule may name a list that has gone, which matches nothing and is not shown.
  const chosen = sortLists(lists).filter((list) => listIds.includes(list.id))
  const listsLabel = t({ en: 'It is in one of these lists', uk: 'Воно в одному з цих списків' })
  const tagsLabel = t({ en: 'It has one of these tags', uk: 'Воно має один із цих тегів' })

  function turnTag(name: string, on: boolean) {
    if (on && !knownTags.some((tag) => sameTag(tag, name))) onNewTag(name)
    onChange((latest) => setBlockTag(latest, block, name, on))
  }

  return (
    <>
      {listsOn && (
        <Source
          label={listsLabel}
          picker={
            lists.length === 0 ? null : (
              <ListsPicker
                chosen={listIds}
                lists={lists}
                onChange={(id, on) => { onChange((latest) => setBlockList(latest, block, id, on)) }}
                label={listsLabel}
              />
            )
          }
          empty={
            lists.length === 0
              ? t({ en: 'No lists yet. Make one on the “Lists” page.', uk: 'Списків ще немає. Створіть один на сторінці «Списки».' })
              : t({ en: 'No lists chosen', uk: 'Списків не вибрано' })
          }
        >
          {chosen.map((list) => (
            <Chip
              key={list.id}
              name={list.name}
              tone={chipPlain}
              onRemove={() => { onChange((latest) => setBlockList(latest, block, list.id, false)) }}
            />
          ))}
        </Source>
      )}
      {tagsOn && (
        <Source
          label={tagsLabel}
          picker={
            <TagPicker
              tags={tags}
              known={knownTags}
              onAdd={(name) => { turnTag(name, true) }}
              onRemove={(name) => { turnTag(name, false) }}
              label={tagsLabel}
              align="left"
            />
          }
          empty={t({ en: 'No tags chosen', uk: 'Тегів не вибрано' })}
        >
          {distinctTags(tags).map((tag) => (
            <Chip
              key={tag}
              name={`#${tag}`}
              tone={tagChipTone(tagColorOf(colors, tag), chipPlain)}
              onRemove={() => { turnTag(tag, false) }}
            />
          ))}
        </Source>
      )}
    </>
  )
}

function Source({
  label,
  picker,
  empty,
  children,
}: {
  label: string
  picker: ReactNode
  /** What it says with none chosen. */
  empty: string
  children: readonly ReactNode[]
}) {
  return (
    <div className="mt-3 flex flex-col gap-1">
      <p className="text-sm text-neutral-900 dark:text-neutral-100">{label}</p>
      <div className="flex flex-wrap items-center gap-1.5">
        {children.length === 0 ? (
          <span className={note}>{empty}</span>
        ) : (
          <ul aria-label={label} className="flex min-w-0 flex-wrap gap-1">{children}</ul>
        )}
        {picker}
      </div>
    </div>
  )
}

function Chip({ name, tone, onRemove }: { name: string; tone: string; onRemove: () => void }) {
  return (
    <li className={`${chip} ${tone}`}>
      <span className="min-w-0 truncate">{name}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={t({ en: `Take “${name}” off`, uk: `Прибрати «${name}»` })}
        className={`flex size-5 shrink-0 items-center justify-center rounded-full leading-none ${deleteControl}`}
      >
        ×
      </button>
    </li>
  )
}
