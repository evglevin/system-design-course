import { useId, useRef } from 'react'
import type { VisualOf } from '~/content/schema'
import { ArrowDefs, boxWidth, DiagramBox } from './Diagram'
import { color } from './tint'
import { useWidth } from './useWidth'

const MAX = 340
const BOX = 50

/**
 * A hash ring: positions run clockwise from 0 at the top. Each server sits on the ring and owns
 * the arc that leads up to it, drawn in its tint. Keys are dots on the ring with an arrow that
 * walks clockwise to the server that owns them.
 */
export function RingVisual({ visual }: { visual: VisualOf<'ring'> }) {
  const ref = useRef<HTMLDivElement>(null)
  const id = useId().replace(/:/g, '')
  const size = Math.min(MAX, useWidth(ref))
  // Lesson files are not parsed at runtime, so defaults are applied here.
  const range = visual.range ?? 360
  const keys = visual.keys ?? []
  const direction = visual.direction ?? true
  const c = size / 2
  // Boxes overhang the ring by half their size; the "0" mark above needs less than that.
  const r = c - BOX / 2 - 6
  const turn = (at: number) => (at / range) * Math.PI * 2
  const point = (at: number, radius = r) => ({
    x: c + radius * Math.sin(turn(at)),
    y: c - radius * Math.cos(turn(at)),
  })
  /** A clockwise arc along the ring, from `a` to `b` in ring positions. */
  const arc = (a: number, b: number, radius = r) => {
    const span = (((b - a) % range) + range) % range
    const s = point(a, radius)
    const e = point(b, radius)
    return `M ${s.x} ${s.y} A ${radius} ${radius} 0 ${span > range / 2 ? 1 : 0} 1 ${e.x} ${e.y}`
  }
  const servers = [...visual.servers].sort((a, b) => a.at - b.at)
  const owner = (at: number) => servers.find((s) => s.at >= at) ?? servers[0]
  /** How much of the ring, in positions, a server box covers on either side of its centre. */
  const clearance = (label: string) => ((boxWidth(BOX, label) / 2 + 7) / (Math.PI * 2 * r)) * range

  return (
    <div ref={ref} className="mx-auto w-full" style={{ maxWidth: MAX }}>
      <div
        className="relative mx-auto"
        style={{ width: size, height: size }}
        role="img"
        aria-label={`Hash ring from 0 to ${range - 1}, servers at ${servers
          .map((s) => `${s.label} ${s.at}`)
          .join(', ')}`}
      >
        <svg
          className="absolute inset-0 overflow-visible"
          width={size}
          height={size}
          aria-hidden="true"
        >
          <ArrowDefs id={id} />
          <circle cx={c} cy={c} r={r} fill="none" stroke="var(--pencil)" strokeWidth={2} />
          {servers.map((s, i) => {
            const prev = servers[(i + servers.length - 1) % servers.length] ?? s
            if (!s.tint || s.muted) return null
            return (
              <path
                key={s.label}
                d={arc(prev.at, s.at)}
                fill="none"
                stroke={color(s.tint)}
                strokeWidth={7}
                strokeOpacity={0.45}
              />
            )
          })}
          {/* 0 at the top. */}
          <line
            x1={c}
            y1={c - r - 7}
            x2={c}
            y2={c - r + 7}
            stroke="var(--pencil)"
            strokeWidth={2}
            strokeLinecap="round"
          />
          <text
            x={c}
            y={c - r - 13}
            textAnchor="middle"
            fontSize={13}
            fill="var(--pencil)"
            className="font-mono"
          >
            0
          </text>
          {/* Which way to walk; questions about the walk leave it out. */}
          {direction && (
            <>
              <path
                d={arc(range * 0.83, range * 0.17, r * 0.22)}
                fill="none"
                stroke="var(--pencil)"
                strokeWidth={2}
                strokeLinecap="round"
                markerEnd={`url(#${id}-muted)`}
              />
              <text
                x={c}
                y={c + 6}
                textAnchor="middle"
                fontSize={14}
                fill="var(--pencil)"
                className="font-hand"
              >
                clockwise
              </text>
            </>
          )}
          {keys.map((k) => {
            const o = owner(k.at)
            if (!o) return null
            const tint = k.tint ?? o.tint
            const stroke = color(tint, 'var(--pen)')
            const dot = point(k.at)
            const label = point(k.at, r - 16)
            const end = o.at - clearance(o.label)
            return (
              <g key={`${k.label}-${k.at}`}>
                <path
                  d={arc(k.at + 3, end)}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeDasharray="5 4"
                  markerEnd={`url(#${id}-${tint ?? 'ink'})`}
                />
                <circle
                  cx={dot.x}
                  cy={dot.y}
                  r={5.5}
                  fill={stroke}
                  stroke="var(--bg)"
                  strokeWidth={2}
                />
                <text
                  x={label.x}
                  y={label.y}
                  textAnchor={label.x < c - 8 ? 'start' : label.x > c + 8 ? 'end' : 'middle'}
                  dominantBaseline="central"
                  fontSize={14}
                  fontWeight={600}
                  fill={stroke}
                  className="font-hand"
                  stroke="var(--bg)"
                  strokeWidth={4}
                  paintOrder="stroke"
                >
                  {k.label}
                </text>
              </g>
            )
          })}
        </svg>
        {servers.map((s) => {
          const p = point(s.at)
          return (
            <div
              key={s.label}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: p.x, top: p.y }}
            >
              <DiagramBox icon="server" label={s.label} size={BOX} tint={s.tint} muted={s.muted} />
            </div>
          )
        })}
      </div>
    </div>
  )
}
