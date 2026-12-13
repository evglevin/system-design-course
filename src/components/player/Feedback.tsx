import { Check, X } from 'lucide-react'
import { RichText } from '~/components/RichText'

/**
 * The verdict after Check. On phones it is a card above the button; on desktop the footer
 * itself takes the colour, so the card drops its frame and leads with a large mark.
 */
export function Feedback({ right, title, body }: { right: boolean; title?: string; body: string }) {
  const Mark = right ? Check : X
  const ink = right ? 'text-green-deep' : 'text-red'
  return (
    <div
      role="status"
      className={`animate-sheet-in w-full rounded-xl font-plain border-2 px-4 py-3 shadow-[0_3px_var(--border)] md:flex md:min-w-0 md:flex-1 md:items-center md:gap-5 md:border-0 md:bg-transparent md:p-0 md:shadow-none ${right ? 'border-green bg-green-light' : 'border-red bg-red-light'}`}
    >
      <span
        className={`hidden size-16 shrink-0 place-items-center rounded-full bg-surface md:grid ${ink}`}
        aria-hidden="true"
      >
        <Mark size={34} strokeWidth={3} />
      </span>
      <div className="min-w-0">
        <p
          className={`flex items-center gap-1.5 text-lg font-semibold md:text-[22px] md:font-bold ${ink}`}
        >
          <Mark size={20} strokeWidth={3} aria-hidden="true" className="md:hidden" />
          {title ?? (right ? 'Nice!' : 'Not quite')}
        </p>
        <p className="mt-1 text-[15px] leading-relaxed text-text md:mt-0.5">
          <RichText text={body} />
        </p>
      </div>
    </div>
  )
}
