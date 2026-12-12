import type { VisualOf } from '~/content/schema'
import { color, soft } from './tint'

function formatValue(v: number) {
  return v >= 10000 ? v.toLocaleString('en-US') : String(v)
}

export function BarsVisual({ visual }: { visual: VisualOf<'bars'> }) {
  const max = Math.max(...visual.values.map((v) => v.value), 1)
  const H = 150
  const dense = visual.values.length > 3
  const showCaption = visual.unit && (dense || visual.unit.length > 3)
  return (
    <figure className="mx-auto w-full max-w-[400px]">
      {showCaption && (
        <figcaption className="mb-4 text-center font-hand text-lg text-text2">
          {visual.unit}
        </figcaption>
      )}
      <div
        className="flex items-end justify-around gap-1 border-b-2 border-text2 px-1"
        style={{ height: H + 26 }}
      >
        {visual.values.map((v) => {
          const h = Math.max(4, (v.value / max) * H)
          const c = color(v.tint, 'var(--text)')
          return (
            <div key={v.label} className="flex min-w-0 flex-1 flex-col items-center justify-end">
              <span
                className={`mb-1.5 whitespace-nowrap ${dense ? 'text-sm font-semibold' : 'font-hand text-[17px] [-webkit-text-stroke:0.3px]'}`}
                style={{ color: c }}
              >
                {formatValue(v.value)}
                {visual.unit && !showCaption ? ` ${visual.unit}` : ''}
              </span>
              <span
                className="block w-full max-w-[58px] rounded-t-[6px]"
                style={{
                  height: h,
                  border: `2px solid ${c}`,
                  borderBottom: 'none',
                  backgroundColor: soft(v.tint, 'var(--surface)'),
                  backgroundImage: `repeating-linear-gradient(-48deg,transparent 0 5px, color-mix(in srgb, ${c} 45%, transparent) 5px 7px)`,
                }}
              />
            </div>
          )
        })}
      </div>
      <div className="flex justify-around gap-1 px-1 pt-2">
        {visual.values.map((v) => (
          <span
            key={v.label}
            className={`min-w-0 flex-1 text-center leading-tight text-text2 [overflow-wrap:anywhere] ${dense ? 'text-xs font-medium' : 'font-hand text-base'}`}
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
            className="flex items-center gap-1.5 font-hand text-base"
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
                strokeWidth={2.5}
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
        <figcaption className="mt-2 text-center font-hand text-base text-text2">
          {visual.caption}
        </figcaption>
      )}
    </figure>
  )
}
