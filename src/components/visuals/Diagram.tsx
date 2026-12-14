import { type ReactNode, useId, useRef } from 'react'
import { Icon } from '~/components/icons'
import { RichText } from '~/components/RichText'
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
 * Splits a long multi-word node label onto two lines at the space nearest its middle so wide
 * labels like "location service" or "customer in Lisbon" stay inside their box on phones.
 */
export function diagramLabelLines(label?: string): string[] {
  if (!label) return []
  if (label.length <= 12) return [label]
  const spaces = [...label.matchAll(/ /g)].map((m) => m.index)
  if (!spaces.length) return [label]
  const at = spaces.reduce((a, b) =>
    Math.abs(b - label.length / 2) < Math.abs(a - label.length / 2) ? b : a,
  )
  return [label.slice(0, at), label.slice(at + 1)]
}

/**
 * Boxes are square unless the label needs more room: then they widen (up to 1.9x) so labels
 * like "menu-service" stay readable. Monospace glyphs are ~0.62em wide.
 */
export function boxWidth(size: number, label?: string) {
  if (!label) return size
  const lines = diagramLabelLines(label)
  const longest = Math.max(...lines.map((l) => l.length), 0)
  const text = Math.ceil(longest * 0.62 * labelFontSize(size)) + 14
  return Math.round(Math.min(size * 1.95, Math.max(size, text)))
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

export interface EdgeLabelOptions {
  fontSize?: number
  charWidth?: number
  boundsWidth?: number
  /** Extra normal offset (px) to clear taller node boxes on horizontal edges. */
  clearBox?: number
}

/**
 * Where to centre an edge label so it sits beside the line instead of on it: pushed out along the
 * line's normal just far enough to clear it, on the side away from `centre` (the middle of the
 * diagram, where the other nodes are). Falls back to the other side, to points nearer either end,
 * and finally centred on the line itself (where its background halo keeps it legible), returning
 * undefined when every spot would cover a node.
 */
export function edgeLabelPosition(
  s: Point,
  t: Point,
  label: string,
  centre: Point,
  nodes: Rect[],
  opts?: EdgeLabelOptions,
): Point | undefined {
  const len = Math.hypot(t.x - s.x, t.y - s.y)
  if (len === 0) return undefined
  const h = opts?.fontSize ?? LABEL_SIZE
  const w = label.length * (opts?.charWidth ?? LABEL_CHAR)
  const boundsW = opts?.boundsWidth
  const mid = { x: (s.x + t.x) / 2, y: (s.y + t.y) / 2 }
  let n = { x: -(t.y - s.y) / len, y: (t.x - s.x) / len }
  // Prefer the outer side; for lines through the centre, prefer above.
  const out = (mid.x - centre.x) * n.x + (mid.y - centre.y) * n.y
  if (out < 0 || (Math.abs(out) < 1 && n.y > 0)) n = { x: -n.x, y: -n.y }
  const gap = (Math.abs(n.x) * w) / 2 + (Math.abs(n.y) * h) / 2 + 4
  const fits = (p: Point) => {
    if (boundsW !== undefined && (p.x - w / 2 < 2 || p.x + w / 2 > boundsW - 2)) return false
    return !nodes.some(
      (r) => Math.abs(p.x - r.x) < (w + r.w) / 2 + 2 && Math.abs(p.y - r.y) < (h + r.h) / 2 + 2,
    )
  }
  // Middle of the line first, then towards either end, preferring the outer side.
  // Trying clearBox lets a label on a short horizontal edge sit cleanly above/below the node boxes.
  const clearBox = opts?.clearBox ?? 28
  for (const extra of [0, 10, clearBox]) {
    for (const along of [0.5, 0.4, 0.6, 0.3, 0.7, 0.22, 0.78]) {
      const at = { x: s.x + (t.x - s.x) * along, y: s.y + (t.y - s.y) * along }
      for (const side of [1, -1]) {
        const p = { x: at.x + side * n.x * (gap + extra), y: at.y + side * n.y * (gap + extra) }
        if (fits(p)) return p
      }
    }
  }
  // Last resort for cramped phone diagrams: sit directly on the edge (the bg halo clears the line).
  for (const along of [0.5, 0.4, 0.6, 0.32, 0.68]) {
    const at = { x: s.x + (t.x - s.x) * along, y: s.y + (t.y - s.y) * along }
    if (fits(at)) return at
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
  const lines = diagramLabelLines(label)
  const bw = boxWidth(size, label)
  const longest = Math.max(...lines.map((l) => l.length), 1)
  const fontSize = Math.max(8.5, Math.min(labelFontSize(size), (bw - 12) / (longest * 0.62)))
  const iconSize = Math.round(size * (lines.length > 1 ? 0.3 : 0.36))
  return (
    <span
      className={`diagram-node ${muted ? 'muted' : ''}`}
      style={{
        width: bw,
        height: size,
        gap: lines.length > 1 ? 2 : undefined,
        background: selected
          ? 'var(--accent)'
          : muted
            ? 'var(--surface)'
            : soft(tone, 'var(--blue-soft)'),
        color: selected ? 'white' : ink,
      }}
    >
      <Icon name={icon} size={iconSize} strokeWidth={2} className="shrink-0" />
      {lines.length > 0 && (
        <span
          className="flex max-w-full flex-col items-center px-1 text-center font-mono leading-[1.1] font-semibold whitespace-nowrap"
          style={{ fontSize }}
        >
          {lines.map((line) => (
            <span key={line}>{line}</span>
          ))}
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
  const aspect = visual.aspect ?? 2.2
  const edges = visual.edges ?? []
  const hasEdgeLabels = edges.some((e) => e.label)
  let height = width / (width < 420 && hasEdgeLabels ? Math.min(aspect, 1.65) : aspect)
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
      const gap = size + (hasEdgeLabels ? 22 : 10) + (upper.caption ? 46 : 0)
      height = Math.max(height, gap / dy + pad * 2)
    }
  }
  return height
}

/** Minimum canvas width needed so nodes on the same row clear each other cleanly. */
function diagramWidthForSize(nodes: VisualOf<'diagram'>['nodes'], available: number, size: number) {
  const minX = Math.min(...nodes.map((n) => n.x))
  const maxX = Math.max(...nodes.map((n) => n.x))
  // Edge nodes placed at x=0.05..0.95 already carry a small inset from x, so don't double-pad them.
  const maxHalf = Math.max(...nodes.map((n) => boxWidth(size, n.label))) / 2 + 4
  const padX = Math.max(
    4,
    Math.round(maxHalf - Math.min(minX, 1 - maxX) * Math.max(0, available - maxHalf * 2)),
  )
  let width = available
  for (const a of nodes) {
    for (const b of nodes) {
      if (Math.abs(a.y - b.y) > 0.15 || b.x <= a.x) continue
      const gap = (boxWidth(size, a.label) + boxWidth(size, b.label)) / 2 + (size < 50 ? 12 : 16)
      width = Math.max(width, Math.ceil(gap / (b.x - a.x) + 2 * padX))
    }
  }
  // Ensure leftmost and rightmost nodes still stay inside [4, width - 4].
  for (const n of nodes) {
    const half = boxWidth(size, n.label) / 2 + 4
    const x = padX + n.x * (width - padX * 2)
    if (x < half) width += Math.ceil((half - x) * 2)
    if (x > width - half) width += Math.ceil((x - (width - half)) * 2)
  }
  return { width, padX }
}

export function DiagramVisual({ visual }: { visual: VisualOf<'diagram'> }) {
  const ref = useRef<HTMLDivElement>(null)
  const available = useWidth(ref)
  const id = useId().replace(/:/g, '')
  const edges = visual.edges ?? []
  const hasEdgeLabels = edges.some((e) => e.label)
  // Shrink nodes slightly (down to 46px) on narrow phones; if a wide row still needs more room,
  // scale the whole diagram cleanly to fit instead of cropping behind a horizontal scrollbar.
  let size = nodeSize(available)
  let { width, padX } = diagramWidthForSize(visual.nodes, available, size)
  while (width > available && size > 46) {
    size -= 2
    ;({ width, padX } = diagramWidthForSize(visual.nodes, available, size))
  }
  const pad = size / 2 + (hasEdgeLabels ? 18 : 4)
  const height = diagramHeight(visual, width, size, pad, padX)
  const totalHeight = Math.max(height, size + 30) + (visual.nodes.some((n) => n.caption) ? 22 : 0)
  const scale = width > available ? available / width : 1
  const pos = (n: { x: number; y: number }): Point => ({
    x: padX + n.x * (width - padX * 2),
    y: pad + n.y * (height - pad * 2),
  })
  const byId = new Map(visual.nodes.map((n) => [n.id, n]))
  const centre = { x: width / 2, y: height / 2 }
  const labelSize = available < 420 ? 12 : LABEL_SIZE
  const labelChar = labelSize * 0.58
  // A caption hangs about 22px under its box.
  const boxes: Rect[] = visual.nodes.flatMap((n) => {
    const p = pos(n)
    const below = n.caption ? 22 : 0
    const rects: Rect[] = [
      { x: p.x, y: p.y + below / 2, w: boxWidth(size, n.label), h: size + below },
    ]
    if (n.caption) {
      rects.push({ x: p.x, y: p.y + size / 2 + 12, w: n.caption.length * 7.2, h: 16 })
    }
    return rects
  })
  const occupied: Rect[] = [...boxes]
  const renderedEdges = edges.map((e) => {
    const a = byId.get(e.from)
    const b = byId.get(e.to)
    if (!a || !b) return null
    const pa = pos(a)
    const pb = pos(b)
    const s = clipToBox(pa, pb, boxWidth(size, a.label) / 2 + 5, size / 2 + 5, a.caption ? 18 : 0)
    const t = clipToBox(pb, pa, boxWidth(size, b.label) / 2 + 5, size / 2 + 5, b.caption ? 18 : 0)
    const at = e.label
      ? edgeLabelPosition(s, t, e.label, centre, occupied, {
          fontSize: labelSize,
          charWidth: labelChar,
          boundsWidth: width,
          clearBox: Math.max(28, Math.ceil(size / 2 + 4)),
        })
      : undefined
    if (e.label && at) {
      occupied.push({ x: at.x, y: at.y, w: e.label.length * labelChar, h: labelSize })
    }
    return { e, s, t, at }
  })

  return (
    <div ref={ref} className="mx-auto w-full max-w-[460px] md:max-w-[600px]">
      <div
        className="mx-auto overflow-visible"
        style={{
          width: Math.round(width * scale),
          height: Math.ceil(totalHeight * scale),
        }}
      >
        <div
          className="relative"
          style={{
            width,
            height: totalHeight,
            transform: scale < 1 ? `scale(${scale})` : undefined,
            transformOrigin: 'top left',
          }}
        >
          <svg
            className="absolute inset-0 overflow-visible"
            width={width}
            height={height}
            aria-hidden="true"
          >
            <ArrowDefs id={id} />
            {renderedEdges.map((item) => {
              if (!item) return null
              const { e, s, t, at } = item
              const stroke = e.tint ? color(e.tint) : 'var(--blue)'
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
                      fontSize={labelSize}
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
                <DiagramBox
                  icon={n.icon}
                  label={n.label}
                  size={size}
                  tint={n.tint}
                  muted={n.muted}
                />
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
    </div>
  )
}

export function DiagramsVisual({ visual }: { visual: VisualOf<'diagrams'> }) {
  return (
    <div className="mx-auto flex w-full max-w-[460px] flex-col gap-3 md:max-w-[600px]">
      {visual.panels.map(({ title, tint, note, ...diagram }) => {
        const c = color(tint)
        return (
          <div
            key={title}
            className="flex flex-col items-center gap-1 rounded-xl border-2 bg-surface px-3 py-3 text-center"
            style={{ borderColor: c }}
          >
            <span className="font-hand text-xl leading-tight font-medium" style={{ color: c }}>
              {title}
            </span>
            <DiagramVisual visual={{ ...diagram, template: 'diagram' }} />
            {note && (
              <span
                className="text-[14px] leading-tight font-semibold"
                style={{ color: tint ? c : 'var(--text)' }}
              >
                <RichText text={note} />
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}
