import { Check, X } from 'lucide-react'
import { RichText } from '~/components/RichText'
import type { QProps } from './types'

export function TrueFalseScreen({ screen, answer, onAnswer, checked }: QProps<'true_false'>) {
  const tiles = [
    { value: true, label: 'True', icon: Check },
    { value: false, label: 'False', icon: X },
  ] as const
  return (
    <div className="flex w-full flex-col items-center gap-7">
      <blockquote className="max-w-[460px] text-center text-[20px] leading-snug font-semibold tracking-[-0.2px] sm:text-[22px]">
        “<RichText text={screen.statement} />”
      </blockquote>
      <div className="grid w-full grid-cols-2 gap-3">
        {tiles.map((t) => {
          const selected = answer.value === t.value
          const tone = !checked
            ? selected
              ? 'border-blue bg-blue-soft text-blue'
              : 'border-border-strong bg-surface text-text2 hover:border-blue/60'
            : t.value === screen.answer
              ? 'border-green bg-surface text-green'
              : selected
                ? 'animate-shake border-red bg-surface text-red'
                : 'border-border bg-surface text-text3 opacity-70'
          return (
            <button
              key={t.label}
              type="button"
              disabled={checked}
              aria-pressed={selected}
              onClick={() => onAnswer({ type: 'true_false', value: t.value })}
              className={`flex h-[76px] flex-col items-center justify-center gap-1.5 rounded-[10px] border-[1.5px] transition-colors ${tone}`}
            >
              <t.icon size={22} strokeWidth={2} aria-hidden="true" />
              <span className="font-mono text-[15px] font-bold">{t.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
