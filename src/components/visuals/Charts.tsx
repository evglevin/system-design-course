import type { VisualOf } from '~/content/schema'
import { color, soft } from './tint'

function formatValue(v: number) {
  return v >= 10000 ? v.toLocaleString('en-US') : String(v)
}

export function BarsVisual({ visual }: { visual: VisualOf<'bars'> }) {
  const max = Math.max(...visual.values.map((v) => v.value), 1)
  const H = 150
  return (
    <figure className="mx-auto w-full max-w-[400px]">
      <div
        className="flex items-end justify-around gap-3 border-b-[1.5px] border-text3 px-2"
        style={{ height: H + 26 }}
      >
        {visual.values.map((v) => {
          const h = Math.max(4, (v.value / max) * H)
          const c = color(v.tint, 'var(--text)')
          return (
            <div key={v.label} className="flex min-w-0 flex-1 flex-col items-center justify-end">
              <span
                className="mb-1.5 font-mono text-[13px] font-semibold whitespace-nowrap"
                style={{ color: c }}
              >
                {formatValue(v.value)}
                {visual.unit ? ` ${visual.unit}` : ''}
              </span>
              <span
                className="block w-full max-w-[48px] rounded-t-[5px]"
                style={{
                  height: h,
                  border: `1.5px solid ${c}`,
                  borderBottom: 'none',
                  background: soft(v.tint, 'var(--surface)'),
                }}
              />
            </div>
          )
        })}
      </div>
      <div className="flex justify-around gap-3 px-2 pt-2">
        {visual.values.map((v) => (
          <span
            key={v.label}
            className="min-w-0 flex-1 text-center font-mono text-[12px] leading-tight text-text2"
          >
            {v.label}
          </span>
        ))}
      </div>
    </figure>
  )
}

export function LineVisual({ visual }: { visual: VisualOf<'line'> }) {
  const W = 320
  const H = 184
  const left = 44
  const right = 312
  const top = 22
  const bottom = 162
  const max = Math.max(...visual.series.flatMap((s) => s.values), 1)
  const n = Math.max(...visual.series.map((s) => s.values.length))
  const xAt = (i: number) => left + (i / Math.max(1, n - 1)) * (right - left)
  const yAt = (v: number) => bottom - (v / max) * (bottom - top)
  const labelIdx = visual.x_labels.map((_, i) =>
    Math.round((i / Math.max(1, visual.x_labels.length - 1)) * (n - 1)),
  )
  return (
    <figure className="mx-auto w-full max-w-[420px]">
      <div className="mb-1 flex flex-wrap gap-x-4 gap-y-1 pl-11">
        {visual.series.map((s) => (
          <span
            key={s.label}
            className="flex items-center gap-1.5 font-mono text-[12px] font-semibold"
            style={{ color: color(s.tint) }}
          >
            <span className="inline-block h-[2px] w-4" style={{ background: color(s.tint) }} />
            {s.label}
          </span>
        ))}
      </div>
      <svg
        viewBox={`0 0 ${W} ${H - 4}`}
        className="w-full overflow-visible"
        role="img"
        aria-label={`Line chart: ${visual.series.map((s) => s.label).join(', ')}`}
      >
        <line x1={left} y1={bottom} x2={right} y2={bottom} stroke="var(--text3)" strokeWidth={1} />
        {[0.5, 1].map((f) => (
          <line
            key={f}
            x1={left}
            y1={bottom - f * (bottom - top)}
            x2={right}
            y2={bottom - f * (bottom - top)}
            stroke="var(--border)"
            strokeDasharray="3 4"
          />
        ))}
        <text
          x={left - 6}
          y={bottom + 4}
          textAnchor="end"
          fontSize={11}
          fill="var(--text2)"
          className="font-mono"
        >
          0
        </text>
        <text
          x={left - 6}
          y={top + 4}
          textAnchor="end"
          fontSize={11}
          fill="var(--text2)"
          className="font-mono"
        >
          {formatValue(max)}
        </text>
        {visual.x_labels.map((l, i) => (
          <text
            key={l}
            x={xAt(labelIdx[i] ?? 0)}
            y={bottom + 15}
            textAnchor={i === 0 ? 'start' : i === visual.x_labels.length - 1 ? 'end' : 'middle'}
            fontSize={11}
            fill="var(--text2)"
            className="font-mono"
          >
            {l}
          </text>
        ))}
        {visual.series.map((s) => {
          const c = color(s.tint)
          const pts = s.values.map((v, i) => `${xAt(i)},${yAt(v)}`).join(' ')
          return (
            <g key={s.label}>
              <polyline
                points={pts}
                fill="none"
                stroke={c}
                strokeWidth={2}
                strokeLinejoin="round"
              />
              {s.values.length <= 12 &&
                s.values.map((v, i) => (
                  <circle
                    key={xAt(i)}
                    cx={xAt(i)}
                    cy={yAt(v)}
                    r={3}
                    fill="var(--surface)"
                    stroke={c}
                    strokeWidth={1.5}
                  />
                ))}
            </g>
          )
        })}
      </svg>
      {visual.caption && (
        <figcaption className="mt-2 text-center font-mono text-[12px] text-text2">
          {visual.caption}
        </figcaption>
      )}
    </figure>
  )
}
