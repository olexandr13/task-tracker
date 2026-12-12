import type { BackupFailure } from '../storage/backupFile'
import type { ImportSummary, RecordCounts } from '../storage/backupRepository'
import { plural, t, type Counted } from './language'

/**
 * How a backup reads on screen. What a file holds and what an import adds are
 * worked out in ../storage; wording is presentation, so it stays here.
 */

export const EXPORT_FAILED = t({ en: 'Couldn’t export. Try again.', uk: 'Не вдалося експортувати. Спробуйте ще раз.' })

export const IMPORT_OFFLINE = t({ en: 'Importing needs a connection. Try again once you’re online.', uk: 'Для імпорту потрібне з’єднання. Спробуйте ще раз, коли будете онлайн.' })

/** Importing again is safe: whatever did arrive is already here, and is left as it is. */
export const IMPORT_FAILED = t({
  en: 'Couldn’t finish importing. Try again — anything already imported is left as it is.',
  uk: 'Не вдалося завершити імпорт. Спробуйте ще раз — уже імпортоване залишиться як є.',
})

export const BACKUP_FAILURES: Record<BackupFailure, string> = {
  'not-a-backup': t({ en: 'That file isn’t a PickMe backup.', uk: 'Цей файл не є резервною копією PickMe.' }),
  'newer-version': t({
    en: 'That backup was made by a newer version of the app. Reload the page to update it, then try again.',
    uk: 'Цю копію створено новішою версією застосунку. Перезавантажте сторінку, щоб оновити її, і спробуйте ще раз.',
  }),
}

/** `12 tasks, 2 lists, 1 goal, 3 tags, 4 prizes, 2 categories, 8 areas, 40 activity records, 9 journal lines, 5 notes, 30 completions and 1 redemption`, leaving out any kind there are none of. Null for none at all. */
export function describeRecordCounts(counts: RecordCounts): string | null {
  const parts = [
    countOf(counts.tasks, { en: ['task', 'tasks'], uk: ['завдання', 'завдання', 'завдань'] }),
    countOf(counts.lists, { en: ['list', 'lists'], uk: ['список', 'списки', 'списків'] }),
    countOf(counts.goals, { en: ['goal', 'goals'], uk: ['ціль', 'цілі', 'цілей'] }),
    countOf(counts.tags, { en: ['tag', 'tags'], uk: ['тег', 'теги', 'тегів'] }),
    countOf(counts.prizes, { en: ['prize', 'prizes'], uk: ['приз', 'призи', 'призів'] }),
    countOf(counts.categories, { en: ['category', 'categories'], uk: ['категорія', 'категорії', 'категорій'] }),
    countOf(counts.areas, { en: ['area', 'areas'], uk: ['сфера', 'сфери', 'сфер'] }),
    countOf(counts.activities, { en: ['activity record', 'activity records'], uk: ['запис активності', 'записи активності', 'записів активності'] }),
    countOf(counts.journal, { en: ['journal line', 'journal lines'], uk: ['рядок щоденника', 'рядки щоденника', 'рядків щоденника'] }),
    countOf(counts.notes, { en: ['note', 'notes'], uk: ['нотатка', 'нотатки', 'нотаток'] }),
    countOf(counts.completions, { en: ['completion', 'completions'], uk: ['виконання', 'виконання', 'виконань'] }),
    countOf(counts.redemptions, { en: ['redemption', 'redemptions'], uk: ['обмін', 'обміни', 'обмінів'] }),
  ].filter((part) => part !== null)

  if (parts.length === 0) return null
  if (parts.length === 1) return parts[0]
  return `${parts.slice(0, -1).join(', ')} ${t({ en: 'and', uk: 'і' })} ${parts[parts.length - 1]}`
}

/** What an export put in the file. */
export function describeExport(counts: RecordCounts): string {
  const described = describeRecordCounts(counts)
  return described === null
    ? t({ en: 'Exported an empty account: there is nothing in it yet.', uk: 'Експортовано порожній акаунт: у ньому ще нічого немає.' })
    : t({ en: `Exported ${described}.`, uk: `Експортовано: ${described}.` })
}

/** What an import added, what it left alone, and what in the file it could not read. */
export function describeImport({ added, alreadyHere }: ImportSummary, unreadable: number): string {
  const described = describeRecordCounts(added)
  const sentences = [
    described === null
      ? t({ en: 'Nothing new to import.', uk: 'Нічого нового для імпорту.' })
      : t({ en: `Imported ${described}.`, uk: `Імпортовано: ${described}.` }),
  ]

  if (alreadyHere > 0) {
    sentences.push(
      t({
        en:
          alreadyHere === 1
            ? '1 record was already here and is left as it is.'
            : `${String(alreadyHere)} records were already here and are left as they are.`,
        uk: `Уже були тут і залишилися без змін: ${String(alreadyHere)} ${plural(alreadyHere, RECORDS)}.`,
      }),
    )
  }
  if (unreadable > 0) {
    sentences.push(
      t({
        en:
          unreadable === 1
            ? '1 record in the file couldn’t be read and was left out.'
            : `${String(unreadable)} records in the file couldn’t be read and were left out.`,
        uk: `Не вдалося прочитати й пропущено: ${String(unreadable)} ${plural(unreadable, RECORDS)} у файлі.`,
      }),
    )
  }
  return sentences.join(' ')
}

/** A record, counted. */
const RECORDS: Counted = { en: ['record', 'records'], uk: ['запис', 'записи', 'записів'] }

function countOf(count: number, noun: Counted): string | null {
  return count === 0 ? null : `${String(count)} ${plural(count, noun)}`
}
