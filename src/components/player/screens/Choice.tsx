import { useState } from 'react'
import { RichText } from '~/components/RichText'
import { VisualView } from '~/components/visuals/Visual'
import { shuffleIndices } from '../grading'
import { BoxMark, Hint, type Mark, OptionButton, RadioMark } from './parts'
import type { QProps } from './types'

export function ChoiceScreen({ screen, answer, onAnswer, checked }: QProps<'choice'>) {
  const [order] = useState(() => shuffleIndices(screen.options.length))
  return (
    <div className="flex w-full flex-col items-center gap-7">
      {screen.visual && <VisualView visual={screen.visual} />}
      <div className="flex w-full flex-col gap-3" role="radiogroup" aria-label="Answers">
        {order.map((i, pos) => {
          const selected = answer.option === i
          const mark: Mark = !checked
            ? selected
              ? 'selected'
              : 'idle'
            : i === screen.answer
              ? 'right'
              : selected
                ? 'wrong'
                : 'dim'
          return (
            <OptionButton
              key={i}
              mark={mark}
              disabled={checked}
              pressed={selected}
              onClick={() => onAnswer({ type: 'choice', option: i })}
              indicator={<RadioMark mark={mark} />}
            >
              <span className="sr-only">{pos + 1}. </span>
              <RichText text={screen.options[i] ?? ''} />
            </OptionButton>
          )
        })}
      </div>
    </div>
  )
}

export function MultiScreen({ screen, answer, onAnswer, checked }: QProps<'multi'>) {
  const [order] = useState(() => shuffleIndices(screen.options.length))
  const picked = new Set(answer.options)
  return (
    <div className="flex w-full flex-col items-center gap-7">
      {screen.visual && <VisualView visual={screen.visual} />}
      <div className="w-full">
        <Hint>Pick all that apply</Hint>
        <div className="mt-3 flex w-full flex-col gap-3">
          {order.map((i) => {
            const option = screen.options[i]
            if (!option) return null
            const on = picked.has(i)
            const mark: Mark = !checked
              ? on
                ? 'selected'
                : 'idle'
              : option.correct
                ? on
                  ? 'right'
                  : 'missed'
                : on
                  ? 'wrong'
                  : 'dim'
            return (
              <OptionButton
                key={i}
                mark={mark}
                disabled={checked}
                pressed={on}
                onClick={() => {
                  const next = new Set(picked)
                  if (on) next.delete(i)
                  else next.add(i)
                  onAnswer({ type: 'multi', options: [...next] })
                }}
                indicator={<BoxMark mark={mark} />}
              >
                <RichText text={option.text} />
              </OptionButton>
            )
          })}
        </div>
      </div>
    </div>
  )
}
