import { Check } from 'lucide-react'
import { RichText } from '~/components/RichText'
import type { ScreenOf } from '~/content/schema'

export function RecapList({ screen }: { screen: ScreenOf<'recap'> }) {
  return (
    <ol className="w-full divide-y divide-border border-b border-border">
      {screen.points.map((p, i) => (
        <li key={p} className="flex items-center gap-3 py-4">
          <span className="w-6 shrink-0 font-mono text-[13px] font-bold text-blue">
            {String(i + 1).padStart(2, '0')}
          </span>
          <span className="min-w-0 flex-1 text-[18px] leading-snug font-semibold tracking-[-0.2px] sm:text-[19px]">
            <RichText text={p} />
          </span>
          <Check size={18} strokeWidth={2.5} className="shrink-0 text-green" aria-hidden="true" />
        </li>
      ))}
    </ol>
  )
}
