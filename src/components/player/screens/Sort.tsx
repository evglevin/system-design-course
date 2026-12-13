import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Icon } from '~/components/icons'
import { RichText } from '~/components/RichText'
import { shuffleIndices } from '../grading'
import type { QProps } from './types'

export function SortScreen({ screen, answer, onAnswer, checked }: QProps<'sort'>) {
  const [deck] = useState(() => shuffleIndices(screen.items.length))
  const [dragging, setDragging] = useState(false)
  const remaining = deck.filter((i) => answer.bins[i] === undefined)
  const current = remaining[0]
  const placedCount = screen.items.length - remaining.length

  const place = (item: number, bin: number | undefined) => {
    const bins = [...answer.bins]
    bins[item] = bin
    onAnswer({ type: 'sort', bins })
  }

  return (
    <div className="flex w-full flex-col">
      <div className="grid grid-cols-2 gap-3">
        {screen.bins.map((bin, b) => {
          const items = deck.filter((i) => answer.bins[i] === b)
          return (
            <section
              key={bin.label}
              aria-label={`${bin.label} (${items.length})`}
              onDragOver={(e) => {
                if (!checked) e.preventDefault()
              }}
              onDrop={(e) => {
                e.preventDefault()
                const item = Number(e.dataTransfer.getData('text/plain'))
                if (!checked && Number.isInteger(item)) place(item, b)
                setDragging(false)
              }}
              className={`min-h-[92px] answer-tile border-blue p-2.5 transition-colors ${
                dragging ? 'border-dashed bg-blue-soft' : 'bg-surface'
              }`}
            >
              <header className="flex items-center gap-1.5 text-[15px] font-semibold text-blue">
                <Icon name={bin.icon} size={15} className="shrink-0" />
                <span className="min-w-0 flex-1 leading-tight">{bin.label}</span>
                <span className="shrink-0">{items.length}</span>
              </header>
              <ul className="mt-2 flex flex-col gap-1.5">
                {items.map((i) => {
                  const item = screen.items[i]
                  if (!item) return null
                  const tone = !checked
                    ? 'border-border-strong text-text hover:border-red/60'
                    : item.bin === b
                      ? 'border-green text-green'
                      : 'border-red text-red'
                  return (
                    <li key={i}>
                      <button
                        type="button"
                        disabled={checked}
                        onClick={() => place(i, undefined)}
                        aria-label={checked ? undefined : `Take back: ${item.text}`}
                        className={`w-full rounded-lg border-2 bg-surface px-2 py-1 text-left text-[14px] leading-snug ${tone}`}
                      >
                        <RichText text={item.text} />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>

      <div className="pt-8">
        {current !== undefined ? (
          <div className="mx-auto max-w-[400px]">
            <div className="relative">
              {remaining.length > 1 && (
                <div
                  aria-hidden="true"
                  className="absolute inset-x-3 -bottom-1.5 h-full rounded-xl border-2 border-blue-light bg-surface"
                />
              )}
              {/* biome-ignore lint/a11y/noStaticElementInteractions: dragging is a mouse-only extra; the bin buttons below are the accessible path */}
              <div
                draggable={!checked}
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', String(current))
                  setDragging(true)
                }}
                onDragEnd={() => setDragging(false)}
                className="relative flex min-h-[76px] cursor-grab flex-col items-center justify-center rounded-xl border-2 border-ink bg-surface px-4 py-3 text-center font-plain active:cursor-grabbing"
              >
                <span className="text-sm font-medium text-text2">
                  {placedCount + 1} of {screen.items.length}
                </span>
                <span className="mt-1 text-lg leading-snug font-medium" aria-live="polite">
                  <RichText text={screen.items[current]?.text ?? ''} />
                </span>
              </div>
            </div>
          </div>
        ) : (
          // Holds the card's height so the bins above don't drop when the last card goes.
          <p className="flex min-h-[76px] items-center justify-center text-center font-hand text-base text-text2">
            {!checked && 'all sorted · tap one to move it back'}
          </p>
        )}
        <div className={`mt-4 grid grid-cols-2 gap-3 ${current === undefined ? 'invisible' : ''}`}>
          {screen.bins.map((bin, b) => (
            <button
              key={bin.label}
              type="button"
              disabled={checked || current === undefined}
              onClick={() => current !== undefined && place(current, b)}
              aria-label={`Send to ${bin.label}`}
              className={`flex min-h-12 items-center gap-1.5 answer-tile border-blue bg-blue-soft px-2.5 py-2 text-[15px] font-semibold text-blue transition-opacity disabled:opacity-40 sm:gap-2 sm:px-3 ${
                b === 0 ? 'justify-start text-left' : 'justify-end text-right'
              }`}
            >
              {b === 0 && (
                <ArrowLeft size={16} strokeWidth={2.25} className="shrink-0" aria-hidden="true" />
              )}
              <Icon name={bin.icon} size={16} className="shrink-0" />
              <span className="min-w-0 leading-tight">{bin.label}</span>
              {b === 1 && (
                <ArrowRight size={16} strokeWidth={2.25} className="shrink-0" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
