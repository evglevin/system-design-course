import { useId, useRef, useState } from 'react'
import {
  ArrowDefs,
  boxWidth,
  clipToBox,
  DiagramBox,
  nodeSize,
  type Point,
} from '~/components/visuals/Diagram'
import { useWidth } from '~/components/visuals/useWidth'
import { Hint } from './parts'
import type { QProps } from './types'

const key = (e: { from: string; to: string }) => `${e.from}->${e.to}`

/** Where each node sits in a wire board `width` px wide. */
export function wireLayout(width: number, nodes: { x: number; y: number; label: string }[]) {
  const height = Math.min(300, Math.max(220, width * 0.62))
  const size = Math.max(56, nodeSize(width) + 6)
  const pad = size / 2 + 6
  const padX = Math.max(...nodes.map((n) => boxWidth(size, n.label))) / 2 + 6
  const pos = (n: { x: number; y: number }): Point => ({
    x: padX + n.x * (width - padX * 2),
    y: pad + n.y * (height - pad * 2),
  })
  return { height, size, pos }
}

export function WireScreen({ screen, answer, onAnswer, checked }: QProps<'wire'>) {
  const ref = useRef<HTMLDivElement>(null)
  const width = useWidth(ref)
  const id = useId().replace(/:/g, '')
  const [from, setFrom] = useState<string>()
  const { height, size, pos } = wireLayout(width, screen.nodes)
  const byId = new Map(screen.nodes.map((n) => [n.id, n]))
  const wanted = new Set(screen.answer.map(key))
  const given = new Set(answer.edges.map(key))

  const tap = (nodeId: string) => {
    if (checked) return
    if (!from) return setFrom(nodeId)
    if (from === nodeId) return setFrom(undefined)
    const edge = { from, to: nodeId }
    const edges = given.has(key(edge))
      ? answer.edges.filter((e) => key(e) !== key(edge))
      : [...answer.edges, edge]
    onAnswer({ type: 'wire', edges })
    setFrom(undefined)
  }

  const missing = checked ? screen.answer.filter((e) => !given.has(key(e))) : []
  const lines = [
    ...answer.edges.map((e) => ({
      e,
      tone: !checked ? 'accent' : wanted.has(key(e)) ? 'right' : 'wrong',
    })),
    ...missing.map((e) => ({ e, tone: 'missing' })),
  ] as const

  const fromNode = from ? byId.get(from) : undefined

  return (
    <div className="w-full">
      <div ref={ref} className="relative mx-auto w-full max-w-[420px]" style={{ height }}>
        <svg
          className="absolute inset-0 overflow-visible"
          width={width}
          height={height}
          aria-hidden="true"
        >
          <ArrowDefs id={id} />
          {lines.map(({ e, tone }) => {
            const a = byId.get(e.from)
            const b = byId.get(e.to)
            if (!a || !b) return null
            const reverse =
              given.has(key({ from: e.to, to: e.from })) ||
              (tone === 'missing' && given.has(key({ from: e.to, to: e.from })))
            const pa = pos(a)
            const pb = pos(b)
            // Offset two-way pairs so both arrows stay visible.
            const nx = -(pb.y - pa.y)
            const ny = pb.x - pa.x
            const len = Math.hypot(nx, ny) || 1
            const o = reverse ? 7 : 0
            const shift = { x: (nx / len) * o, y: (ny / len) * o }
            const s = clipToBox(
              { x: pa.x + shift.x, y: pa.y + shift.y },
              { x: pb.x + shift.x, y: pb.y + shift.y },
              boxWidth(size, a.label) / 2 + 6,
              size / 2 + 6,
            )
            const t = clipToBox(
              { x: pb.x + shift.x, y: pb.y + shift.y },
              { x: pa.x + shift.x, y: pa.y + shift.y },
              boxWidth(size, b.label) / 2 + 6,
              size / 2 + 6,
            )
            const marker = tone === 'missing' ? 'right' : tone
            return (
              <line
                key={`${key(e)}-${tone}`}
                x1={s.x}
                y1={s.y}
                x2={t.x}
                y2={t.y}
                stroke={
                  tone === 'wrong'
                    ? 'var(--red)'
                    : tone === 'accent'
                      ? 'var(--blue)'
                      : 'var(--green)'
                }
                strokeWidth={1.8}
                strokeDasharray={tone === 'missing' ? '5 4' : undefined}
                markerEnd={`url(#${id}-${marker})`}
              />
            )
          })}
        </svg>
        {screen.nodes.map((n) => {
          const p = pos(n)
          return (
            <button
              key={n.id}
              type="button"
              disabled={checked}
              onClick={() => tap(n.id)}
              aria-pressed={from === n.id}
              aria-label={n.label}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-[10px]"
              style={{ left: p.x, top: p.y }}
            >
              <DiagramBox
                icon={n.icon}
                label={n.label}
                size={size}
                state={from === n.id ? 'selected' : undefined}
              />
            </button>
          )
        })}
      </div>
      {!checked && (
        <Hint>
          {fromNode
            ? `now tap who the ${fromNode.label} talks to`
            : answer.edges.length
              ? 'tap two parts to add an arrow · repeat one to remove it'
              : 'tap a part, then the part it talks to'}
        </Hint>
      )}
    </div>
  )
}
