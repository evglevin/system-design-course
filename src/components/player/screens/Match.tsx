import { useLayoutEffect, useRef, useState } from 'react'
import { RichText } from '~/components/RichText'
import { shuffleIndices } from '../grading'
import { Hint } from './parts'
import type { QProps } from './types'

interface Seg {
  l: number
  y1: number
  y2: number
  x1: number
  x2: number
}

export function MatchScreen({ screen, answer, onAnswer, checked }: QProps<'match'>) {
  const [rightOrder] = useState(() => shuffleIndices(screen.pairs.length))
  const [pick, setPick] = useState<{ side: 'l' | 'r'; i: number }>()
  const box = useRef<HTMLDivElement>(null)
  const leftRefs = useRef<(HTMLButtonElement | null)[]>([])
  const rightRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [segs, setSegs] = useState<Seg[]>([])
  const pairs = answer.pairs
  const rightTaken = new Map(Object.entries(pairs).map(([l, r]) => [r, Number(l)]))

  useLayoutEffect(() => {
    const measure = () => {
      const root = box.current?.getBoundingClientRect()
      if (!root) return
      const out: Seg[] = []
      for (const [l, r] of Object.entries(pairs)) {
        const a = leftRefs.current[Number(l)]?.getBoundingClientRect()
        const b = rightRefs.current[r]?.getBoundingClientRect()
        if (!a || !b) continue
        out.push({
          l: Number(l),
          x1: a.right - root.left,
          y1: a.top + a.height / 2 - root.top,
          x2: b.left - root.left,
          y2: b.top + b.height / 2 - root.top,
        })
      }
      setSegs(out)
    }
    measure()
    const ro = new ResizeObserver(measure)
    if (box.current) ro.observe(box.current)
    return () => ro.disconnect()
  }, [pairs])

  const link = (l: number, r: number) => {
    const next: Record<number, number> = {}
    for (const [k, v] of Object.entries(pairs)) {
      if (Number(k) !== l && v !== r) next[Number(k)] = v
    }
    next[l] = r
    onAnswer({ type: 'match', pairs: next })
    setPick(undefined)
  }

  const tapLeft = (l: number) => {
    if (pairs[l] !== undefined && !pick) {
      const next = { ...pairs }
      delete next[l]
      onAnswer({ type: 'match', pairs: next })
      return
    }
    if (pick?.side === 'r') return link(l, pick.i)
    setPick(pick?.side === 'l' && pick.i === l ? undefined : { side: 'l', i: l })
  }
  const tapRight = (r: number) => {
    if (pick?.side === 'l') return link(pick.i, r)
    const owner = rightTaken.get(r)
    if (owner !== undefined && !pick) {
      const next = { ...pairs }
      delete next[owner]
      onAnswer({ type: 'match', pairs: next })
      return
    }
    setPick(pick?.side === 'r' && pick.i === r ? undefined : { side: 'r', i: r })
  }

  const tone = (paired: boolean, selected: boolean, ok?: boolean) =>
    checked
      ? ok
        ? 'border-green text-text'
        : 'border-red text-red'
      : selected
        ? 'border-blue bg-blue-soft'
        : paired
          ? 'border-blue'
          : 'border-border-strong hover:border-blue/60'

  return (
    <div className="w-full">
      <div ref={box} className="relative mx-auto grid max-w-[400px] grid-cols-2 gap-x-10 gap-y-2.5">
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          {segs.map((s) => {
            const ok = pairs[s.l] === s.l
            const c = !checked ? 'var(--blue)' : ok ? 'var(--green)' : 'var(--red)'
            return (
              <g key={s.l}>
                <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={c} strokeWidth={1.8} />
                <circle cx={s.x1} cy={s.y1} r={3} fill={c} />
                <circle cx={s.x2} cy={s.y2} r={3} fill={c} />
              </g>
            )
          })}
        </svg>
        {screen.pairs.map((p, row) => {
          const r = rightOrder[row] ?? 0
          const right = screen.pairs[r]
          const rOwner = rightTaken.get(r)
          return [
            <button
              key={`l-${p.left}`}
              ref={(el) => {
                leftRefs.current[row] = el
              }}
              type="button"
              disabled={checked}
              onClick={() => tapLeft(row)}
              aria-pressed={pick?.side === 'l' && pick.i === row}
              className={`col-start-1 flex min-h-[54px] items-center justify-center rounded-[10px] border-[1.5px] bg-surface px-2 py-2 text-center text-[15px] leading-tight ${tone(pairs[row] !== undefined, pick?.side === 'l' && pick.i === row, pairs[row] === row)}`}
            >
              <span>
                <RichText text={p.left} />
              </span>
            </button>,
            <button
              key={`r-${right?.right ?? r}`}
              ref={(el) => {
                rightRefs.current[r] = el
              }}
              type="button"
              disabled={checked}
              onClick={() => tapRight(r)}
              aria-pressed={pick?.side === 'r' && pick.i === r}
              className={`col-start-2 flex min-h-[54px] items-center justify-center rounded-[10px] border-[1.5px] bg-surface px-2 py-2 text-center text-[15px] leading-tight ${tone(rOwner !== undefined, pick?.side === 'r' && pick.i === r, rOwner === r)}`}
            >
              <span>
                <RichText text={right?.right ?? ''} />
              </span>
            </button>,
          ]
        })}
      </div>
      {!checked && <Hint>tap one on the left, then its match</Hint>}
    </div>
  )
}
