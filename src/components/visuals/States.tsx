import { useId } from 'react'
import type { VisualOf } from '~/content/schema'
import { ArrowDefs } from './Diagram'
import { color, soft } from './tint'

const PILL_W = 96
const LINE_H = 18
const GAP = 84
// Shantell Sans at 14px, bold: about 0.6em a character, plus room for the rounded ends.
const textWidth = (t: string) => t.length * 8.4 + 18

/** Splits a label that is too wide for a pill into two lines, at the space nearest its middle. */
export function pillLines(label: string): string[] {
  if (textWidth(label) <= PILL_W) return [label]
  const spaces = [...label.matchAll(/ /g)].map((m) => m.index)
  if (!spaces.length) return [label]
  const at = spaces.reduce((a, b) =>
    Math.abs(b - label.length / 2) < Math.abs(a - label.length / 2) ? b : a,
  )
  return [label.slice(0, at), label.slice(at + 1)]
}

/** A small state machine laid out left to right; forward arrows above, backward arrows below. */
export function StatesVisual({ visual }: { visual: VisualOf<'states'> }) {
  const id = useId().replace(/:/g, '')
  let right = 10 - GAP
  const pills = visual.states.map((s) => {
    const lines = pillLines(s.label)
    const w = Math.max(PILL_W, ...lines.map(textWidth))
    const left = right + GAP
    right = left + w
    return { s, lines, w, left, cx: left + w / 2 }
  })
  const rows = Math.max(...pills.map((p) => p.lines.length))
  const PILL_H = 36 + (rows - 1) * LINE_H
  // Taller pills push the arrow labels and arcs out by the same amount.
  const grow = (PILL_H - 36) / 2
  const W = right + 10
  const H = 140 + grow * 2
  const cy = H / 2
  const index = new Map(pills.map((p, i) => [p.s.id, i]))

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
        const pa = a === undefined ? undefined : pills[a]
        const pb = b === undefined ? undefined : pills[b]
        if (a === undefined || b === undefined || !pa || !pb) return null
        const forward = b > a
        const near = Math.abs(b - a) === 1 ? 1 : 0
        const x1 = pa.cx + (forward ? pa.w / 2 : -pa.w / 2) * near
        const x2 = pb.cx + (forward ? -pb.w / 2 : pb.w / 2) * near
        const far = Math.abs(b - a) > 1 || a === b
        const y = forward ? cy - 10 : cy + 10
        const yEnd = far ? (forward ? cy - PILL_H / 2 : cy + PILL_H / 2) : y
        const bend = (forward ? -1 : 1) * (far ? 46 : 8)
        const mx = (x1 + x2) / 2
        const arc = y + bend * 1.4 + (forward ? -grow : grow)
        const d = far
          ? `M ${pa.cx} ${yEnd} C ${pa.cx} ${arc}, ${pb.cx} ${arc}, ${pb.cx} ${yEnd}`
          : `M ${x1 + (forward ? 6 : -6)} ${y} Q ${mx} ${y + bend} ${x2 + (forward ? -8 : 8)} ${y}`
        const ly =
          (far ? y + bend * 1.1 + (forward ? -4 : 12) : y + bend + (forward ? -6 : 14)) +
          (forward ? -grow : grow)
        return (
          <g key={`${t.from}-${t.to}`}>
            <path
              d={d}
              fill="none"
              stroke="var(--blue)"
              strokeWidth={2}
              markerEnd={`url(#${id}-accent)`}
            />
            <text
              x={mx}
              y={ly}
              textAnchor="middle"
              fontSize={14}
              fontWeight={500}
              fill="var(--blue)"
              className="font-hand"
              stroke="var(--bg)"
              strokeWidth={4}
              paintOrder="stroke"
            >
              {t.label}
            </text>
          </g>
        )
      })}
      {pills.map(({ s, lines, w, left, cx }) => {
        const current = s.id === visual.current
        const c = color(s.tint)
        return (
          <g key={s.id}>
            <rect
              x={left}
              y={cy - PILL_H / 2}
              width={w}
              height={PILL_H}
              rx={18}
              fill={current ? soft(s.tint, 'var(--blue-soft)') : 'var(--surface)'}
              stroke={c}
              strokeWidth={current ? 3 : 2}
            />
            <text
              x={cx}
              y={cy + 5 - ((lines.length - 1) * LINE_H) / 2}
              textAnchor="middle"
              fontSize={14}
              fontWeight={current ? 700 : 600}
              fill={c}
              className="font-sans"
            >
              {lines.map((line, k) => (
                <tspan key={line} x={cx} dy={k ? LINE_H : 0}>
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
