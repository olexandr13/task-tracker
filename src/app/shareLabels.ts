import { MAX_SHARED_WITH, type List, type ListOwner, type ShareRefusal } from '../core'
import { plural, t } from './language'

/** What the people a list is shared with call its owner: their name, or failing that their address. */
export function ownerLabel(owner: ListOwner): string {
  return owner.name ?? owner.email
}

/**
 * The line under a shared list's name on the Lists page (LST-35): whose it is
 * when it is someone else's, whom it is being handed to (LST-37) or else
 * shared with when it is the account's own, and nothing for a list no one else sees.
 */
export function sharedNote(list: List): string | null {
  if (list.sharedBy !== null) return t({ en: `Shared by ${ownerLabel(list.sharedBy)}`, uk: `Спільний доступ від ${ownerLabel(list.sharedBy)}` })
  if (list.handingTo !== null) return t({ en: `Handing over to ${list.handingTo}`, uk: `Передається: ${list.handingTo}` })

  const [first] = list.sharedWith
  if (first === undefined) return null
  const count = list.sharedWith.length
  return t({
    en: count === 1 ? `Shared with ${first}` : `Shared with ${String(count)} people`,
    uk: count === 1 ? `Спільний із ${first}` : `Спільний із ${String(count)} ${plural(count, { en: ['person', 'people'], uk: ['людиною', 'людьми', 'людьми'] })}`,
  })
}

/** Why an address was not added to the people a list is shared with, said under the box it was typed in (LST-28). */
export const SHARE_REFUSALS: Readonly<Record<ShareRefusal, string>> = {
  notEmail: t({ en: 'That is not an email address.', uk: 'Це не адреса електронної пошти.' }),
  self: t({ en: 'That is your own address. The list is yours already.', uk: 'Це ваша власна адреса. Список і так ваш.' }),
  already: t({ en: 'The list is shared with them already.', uk: 'Список уже спільний із цією людиною.' }),
  full: t({ en: `A list can be shared with at most ${String(MAX_SHARED_WITH)} people.`, uk: `Списком можна поділитися щонайбільше з ${String(MAX_SHARED_WITH)} людьми.` }),
  notOwner: t({ en: 'Only the owner of this list can share it.', uk: 'Поділитися списком може лише його власник.' }),
}
