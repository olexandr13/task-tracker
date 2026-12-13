import { useState } from 'react'
import { MAX_EMAIL_LENGTH, shareRefusal, type List, type ShareRefusal } from '../../core'
import { SHARE_REFUSALS } from '../shareLabels'
import { useRefusal } from '../useRefusal'
import { deleteControl } from '../rowControls'
import { BottomSheet } from './BottomSheet'
import { t } from '../language'

interface ShareSheetProps {
  /** One of the account's own lists, with whom it is shared already. */
  list: List
  /** The owner's own address, which there is no sharing a list with. */
  ownEmail: string
  /** Shares the list with one more person, by an address `shareRefusal` takes. */
  onShare: (email: string) => void
  /** Stops sharing the list with one person. */
  onUnshare: (email: string) => void
  /** Hands the list to one of the people it is shared with (LST-37). */
  onHandOver: (email: string) => void
  /** Takes back a handover not taken up yet. */
  onKeep: () => void
  onClose: () => void
}

const field =
  'min-w-0 flex-1 rounded-lg border border-neutral-300 bg-transparent px-2.5 py-2 text-base text-neutral-900 placeholder:text-neutral-400 focus:border-blue-500 focus:outline-none md:px-2 md:py-1 md:text-sm dark:border-neutral-700 dark:text-neutral-100 dark:placeholder:text-neutral-500'
const button =
  'h-11 rounded-xl px-4 text-base font-medium transition-colors md:h-9 md:rounded-lg md:text-sm'
const share = `${button} shrink-0 bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400`
const done = `${button} w-full bg-neutral-100 text-neutral-800 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700`
const person = 'flex min-h-9 items-center gap-2 rounded-lg px-2 text-sm text-neutral-800 dark:text-neutral-200'
const textControl =
  'flex h-6 shrink-0 items-center rounded-lg px-1.5 text-xs text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100'
const cancel = `${button} flex-1 bg-neutral-100 text-neutral-800 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700`
const handOver = `${button} flex-1 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-950/50 dark:text-red-400 dark:hover:bg-red-950`

/**
 * Sharing one of the account's own lists (LST-28): a box for an address, and
 * everyone the list is shared with, each with a button that stops sharing it
 * with them (LST-29) and one that hands it to them (LST-37), asked about in the
 * sheet itself rather than in a second one on top of it. An address that will
 * not do is answered under the box, which shakes, rather than the button being
 * dimmed with no reason given.
 */
export function ShareSheet({ list, ownEmail, onShare, onUnshare, onHandOver, onKeep, onClose }: ShareSheetProps) {
  const [typed, setTyped] = useState('')
  // The person asked about before the list is handed to them.
  const [offering, setOffering] = useState<string | null>(null)
  if (offering !== null && !list.sharedWith.includes(offering)) setOffering(null)
  // Why the last address tried was not added, until the box changes.
  const [refusal, setRefusal] = useState<ShareRefusal | null>(null)
  const { refused, refuse } = useRefusal()
  const heading = t({ en: `Share "${list.name}"`, uk: `Поділитися «${list.name}»` })

  function handleShare() {
    const why = shareRefusal(list, typed, ownEmail)
    if (why !== null) {
      setRefusal(why)
      refuse()
      return
    }

    onShare(typed)
    setTyped('')
    setRefusal(null)
  }

  return (
    <BottomSheet label={heading} onClose={onClose}>
      <div className="flex flex-col gap-4 px-4 pt-1 pb-1 md:px-5 md:pt-2">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-lg leading-6 text-neutral-900 dark:text-neutral-100">{heading}</h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            {t({ en: 'Type someone’s email address and press “Share”.', uk: 'Введіть адресу електронної пошти людини й натисніть «Поділитися».' })}
          </p>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            {t({ en: 'They see this list when they sign in to PickMe with Google using that address.', uk: 'Людина побачить цей список, коли увійде в PickMe через Google із цією адресою.' })}
          </p>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            {t({ en: 'They can add tasks to it, change them, tick them off and delete them, just as you can.', uk: 'Вона зможе додавати в нього завдання, змінювати, позначати й видаляти їх — так само, як і ви.' })}
          </p>
        </div>

        <div className="flex flex-col gap-1">
          <div className={`flex items-center gap-1.5${refused ? ' refusal-shake' : ''}`}>
            <input
              type="email"
              name="share-email"
              value={typed}
              onChange={(event) => {
                setTyped(event.target.value)
                setRefusal(null)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  handleShare()
                }
              }}
              maxLength={MAX_EMAIL_LENGTH}
              placeholder={t({ en: 'Email address', uk: 'Адреса електронної пошти' })}
              aria-label={t({ en: 'Email address to share the list with', uk: 'Адреса, з якою поділитися списком' })}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="send"
              className={field}
            />
            <button type="button" onClick={handleShare} className={share}>
              {t({ en: 'Share', uk: 'Поділитися' })}
            </button>
          </div>
          {refusal !== null && (
            <p role="alert" className="px-1 text-xs text-red-600 dark:text-red-400">
              {SHARE_REFUSALS[refusal]}
            </p>
          )}
        </div>

        <section aria-label={t({ en: 'People with access', uk: 'Люди з доступом' })} className="flex flex-col gap-1">
          <h3 className="px-2 text-xs font-medium tracking-wide text-neutral-400 uppercase dark:text-neutral-500">
            {t({ en: 'People with access', uk: 'Люди з доступом' })}
          </h3>
          <ul className="flex flex-col">
            <li className={person}>
              <span className="min-w-0 flex-1 truncate">{ownEmail}</span>
              <span className="shrink-0 text-xs text-neutral-400 dark:text-neutral-500">{t({ en: 'Owner', uk: 'Власник' })}</span>
            </li>
            {list.sharedWith.map((email) => (
              <li key={email} className="flex flex-col">
                <div className={person}>
                  <span className="min-w-0 flex-1 truncate">{email}</span>
                  {list.handingTo === email ? (
                    <>
                      <span className="shrink-0 text-xs text-neutral-400 dark:text-neutral-500">{t({ en: 'Becomes owner', uk: 'Стає власником' })}</span>
                      <button
                        type="button"
                        onClick={onKeep}
                        aria-label={t({ en: `Keep the list yours instead of handing it to ${email}`, uk: `Лишити список собі й не передавати його ${email}` })}
                        className={textControl}
                      >
                        {t({ en: 'Undo', uk: 'Скасувати' })}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => { setOffering(email) }}
                      aria-label={t({ en: `Make ${email} the owner`, uk: `Зробити ${email} власником` })}
                      aria-expanded={offering === email}
                      className={textControl}
                    >
                      {t({ en: 'Make owner', uk: 'Зробити власником' })}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => { onUnshare(email) }}
                    aria-label={t({ en: `Stop sharing with ${email}`, uk: `Припинити спільний доступ для ${email}` })}
                    title={t({ en: 'Stop sharing', uk: 'Припинити доступ' })}
                    className={`flex h-6 shrink-0 items-center rounded-lg px-1.5 text-base leading-none ${deleteControl}`}
                  >
                    ×
                  </button>
                </div>

                {offering === email && (
                  <div
                    role="group"
                    aria-label={t({ en: `Make ${email} the owner?`, uk: `Зробити ${email} власником?` })}
                    className="mx-2 mt-1 mb-2 flex flex-col gap-3 rounded-xl bg-neutral-50 p-3 dark:bg-neutral-800/50"
                  >
                    <div className="flex flex-col gap-1.5">
                      <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100">{t({ en: `Make ${email} the owner?`, uk: `Зробити ${email} власником?` })}</p>
                      <p className="text-sm text-neutral-600 dark:text-neutral-400">
                        {t({ en: 'The list and all its tasks move to their account the next time they open PickMe.', uk: 'Список і всі його завдання перейдуть до облікового запису цієї людини, коли вона наступного разу відкриє PickMe.' })}
                      </p>
                      <p className="text-sm text-neutral-600 dark:text-neutral-400">
                        {t({ en: 'You keep the list, shared with you like everyone else. Only they can rename, share or delete it.', uk: 'Список лишиться у вас як спільний, як і в інших. Лише нова власниця чи власник зможе перейменувати його, ділитися ним чи видалити.' })}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => { setOffering(null) }} className={cancel}>
                        {t({ en: 'Cancel', uk: 'Скасувати' })}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOffering(null)
                          onHandOver(email)
                        }}
                        className={handOver}
                      >
                        {t({ en: 'Make owner', uk: 'Зробити власником' })}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
          {list.sharedWith.length === 0 && (
            <p className="px-2 text-sm text-neutral-500 dark:text-neutral-400">{t({ en: 'Only you can see this list.', uk: 'Цей список бачите лише ви.' })}</p>
          )}
          {list.handingTo !== null && (
            <p className="px-2 pt-1 text-sm text-neutral-500 dark:text-neutral-400">
              {t({
                en: `${list.handingTo} becomes the owner the next time they open PickMe. Press “Undo” to keep the list yours.`,
                uk: `${list.handingTo} стане власником, коли наступного разу відкриє PickMe. Натисніть «Скасувати», щоб лишити список собі.`,
              })}
            </p>
          )}
        </section>

        <button type="button" onClick={onClose} className={done}>
          {t({ en: 'Done', uk: 'Готово' })}
        </button>
      </div>
    </BottomSheet>
  )
}
