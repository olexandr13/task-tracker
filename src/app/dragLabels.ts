import type { ScreenReaderInstructions } from '@dnd-kit/core'
import { t } from './language'

/**
 * What a screen reader is told about something that can be dragged, in the
 * page's language (LANG-1). The English is the drag library's own.
 */
export const DRAG_INSTRUCTIONS: ScreenReaderInstructions = {
  draggable: t({
    en: 'To pick up a draggable item, press the space bar. While dragging, use the arrow keys to move the item. Press space again to drop the item in its new position, or press escape to cancel.',
    uk: 'Щоб узяти елемент, натисніть пробіл. Під час перетягування переміщуйте його клавішами зі стрілками. Натисніть пробіл ще раз, щоб відпустити елемент на новому місці, або Escape, щоб скасувати.',
  }),
}
