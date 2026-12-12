import type { Area, AreaId } from '../core'
import type { RecordChanges } from './recordChanges'

/** What one change to the areas of life comes to, area by area (./recordChanges). */
export type AreaChanges = RecordChanges<Area, AreaId>

/**
 * Where an account's areas of life live (AREA-1). Every call site talks to
 * this interface rather than to the service behind it, as with the Balance
 * categories (./categoryRepository).
 *
 * Changes are written area by area, never as the whole set, so a device only
 * ever writes the areas it changed and cannot undo what another device did to
 * the rest meanwhile.
 */
export interface AreaRepository {
  /**
   * Calls back with every saved area once they are known, and again whenever
   * they change — here, in another tab or on another device. Returns the way
   * to stop.
   */
  subscribe(onAreas: (areas: Area[]) => void, onError: (error: unknown) => void): () => void
  save(changes: AreaChanges): Promise<void>
}
