import { useCallback, useEffect, useRef, useState } from 'react'
import {
  appendArea,
  bindTag,
  createArea,
  isAreaLimitReached,
  isAreaNameTaken,
  moveArea,
  recolorArea,
  removeTagFromCategories,
  renameArea,
  renameTagInCategories,
  sortAreas,
  unbindTag,
  type Area,
  type AreaColor,
  type AreaId,
} from '../core'
import type { AreaChanges, AreaRepository } from '../storage/areaRepository'
import { changesBetween, hasChanges } from '../storage/recordChanges'
import { ignoreProblems, type ReportProblem } from './storageProblem'

function persist(repository: AreaRepository, changes: AreaChanges, onProblem: ReportProblem): void {
  if (!hasChanges(changes)) return

  repository.save(changes).catch((error: unknown) => {
    console.error('Could not save the areas of life.', error)
    onProblem('save')
  })
}

/**
 * Holds the areas of life on screen and keeps them and the repository in step
 * both ways, as useCategories does for Balance: a change made here is saved,
 * and one saved elsewhere — another tab, another device — comes back through
 * the subscription. The rules themselves live in ../core/area; this only wires
 * them to React.
 *
 * A load or a save the repository refuses is told to `onProblem` (STORE-13).
 */
export function useAreas(repository: AreaRepository, onProblem: ReportProblem = ignoreProblems) {
  const [areas, setAreas] = useState<Area[]>([])
  const [isLoading, setIsLoading] = useState(true)
  // The areas as the last change left them, so changes made in one go build on
  // each other rather than on the ones last drawn (STORE-39).
  const latest = useRef<Area[]>([])

  useEffect(() => {
    return repository.subscribe(
      (saved) => {
        latest.current = sortAreas(saved)
        setAreas(latest.current)
        setIsLoading(false)
      },
      (error) => {
        console.error('Could not load the areas of life.', error)
        setIsLoading(false)
        onProblem('load')
      },
    )
  }, [repository, onProblem])

  const apply = useCallback(
    (change: (current: Area[]) => Area[]) => {
      const before = latest.current
      const next = sortAreas(change(before))
      latest.current = next
      setAreas(next)
      persist(repository, changesBetween(before, next), onProblem)
    },
    [repository, onProblem],
  )

  /** Makes an area bound to no tag yet. False when another is called that already, or there are as many as there can be (AREA-2). */
  const add = useCallback(
    (name: string): boolean => {
      if (isAreaNameTaken(latest.current, name) || isAreaLimitReached(latest.current)) return false

      const made = createArea(name)
      apply((current) => appendArea(current, made))
      return true
    },
    [apply],
  )

  /** Renames an area, unless another is called that already. Says whether it happened (AREA-3). */
  const rename = useCallback(
    (id: AreaId, name: string): boolean => {
      if (isAreaNameTaken(latest.current, name, id)) return false

      apply((current) => current.map((area) => (area.id === id ? renameArea(area, name) : area)))
      return true
    },
    [apply],
  )

  /** Moves an area to where another is in the order of priority, as a dragged card lands (AREA-14). */
  const move = useCallback(
    (id: AreaId, overId: AreaId) => {
      apply((current) => moveArea(current, id, overId))
    },
    [apply],
  )

  /** Gives an area a colour of its own, or null to take one automatically (AREA-15). */
  const recolor = useCallback(
    (id: AreaId, color: AreaColor | null) => {
      apply((current) => current.map((area) => (area.id === id ? recolorArea(area, color) : area)))
    },
    [apply],
  )

  /** Binds a tag to an area, spelled as `known` has it (AREA-9). */
  const bind = useCallback(
    (id: AreaId, tag: string, known: readonly string[]) => {
      apply((current) => current.map((area) => (area.id === id ? bindTag(area, tag, known) : area)))
    },
    [apply],
  )

  /** Unbinds a tag from an area (AREA-9). */
  const unbind = useCallback(
    (id: AreaId, tag: string) => {
      apply((current) => current.map((area) => (area.id === id ? unbindTag(area, tag) : area)))
    },
    [apply],
  )

  /** Deletes an area. Its tags and their tasks stay as they are (AREA-4). */
  const remove = useCallback(
    (id: AreaId) => {
      apply((current) => current.filter((area) => area.id !== id))
    },
    [apply],
  )

  /** Puts an area just deleted back as it was, for the undo offered (AREA-4). */
  const restore = useCallback(
    (area: Area) => {
      apply((current) => [...current.filter((other) => other.id !== area.id), area])
    },
    [apply],
  )

  /** A tag renamed on the Tags page, written through to the areas bound to it (AREA-12). */
  const renameTag = useCallback(
    (from: string, to: string) => {
      apply((current) => renameTagInCategories(current, from, to))
    },
    [apply],
  )

  /** A tag deleted, unbound from every area (AREA-12). */
  const removeTag = useCallback(
    (name: string) => {
      apply((current) => removeTagFromCategories(current, name))
    },
    [apply],
  )

  return { areas, isLoading, add, rename, move, recolor, bind, unbind, remove, restore, renameTag, removeTag }
}
