import { useId, useRef } from 'react'
import type { VisualOf } from '~/content/schema'
import { ArrowDefs } from './Diagram'
import { color, soft } from './tint'
import { useWidth } from './useWidth'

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

/** A small state machine: horizontal when it fits, or stacked vertically on phones when 4+ states would shrink too small. */
export function StatesVisual({ visual }: { visual: VisualOf<'states'> }) {
  const ref = useRef<HTMLDivElement>(null)
  const available = useWidth(ref)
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

  // On narrow screens, a 4-state horizontal chain shrinks to ~53%; stack it vertically at full size.
  if (available < 440 && W > 500) {
    const gapY = 44
    const vw = 340
    const cx = vw / 2
    const vPills = pills.map((p, i) => {
      const top = 12 + i * (PILL_H + gapY)
      return { ...p, top, cy: top + PILL_H / 2, left: cx - p.w / 2 }
    })
    const vh = 12 + vPills.length * PILL_H + (vPills.length - 1) * gapY + 12
    // Place jump/back arcs cleanly on alternating sides so labels never collide.
    let farRightCount = 0
    return (
      <div ref={ref} className="w-full">
        <svg
          viewBox={`0 0 ${vw} ${vh}`}
          className="mx-auto w-full max-w-[340px] overflow-visible"
          role="img"
          aria-label={`States: ${visual.states.map((s) => s.label).join(', ')}`}
        >
          <ArrowDefs id={id} />
          {visual.transitions.map((t) => {
            const a = index.get(t.from)
            const b = index.get(t.to)
            const pa = a === undefined ? undefined : vPills[a]
            const pb = b === undefined ? undefined : vPills[b]
            if (a === undefined || b === undefined || !pa || !pb) return null
            const forward = b > a
            const near = b - a === 1
            if (near) {
              const y1 = pa.cy + PILL_H / 2 + 4
              const y2 = pb.cy - PILL_H / 2 - 6
              const my = (y1 + y2) / 2
              return (
                <g key={`${t.from}-${t.to}`}>
                  <line
                    x1={cx}
                    y1={y1}
                    x2={cx}
                    y2={y2}
                    stroke="var(--blue)"
                    strokeWidth={2}
                    markerEnd={`url(#${id}-accent)`}
                  />
                  <text
                    x={cx + 10}
                    y={my}
                    textAnchor="start"
                    dominantBaseline="central"
                    fontSize={13}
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
            }
            // Far forward arcs start on the right; a second far-forward or any backward arc goes left.
            const onRight = forward && farRightCount++ === 0
            const dir = onRight ? 1 : -1
            const x1 = cx + dir * (pa.w / 2 + 4)
            const x2 = cx + dir * (pb.w / 2 + 6)
            const ctrlX = cx + dir * (Math.max(pa.w, pb.w) / 2 + 54)
            const my = (pa.cy + pb.cy) / 2
            const d = `M ${x1} ${pa.cy} C ${ctrlX} ${pa.cy}, ${ctrlX} ${pb.cy}, ${x2} ${pb.cy}`
            // At t=0.5 of a symmetric cubic from x1 to x2 with control ctrlX: 0.25*x + 0.75*ctrlX.
            const midX = 0.25 * ((x1 + x2) / 2) + 0.75 * ctrlX
            const lx = Math.max(4, Math.min(vw - 4, midX + dir * 8))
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
                  x={lx}
                  y={my}
                  textAnchor={onRight ? 'start' : 'end'}
                  dominantBaseline="central"
                  fontSize={13}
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
          {vPills.map(({ s, lines, w, left, top, cy: pcy }) => {
            const current = s.id === visual.current
            const c = color(s.tint)
            return (
              <g key={s.id}>
                <rect
                  x={left}
                  y={top}
                  width={w}
                  height={PILL_H}
                  rx={18}
                  fill={current ? soft(s.tint, 'var(--blue-soft)') : 'var(--surface)'}
                  stroke={c}
                  strokeWidth={current ? 3 : 2}
                />
                <text
                  x={cx}
                  y={pcy + 5 - ((lines.length - 1) * LINE_H) / 2}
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
      </div>
    )
  }

  return (
    <div ref={ref} className="w-full">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mx-auto w-full overflow-visible"
        style={{ maxWidth: Math.min(W * 1.1, W > 500 ? 640 : 440) }}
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
    </div>
  )
}
