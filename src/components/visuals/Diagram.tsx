import { type ReactNode, useId, useRef } from 'react'
import { Icon } from '~/components/icons'
import type { Tint, VisualOf } from '~/content/schema'
import { color, soft } from './tint'
import { useWidth } from './useWidth'

export interface Point {
  x: number
  y: number
}

/** Node box size scales a little with the canvas so diagrams stay legible on phones. */
export function nodeSize(width: number) {
  return Math.round(Math.min(64, Math.max(52, width / 7)))
}

export function labelFontSize(size: number) {
  return Math.max(10, size * 0.18)
}

/**
 * Boxes are square unless the label needs more room: then they widen (up to 1.9x) so labels
 * like "menu-service" stay readable. Monospace glyphs are ~0.6em wide.
 */
export function boxWidth(size: number, label?: string) {
  if (!label) return size
  const text = Math.ceil(label.length * 0.6 * labelFontSize(size)) + 10
  return Math.round(Math.min(size * 1.9, Math.max(size, text)))
}

/**
 * Where a line from `a` towards `b` leaves a box of half-width `hx`, half-height `hy` on `a`.
 * `below` extends the box downwards, for a caption under the node.
 */
export function clipToBox(a: Point, b: Point, hx: number, hy: number = hx, below = 0): Point {
  const dx = b.x - a.x
  const dy = b.y - a.y
  if (dx === 0 && dy === 0) return a
  const t = Math.min(hx / Math.abs(dx || 1e-9), (hy + (dy > 0 ? below : 0)) / Math.abs(dy || 1e-9))
  return { x: a.x + dx * t, y: a.y + dy * t }
}

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

const LABEL_SIZE = 14
/** Shantell Sans glyphs average half an em. */
const LABEL_CHAR = 7

/**
 * Where to centre an edge label so it sits beside the line instead of on it: pushed out along the
 * line's normal just far enough to clear it, on the side away from `centre` (the middle of the
 * diagram, where the other nodes are). Falls back to the other side and to points nearer either
 * end, and returns undefined when every spot would cover a node.
 */
export function edgeLabelPosition(
  s: Point,
  t: Point,
  label: string,
  centre: Point,
  nodes: Rect[],
): Point | undefined {
  const len = Math.hypot(t.x - s.x, t.y - s.y)
  if (len === 0) return undefined
  const w = label.length * LABEL_CHAR
  const h = LABEL_SIZE
  const mid = { x: (s.x + t.x) / 2, y: (s.y + t.y) / 2 }
  let n = { x: -(t.y - s.y) / len, y: (t.x - s.x) / len }
  // Prefer the outer side; for lines through the centre, prefer above.
  const out = (mid.x - centre.x) * n.x + (mid.y - centre.y) * n.y
  if (out < 0 || (Math.abs(out) < 1 && n.y > 0)) n = { x: -n.x, y: -n.y }
  const gap = (Math.abs(n.x) * w) / 2 + (Math.abs(n.y) * h) / 2 + 4
  // Middle of the line first, then a little towards either end.
  for (const along of [0.5, 0.4, 0.6, 0.3, 0.7]) {
    const at = { x: s.x + (t.x - s.x) * along, y: s.y + (t.y - s.y) * along }
    for (const side of [1, -1]) {
      const p = { x: at.x + side * n.x * gap, y: at.y + side * n.y * gap }
      const hits = nodes.some(
        (r) => Math.abs(p.x - r.x) < (w + r.w) / 2 + 2 && Math.abs(p.y - r.y) < (h + r.h) / 2 + 2,
      )
      if (!hits) return p
    }
  }
  return undefined
}

export function ArrowDefs({ id }: { id: string }) {
  const tints: (Tint | 'default')[] = [
    'default',
    'right',
    'wrong',
    'accent',
    'warn',
    'ink',
    'muted',
  ]
  return (
    <defs>
      {tints.map((t) => (
        <marker
          key={t}
          id={`${id}-${t}`}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path
            d="M1 1.5 L9 5 L1 8.5"
            fill="none"
            stroke={t === 'default' ? 'var(--blue)' : color(t)}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </marker>
      ))}
    </defs>
  )
}

export function DiagramBox({
  icon,
  label,
  size,
  tint,
  muted,
  state,
  children,
}: {
  icon: string
  label?: string
  size: number
  tint?: Tint
  muted?: boolean
  state?: 'selected' | 'right' | 'wrong'
  children?: ReactNode
}) {
  const selected = state === 'selected'
  const tone = selected ? 'accent' : (state ?? tint)
  const ink = muted ? 'var(--text3)' : color(tone, 'var(--pen)')
  return (
    <span
      className={`diagram-node ${muted ? 'muted' : ''}`}
      style={{
        width: boxWidth(size, label),
        height: size,
        background: selected
          ? 'var(--accent)'
          : muted
            ? 'var(--surface)'
            : soft(tone, 'var(--blue-soft)'),
        color: selected ? 'white' : ink,
      }}
    >
      <Icon name={icon} size={Math.round(size * 0.36)} strokeWidth={2} />
      {label && (
        <span
          className="max-w-full px-1 font-mono leading-none font-semibold whitespace-nowrap"
          style={{ fontSize: labelFontSize(size) }}
        >
          {label}
        </span>
      )}
      {children}
    </span>
  )
}

/**
 * The authored aspect ratio, made taller when needed so that nodes stacked in the same column
 * (including their captions) never overlap on narrow screens.
 */
function diagramHeight(
  visual: VisualOf<'diagram'>,
  width: number,
  size: number,
  pad: number,
  padX: number,
) {
  let height = width / visual.aspect
  const nodes = visual.nodes
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i]
      const b = nodes[j]
      if (!a || !b) continue
      const dx = Math.abs(a.x - b.x) * (width - padX * 2)
      const dy = Math.abs(a.y - b.y)
      const wide = (boxWidth(size, a.label) + boxWidth(size, b.label)) / 2 + 8
      if (dx >= wide || dy === 0) continue
      const upper = a.y < b.y ? a : b
      // A caption needs its own line, plus room under it for an arrow to show.
      const gap = size + 10 + (upper.caption ? 46 : 0)
      height = Math.max(height, gap / dy + pad * 2)
    }
  }
  return height
}

export function DiagramVisual({ visual }: { visual: VisualOf<'diagram'> }) {
  const ref = useRef<HTMLDivElement>(null)
  const available = useWidth(ref)
  const id = useId().replace(/:/g, '')
  const size = nodeSize(available)
  const pad = size / 2 + 4
  const padX = Math.max(...visual.nodes.map((n) => boxWidth(size, n.label))) / 2 + 4
  // A row of nodes cannot gain space by growing taller. Allow just those
  // diagrams to scroll horizontally when even the smallest boxes touch.
  let width = available
  for (const a of visual.nodes) {
    for (const b of visual.nodes) {
      if (a.y !== b.y || b.x <= a.x) continue
      const gap = (boxWidth(size, a.label) + boxWidth(size, b.label)) / 2 + 16
      width = Math.max(width, Math.ceil(gap / (b.x - a.x) + 2 * padX))
    }
  }
  const height = diagramHeight(visual, width, size, pad, padX)
  const pos = (n: { x: number; y: number }): Point => ({
    x: padX + n.x * (width - padX * 2),
    y: pad + n.y * (height - pad * 2),
  })
  const byId = new Map(visual.nodes.map((n) => [n.id, n]))
  const centre = { x: width / 2, y: height / 2 }
  // A caption hangs about 22px under its box.
  const boxes: Rect[] = visual.nodes.map((n) => {
    const p = pos(n)
    const below = n.caption ? 22 : 0
    return { x: p.x, y: p.y + below / 2, w: boxWidth(size, n.label), h: size + below }
  })

  return (
    <div
      ref={ref}
      className={`mx-auto w-full max-w-[460px] md:max-w-[600px] ${width > available ? 'overflow-x-auto' : ''}`}
    >
      <div
        className="relative"
        style={{
          width,
          height: Math.max(height, size + 30) + (visual.nodes.some((n) => n.caption) ? 22 : 0),
        }}
      >
        <svg
          className="absolute inset-0 overflow-visible"
          width={width}
          height={height}
          aria-hidden="true"
        >
          <ArrowDefs id={id} />
          {visual.edges.map((e) => {
            const a = byId.get(e.from)
            const b = byId.get(e.to)
            if (!a || !b) return null
            const pa = pos(a)
            const pb = pos(b)
            const s = clipToBox(
              pa,
              pb,
              boxWidth(size, a.label) / 2 + 5,
              size / 2 + 5,
              a.caption ? 18 : 0,
            )
            const t = clipToBox(
              pb,
              pa,
              boxWidth(size, b.label) / 2 + 5,
              size / 2 + 5,
              b.caption ? 18 : 0,
            )
            const stroke = e.tint ? color(e.tint) : 'var(--blue)'
            const at = e.label ? edgeLabelPosition(s, t, e.label, centre, boxes) : undefined
            const marker = `url(#${id}-${e.tint ?? 'default'})`
            return (
              <g key={`${e.from}-${e.to}`}>
                <line
                  x1={s.x}
                  y1={s.y}
                  x2={t.x}
                  y2={t.y}
                  stroke={stroke}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeDasharray={e.style === 'dashed' ? '5 4' : undefined}
                  markerEnd={marker}
                  markerStart={e.both ? marker : undefined}
                />
                {e.tint === 'right' && <circle cx={s.x} cy={s.y} r={4} fill="var(--green)" />}
                {e.label && at && (
                  <text
                    x={at.x}
                    y={at.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="font-hand"
                    fontSize={LABEL_SIZE}
                    fill={stroke}
                    stroke="var(--bg)"
                    strokeWidth={4}
                    paintOrder="stroke"
                  >
                    {e.label}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
        {visual.nodes.map((n) => {
          const p = pos(n)
          return (
            <div
              key={n.id}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
              style={{ left: p.x, top: p.y }}
            >
              <DiagramBox icon={n.icon} label={n.label} size={size} tint={n.tint} muted={n.muted} />
              {n.caption && (
                <span className="absolute top-full mt-1.5 text-[12px] font-medium whitespace-nowrap text-text2">
                  {n.caption}
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
