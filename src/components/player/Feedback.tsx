import { Check, X } from 'lucide-react'
import { RichText } from '~/components/RichText'

export function Feedback({ right, title, body }: { right: boolean; title?: string; body: string }) {
  return (
    <div
      role="status"
      className={`animate-sheet-in w-full rounded-xl border-2 px-4 py-3 shadow-[0_3px_var(--border)] ${right ? 'border-green bg-green-light' : 'border-red bg-red-light'}`}
    >
      <p
        className={`flex items-center gap-1.5 font-hand text-xl [-webkit-text-stroke:0.4px] ${right ? 'text-green-deep' : 'text-red'}`}
      >
        {right ? (
          <Check size={20} strokeWidth={3} aria-hidden="true" />
        ) : (
          <X size={20} strokeWidth={3} aria-hidden="true" />
        )}
        {title ?? (right ? 'Nice!' : 'Not quite')}
      </p>
      <p className="mt-1 text-[15px] leading-relaxed text-text">
        <RichText text={body} />
      </p>
    </div>
  )
}
