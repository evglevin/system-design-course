import { useState } from 'react'
import { RichText } from '~/components/RichText'
import { shuffleIndices } from '../grading'
import type { QProps } from './types'

export function OrderScreen({ screen, answer, onAnswer, checked }: QProps<'order'>) {
  const [pool] = useState(() => shuffleIndices(screen.items.length))
  const placed = answer.sequence
  const unplaced = pool.filter((i) => !placed.includes(i))
  const ordinal = ['first', 'second', 'third', 'fourth', 'fifth'][placed.length] ?? 'next'

  return (
    <div className="flex w-full flex-col gap-3">
      <ol className="flex flex-col gap-2" aria-label="Your order">
        {placed.map((item, pos) => {
          const tone = !checked
            ? 'border-blue bg-blue-soft'
            : item === pos
              ? 'border-green bg-surface'
              : 'border-red bg-surface'
          const num = !checked
            ? 'border-blue text-blue'
            : item === pos
              ? 'border-green-solid bg-green-solid text-white'
              : 'border-red-solid bg-red-solid text-white'
          return (
            <li key={item}>
              <button
                type="button"
                disabled={checked}
                onClick={() =>
                  onAnswer({ type: 'order', sequence: placed.filter((p) => p !== item) })
                }
                className={`flex min-h-[48px] w-full items-center gap-3 rounded-[10px] border-[1.5px] px-3 py-2 text-left text-[16px] leading-snug ${tone}`}
              >
                <span
                  className={`flex size-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px] font-mono text-[11px] font-bold ${num}`}
                >
                  {pos + 1}
                </span>
                <span>
                  <RichText text={screen.items[item] ?? ''} />
                </span>
              </button>
            </li>
          )
        })}
        {!checked && unplaced.length > 0 && (
          <li className="flex min-h-[48px] items-center gap-3 rounded-[10px] border-[1.5px] border-dashed border-border-strong px-3 text-[16px] text-text3">
            <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-border-strong font-mono text-[11px] font-bold">
              {placed.length + 1}
            </span>
            tap what happens {ordinal}
          </li>
        )}
      </ol>
      {unplaced.length > 0 && (
        <ul className="mt-1 flex flex-col gap-2" aria-label="Steps to place">
          {unplaced.map((item) => (
            <li key={item}>
              <button
                type="button"
                disabled={checked}
                onClick={() => onAnswer({ type: 'order', sequence: [...placed, item] })}
                className="flex min-h-[48px] w-full items-center rounded-[10px] border-[1.5px] border-border-strong bg-surface px-3 py-2 text-left text-[16px] leading-snug hover:border-blue/60 hover:bg-surface-hover"
              >
                <span>
                  <RichText text={screen.items[item] ?? ''} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
