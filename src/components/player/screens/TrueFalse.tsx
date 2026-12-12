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
      <blockquote className="max-w-[460px] text-center text-[19px] leading-relaxed font-medium text-balance sm:text-[21px]">
        “<RichText text={screen.statement} />”
      </blockquote>
      <div className="grid w-full grid-cols-2 gap-3">
        {tiles.map((t) => {
          const selected = answer.value === t.value
          const tone = !checked
            ? selected
              ? 'border-blue bg-blue-soft text-blue'
              : 'border-border-strong bg-surface text-text2 hover:border-blue'
            : t.value === screen.answer
              ? 'border-green bg-green-light text-green'
              : selected
                ? 'animate-shake border-red bg-red-light text-red'
                : 'border-border bg-surface text-text3 opacity-70'
          return (
            <button
              key={t.label}
              type="button"
              disabled={checked}
              aria-pressed={selected}
              onClick={() => onAnswer({ type: 'true_false', value: t.value })}
              className={`flex h-[76px] flex-col items-center justify-center gap-1.5 answer-tile transition-colors ${tone}`}
            >
              <t.icon size={22} strokeWidth={2} aria-hidden="true" />
              <span className="font-hand text-xl [-webkit-text-stroke:0.35px]">{t.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
