import { useId, type ReactNode } from 'react'
import { InfoButton } from './InfoButton'

interface SettingsCardProps {
  /** What the card is about, where its page holds more than one or has more to say of it. */
  title?: string
  /** What the **i** beside the title says (UI-73); left out, there is none. */
  info?: ReactNode
  children: ReactNode
}

/** One card on a page of Settings (UI-35), under a heading where it has one. */
export function SettingsCard({ title, info, children }: SettingsCardProps) {
  const headingId = useId()
  const card = 'rounded-xl border border-neutral-200 bg-white px-4 py-3.5 dark:border-neutral-800 dark:bg-neutral-900'

  if (title === undefined) return <div className={card}>{children}</div>

  return (
    <section aria-labelledby={headingId} className={card}>
      <div className="mb-2 flex items-center gap-1.5">
        <h2 id={headingId} className="text-sm font-medium">{title}</h2>
        {info !== undefined && <InfoButton label={title}>{info}</InfoButton>}
      </div>
      {children}
    </section>
  )
}
