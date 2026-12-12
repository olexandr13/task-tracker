import { useState } from 'react'
import type { SignInFailure } from '../../storage/authService'
import { AppIcon } from './AppLogo'
import { GoogleLogo } from './GoogleLogo'
import { t } from '../language'

/** A cancelled sign-in is not a fault, so it has nothing to say. */
type ReportedFailure = Exclude<SignInFailure, 'cancelled'>

const MESSAGES: Record<ReportedFailure, string> = {
  'popup-blocked': t({ en: 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.', uk: 'Браузер заблокував вікно входу. Дозвольте спливні вікна для цього сайту й спробуйте ще раз.' }),
  offline: t({ en: 'Couldn’t reach Google. Check your connection and try again.', uk: 'Не вдалося з’єднатися з Google. Перевірте з’єднання й спробуйте ще раз.' }),
  failed: t({ en: 'Something went wrong while signing in. Try again.', uk: 'Під час входу щось пішло не так. Спробуйте ще раз.' }),
}

interface SignInScreenProps {
  /** Resolves with null once signed in, or with why not. */
  onSignIn: () => Promise<SignInFailure | null>
  /** Opens the app with everything kept on this device. */
  onContinueAsGuest: () => void
}

/**
 * The way in: Google for tasks that follow the account, or guest for tasks that
 * stay on this device alone.
 */
export function SignInScreen({ onSignIn, onContinueAsGuest }: SignInScreenProps) {
  const [isPending, setIsPending] = useState(false)
  const [failure, setFailure] = useState<ReportedFailure | null>(null)

  async function signIn() {
    setIsPending(true)
    setFailure(null)

    const result = await onSignIn()
    // Signed in, this screen is already on its way out; there is nothing to reset.
    if (result === null) return

    setIsPending(false)
    if (result !== 'cancelled') setFailure(result)
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-[max(2rem,env(safe-area-inset-top))]">
      <div className="flex w-full max-w-sm flex-col items-center gap-6 rounded-2xl border border-neutral-200 bg-white px-6 py-10 text-center dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex flex-col items-center gap-1.5">
          <AppIcon className="mb-2 size-14 shrink-0 rounded-2xl" />
          <h1 className="text-2xl font-semibold tracking-tight">PickMe</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            {t({ en: 'Sign in to sync across devices, or continue as guest on this one.', uk: 'Увійдіть, щоб синхронізувати пристрої, або продовжте як гість на цьому.' })}
          </p>
        </div>

        <div className="flex w-full flex-col items-center gap-3">
          {/* Drawn to Google's own button guidelines, the only styling a Google sign-in button may have. */}
          <button
            type="button"
            onClick={() => {
              void signIn()
            }}
            disabled={isPending}
            className="flex h-10 items-center gap-2.5 rounded-full border border-[#747775] bg-white px-4 text-sm font-medium text-[#1f1f1f] transition-colors hover:bg-[#f2f2f2] disabled:cursor-default disabled:opacity-60 dark:border-[#8e918f] dark:bg-[#131314] dark:text-[#e3e3e3] dark:hover:bg-[#1f1f20]"
          >
            <GoogleLogo />
            {isPending ? t({ en: 'Signing in…', uk: 'Вхід…' }) : t({ en: 'Continue with Google', uk: 'Продовжити з Google' })}
          </button>

          <button
            type="button"
            onClick={onContinueAsGuest}
            disabled={isPending}
            // As tall as the Google button, so a thumb need not aim at a line of text (AUTH-2).
            className="flex h-10 items-center rounded-full px-4 text-sm text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-800 active:bg-neutral-100 disabled:cursor-default disabled:opacity-60 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200 dark:active:bg-neutral-800"
          >
            {t({ en: 'Continue as guest', uk: 'Продовжити як гість' })}
          </button>
        </div>

        {failure !== null && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {MESSAGES[failure]}
          </p>
        )}
      </div>
    </main>
  )
}
