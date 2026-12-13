import { ArrowDown, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { RichText } from '~/components/RichText'
import { shuffleIndices } from '../grading'
import type { QProps } from './types'

export function BuildScreen({ screen, answer, onAnswer, checked }: QProps<'build'>) {
  const [tray] = useState(() => shuffleIndices(screen.tray.length))
  const used = new Set(answer.slots.filter((s) => s !== undefined))
  const nextEmpty = answer.slots.indexOf(undefined)
  const stackOnMobile = screen.slots.length > 2 || screen.tray.some((t) => t.text.length > 18)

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
      <ol
        className={`flex items-center justify-center ${
          stackOnMobile
            ? 'w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-start sm:gap-0 sm:gap-y-3'
            : 'flex-wrap items-start gap-y-3'
        }`}
        aria-label="Slots"
      >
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
                ? 'border-green bg-green-light text-green'
                : 'border-red bg-red-light text-red'
          return (
            <li
              key={label}
              className={`flex ${
                stackOnMobile
                  ? 'w-full flex-col items-center sm:w-auto sm:flex-row sm:items-start'
                  : 'items-start'
              }`}
            >
              {i > 0 &&
                (stackOnMobile ? (
                  <>
                    <ArrowDown
                      size={18}
                      className="mb-2 shrink-0 text-blue/60 sm:hidden"
                      aria-hidden="true"
                    />
                    <ArrowRight
                      size={18}
                      className="mx-1 mt-[29px] hidden shrink-0 text-blue/60 sm:block"
                      aria-hidden="true"
                    />
                  </>
                ) : (
                  <ArrowRight
                    size={18}
                    className="mx-1 mt-[29px] shrink-0 text-blue/60"
                    aria-hidden="true"
                  />
                ))}
              <div
                className={`flex flex-col items-center gap-1.5 ${
                  stackOnMobile ? 'w-full max-w-[330px] sm:w-auto sm:max-w-[200px]' : ''
                }`}
              >
                <button
                  type="button"
                  disabled={checked || !filled}
                  onClick={() => clear(i)}
                  aria-label={filled ? `Clear ${label}` : `${label}, empty`}
                  className={`flex items-center justify-center answer-tile px-3 py-2 text-center text-[14px] leading-snug font-semibold [overflow-wrap:anywhere] ${
                    stackOnMobile
                      ? 'min-h-[54px] w-full sm:min-h-[76px] sm:min-w-[96px]'
                      : 'min-h-[76px] min-w-[86px] sm:min-w-[96px]'
                  } ${tone}`}
                >
                  {filled && (
                    <span>
                      <RichText text={screen.tray[tile]?.text ?? ''} />
                    </span>
                  )}
                </button>
                <span className="text-center font-plain text-[13px] font-medium text-text2">
                  {label}
                </span>
              </div>
            </li>
          )
        })}
      </ol>
      <ul className="flex flex-wrap justify-center gap-2 font-plain" aria-label="Pieces">
        {tray.map((t) => {
          const piece = screen.tray[t]
          if (!piece) return null
          return (
            <li key={t} className="max-w-full">
              {used.has(t) ? (
                <span
                  aria-hidden="true"
                  className="inline-flex min-h-11 max-w-full items-center justify-center rounded-lg border-2 border-border bg-border/40 px-3 py-2 text-center text-[15px] leading-snug font-medium text-transparent"
                >
                  {piece.text}
                </span>
              ) : (
                <button
                  type="button"
                  disabled={checked || nextEmpty < 0}
                  onClick={() => fill(t)}
                  className="inline-flex min-h-11 max-w-full items-center justify-center rounded-lg border-2 border-border-strong bg-surface px-3 py-2 text-center text-[15px] leading-snug font-medium hover:border-blue disabled:opacity-60"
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
