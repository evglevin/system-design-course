import { useId } from 'react'
import type { VisualOf } from '~/content/schema'
import { ArrowDefs } from './Diagram'
import { color, soft } from './tint'

const PILL_W = 96
const PILL_H = 36
const GAP = 84

/** A small state machine laid out left to right; forward arrows above, backward arrows below. */
export function StatesVisual({ visual }: { visual: VisualOf<'states'> }) {
  const id = useId().replace(/:/g, '')
  const n = visual.states.length
  const W = n * PILL_W + (n - 1) * GAP + 20
  const H = 140
  const cy = 70
  const index = new Map(visual.states.map((s, i) => [s.id, i]))
  const cx = (i: number) => 10 + i * (PILL_W + GAP) + PILL_W / 2

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="mx-auto w-full overflow-visible"
      style={{ maxWidth: Math.min(W * 1.1, 440) }}
      role="img"
      aria-label={`States: ${visual.states.map((s) => s.label).join(', ')}`}
    >
      <ArrowDefs id={id} />
      {visual.transitions.map((t) => {
        const a = index.get(t.from)
        const b = index.get(t.to)
        if (a === undefined || b === undefined) return null
        const forward = b > a
        const x1 = cx(a) + (forward ? PILL_W / 2 : -PILL_W / 2) * (Math.abs(b - a) === 1 ? 1 : 0)
        const x2 = cx(b) + (forward ? -PILL_W / 2 : PILL_W / 2) * (Math.abs(b - a) === 1 ? 1 : 0)
        const far = Math.abs(b - a) > 1 || a === b
        const y = forward ? cy - 10 : cy + 10
        const yEnd = far ? (forward ? cy - PILL_H / 2 : cy + PILL_H / 2) : y
        const bend = (forward ? -1 : 1) * (far ? 46 : 8)
        const mx = (x1 + x2) / 2
        const d = far
          ? `M ${cx(a)} ${yEnd} C ${cx(a)} ${y + bend * 1.4}, ${cx(b)} ${y + bend * 1.4}, ${cx(b)} ${yEnd}`
          : `M ${x1 + (forward ? 6 : -6)} ${y} Q ${mx} ${y + bend} ${x2 + (forward ? -8 : 8)} ${y}`
        const ly = far ? y + bend * 1.1 + (forward ? -4 : 12) : y + bend + (forward ? -6 : 14)
        return (
          <g key={`${t.from}-${t.to}`}>
            <path
              d={d}
              fill="none"
              stroke="var(--blue)"
              strokeWidth={1.6}
              markerEnd={`url(#${id}-accent)`}
            />
            <text
              x={mx}
              y={ly}
              textAnchor="middle"
              fontSize={12}
              fontWeight={600}
              fill="var(--blue)"
              className="font-mono"
              stroke="var(--bg)"
              strokeWidth={4}
              paintOrder="stroke"
            >
              {t.label}
            </text>
          </g>
        )
      })}
      {visual.states.map((s, i) => {
        const current = s.id === visual.current
        const c = color(s.tint)
        return (
          <g key={s.id}>
            <rect
              x={cx(i) - PILL_W / 2}
              y={cy - PILL_H / 2}
              width={PILL_W}
              height={PILL_H}
              rx={PILL_H / 2}
              fill={current ? soft(s.tint, 'var(--blue-soft)') : 'var(--surface)'}
              stroke={c}
              strokeWidth={current ? 2.5 : 1.5}
            />
            <text
              x={cx(i)}
              y={cy + 5}
              textAnchor="middle"
              fontSize={14}
              fontWeight={current ? 700 : 600}
              fill={c}
              className="font-mono"
            >
              {s.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
