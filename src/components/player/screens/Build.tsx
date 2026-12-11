import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { RichText } from '~/components/RichText'
import { shuffleIndices } from '../grading'
import type { QProps } from './types'

export function BuildScreen({ screen, answer, onAnswer, checked }: QProps<'build'>) {
  const [tray] = useState(() => shuffleIndices(screen.tray.length))
  const used = new Set(answer.slots.filter((s) => s !== undefined))
  const nextEmpty = answer.slots.indexOf(undefined)

  const fill = (tile: number) => {
    if (nextEmpty < 0) return
    const slots = [...answer.slots]
    slots[nextEmpty] = tile
    onAnswer({ type: 'build', slots })
  }
  const clear = (slot: number) => {
    const slots = [...answer.slots]
    slots[slot] = undefined
    onAnswer({ type: 'build', slots })
  }

  return (
    <div className="flex w-full flex-col items-center gap-7">
      <ol className="flex flex-wrap items-start justify-center gap-y-3" aria-label="Slots">
        {screen.slots.map((label, i) => {
          const tile = answer.slots[i]
          const filled = tile !== undefined
          const tone = !filled
            ? i === nextEmpty && !checked
              ? 'border-dashed border-blue bg-blue-soft'
              : 'border-dashed border-border-strong bg-surface'
            : !checked
              ? 'border-blue bg-surface text-text'
              : tile === screen.answer[i]
                ? 'border-green bg-surface text-green'
                : 'border-red bg-surface text-red'
          return (
            <li key={label} className="flex items-start">
              {i > 0 && (
                <ArrowRight
                  size={18}
                  className="mx-1 mt-[29px] shrink-0 text-blue/60"
                  aria-hidden="true"
                />
              )}
              <div className="flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  disabled={checked || !filled}
                  onClick={() => clear(i)}
                  aria-label={filled ? `Clear ${label}` : `${label}, empty`}
                  className={`flex min-h-[76px] min-w-[86px] items-center justify-center rounded-[10px] border-[1.5px] px-2.5 py-1.5 text-center font-mono text-[12.5px] leading-tight font-bold [overflow-wrap:anywhere] sm:min-w-[96px] ${tone}`}
                >
                  {filled && (
                    <span>
                      <RichText text={screen.tray[tile]?.text ?? ''} />
                    </span>
                  )}
                </button>
                <span className="font-mono text-[11px] text-text3">{label}</span>
              </div>
            </li>
          )
        })}
      </ol>
      <ul className="flex flex-wrap justify-center gap-2" aria-label="Pieces">
        {tray.map((t) => {
          const piece = screen.tray[t]
          if (!piece) return null
          return (
            <li key={t}>
              {used.has(t) ? (
                <span
                  aria-hidden="true"
                  className="block h-11 rounded-md border-[1.5px] border-border bg-border/40 px-3 font-mono text-[15px] leading-[41px] text-transparent"
                >
                  {piece.text}
                </span>
              ) : (
                <button
                  type="button"
                  disabled={checked || nextEmpty < 0}
                  onClick={() => fill(t)}
                  className="h-11 rounded-md border-[1.5px] border-border-strong bg-surface px-3 font-mono text-[15px] hover:border-blue/60 disabled:opacity-60"
                >
                  {piece.text}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
