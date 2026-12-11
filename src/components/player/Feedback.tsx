import { Check, X } from 'lucide-react'
import { RichText } from '~/components/RichText'

export function Feedback({ right, title, body }: { right: boolean; title?: string; body: string }) {
  return (
    <div
      role="status"
      className={`animate-sheet-in mb-3 rounded-r-lg border border-l-[3px] px-4 py-3 ${
        right
          ? 'border-green-light border-l-green bg-surface'
          : 'border-red-light border-l-red bg-surface'
      }`}
    >
      <p
        className={`flex items-center gap-1.5 font-mono text-[12px] font-bold tracking-[0.06em] uppercase ${right ? 'text-green' : 'text-red'}`}
      >
        {right ? (
          <Check size={14} strokeWidth={3} aria-hidden="true" />
        ) : (
          <X size={14} strokeWidth={3} aria-hidden="true" />
        )}
        {title ?? (right ? 'Nice!' : 'Not quite')}
      </p>
      <p className="mt-1.5 text-[16px] leading-snug text-text">
        <RichText text={body} />
      </p>
    </div>
  )
}
