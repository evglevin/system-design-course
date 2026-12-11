import { ArrowDown, Globe, Siren } from 'lucide-react'
import { Icon } from '~/components/icons'
import { RichText } from '~/components/RichText'
import type { VisualOf } from '~/content/schema'
import { DiagramBox } from './Diagram'
import { color, soft } from './tint'

/** Monospace glyphs are 0.6em wide; pad slightly so the last character never clips. */
const MONO_ADVANCE = 0.61

export function CodeVisual({ visual }: { visual: VisualOf<'code'> }) {
  const longest = Math.max(...visual.code.split('\n').map((l) => l.length), 1)
  // Shrink (down to 11px) so the longest line fits the card width; past that it scrolls.
  const fontSize = `clamp(11px, calc((100cqw - 26px) / ${(longest * MONO_ADVANCE).toFixed(2)}), 13px)`
  return (
    <figure className="@container mx-auto w-full max-w-[400px] overflow-hidden rounded-lg border-[1.5px] border-border-strong bg-surface text-left">
      <figcaption className="flex items-center justify-between gap-3 border-b border-border px-3 py-1.5 font-mono text-[11px] font-bold text-text3">
        <span className="truncate">{visual.title}</span>
        <span className="uppercase">{visual.language}</span>
      </figcaption>
      <pre
        className="overflow-x-auto px-3 py-2.5 font-mono leading-[1.55] text-text"
        style={{ fontSize }}
      >
        <code>{visual.code}</code>
      </pre>
    </figure>
  )
}

export function SplitVisual({ visual }: { visual: VisualOf<'split'> }) {
  return (
    <div className="mx-auto grid w-full max-w-[400px] grid-cols-2 gap-3">
      {visual.panels.map((p) => {
        const c = color(p.tint)
        return (
          <div
            key={p.label}
            className="flex flex-col items-center gap-2 rounded-lg border-[1.5px] bg-surface px-2 py-3 text-center"
            style={{ borderColor: c }}
          >
            <span className="font-mono text-[13px] leading-tight font-bold" style={{ color: c }}>
              {p.label}
            </span>
            {p.items.map((item, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static content; the same icon may repeat
              <div key={`${i}-${item.icon}`} className="flex flex-col items-center">
                {i > 0 && (
                  <ArrowDown
                    size={16}
                    strokeWidth={2}
                    className="mb-1"
                    style={{ color: c }}
                    aria-hidden="true"
                  />
                )}
                <DiagramBox icon={item.icon} label={item.label} size={50} />
              </div>
            ))}
            {p.text && (
              <span
                className="mt-auto font-mono text-[14px] leading-tight font-semibold"
                style={{ color: p.tint ? c : 'var(--text)' }}
              >
                <RichText text={p.text} />
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}

export function TableVisual({ visual }: { visual: VisualOf<'table'> }) {
  const hl = new Map((visual.highlight ?? []).map((h) => [h.row, h.tint]))
  return (
    <div className="mx-auto w-full max-w-[420px] overflow-x-auto">
      <table className="w-full border-separate border-spacing-0 overflow-hidden rounded-lg border-[1.5px] border-blue bg-surface text-left font-mono text-[13px]">
        <thead>
          <tr className="bg-blue-soft">
            {visual.columns.map((c) => (
              <th
                key={c}
                scope="col"
                className="border-b-[1.5px] border-blue px-2.5 py-1.5 text-[12px] font-bold text-blue not-first:border-l not-first:border-l-border"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visual.rows.map((r, ri) => {
            const t = hl.get(ri)
            return (
              <tr
                key={r.cells.join('|')}
                style={{ background: t ? soft(t) : undefined, color: t ? color(t) : undefined }}
              >
                {r.cells.map((cell, ci) => (
                  <td
                    // biome-ignore lint/suspicious/noArrayIndexKey: table cells are positional
                    key={ci}
                    className={`px-2.5 py-1.5 not-first:border-l not-first:border-l-border ${ri > 0 ? 'border-t border-t-border' : ''} ${t ? 'font-semibold' : ''}`}
                  >
                    <RichText text={cell} />
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function Pill({ icon, label, tint }: { icon: string; label: string; tint: 'accent' | 'right' }) {
  const c = color(tint)
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md border-[1.5px] bg-surface px-2.5 py-1 font-mono text-[12.5px] font-semibold"
      style={{ borderColor: c, color: c }}
    >
      <Icon name={icon} size={14} />
      {label}
    </span>
  )
}

export function StepsVisual({ visual }: { visual: VisualOf<'steps'> }) {
  return (
    <div className="mx-auto flex w-full max-w-[300px] flex-col items-center">
      <Pill icon={visual.in.icon} label={visual.in.label} tint="accent" />
      <ArrowDown size={18} className="my-1 text-blue" aria-hidden="true" />
      <div className="w-full rounded-lg border-[1.5px] border-blue bg-surface px-3 py-2.5">
        <p className="font-mono text-[12px] font-bold text-blue">{visual.title}</p>
        <ol className="mt-2 space-y-1.5">
          {visual.steps.map((s, i) => (
            <li key={s} className="flex items-center gap-2 font-mono text-[13px]">
              <span className="flex size-[18px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-blue text-[10px] font-bold text-blue">
                {i + 1}
              </span>
              <RichText text={s} />
            </li>
          ))}
        </ol>
      </div>
      <ArrowDown size={18} className="my-1 text-blue" aria-hidden="true" />
      <Pill icon={visual.out.icon} label={visual.out.label} tint="right" />
    </div>
  )
}

export function FactVisual({ visual }: { visual: VisualOf<'fact'> }) {
  return (
    <div className="mx-auto w-full max-w-[300px] rounded-lg border-[1.5px] border-blue bg-surface p-4 text-left">
      <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-[0.06em] text-orange uppercase">
        <Globe size={13} aria-hidden="true" /> In the wild
      </p>
      <div className="mt-3 flex items-center gap-3">
        <DiagramBox icon={visual.icon} size={40} />
        <span className="text-[22px] font-semibold tracking-[-0.3px]">{visual.company}</span>
      </div>
      <p className="mt-3 text-[15px] leading-snug text-text2">
        <RichText text={visual.text} />
      </p>
    </div>
  )
}

export function GridVisual({ visual }: { visual: VisualOf<'grid'> }) {
  return (
    <div
      className="mx-auto grid w-full max-w-[360px] gap-2"
      style={{ gridTemplateColumns: `repeat(${visual.columns}, minmax(0, 1fr))` }}
    >
      {visual.items.map((item, i) => {
        const c = color(item.tint)
        return (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: grid items may repeat labels
            key={i}
            className="flex aspect-[1/0.9] flex-col items-center justify-center gap-1.5 rounded-lg border-[1.5px] px-1"
            style={{ borderColor: c, color: c, background: soft(item.tint) }}
          >
            <Icon name={item.icon} size={20} />
            <span className="max-w-full truncate font-mono text-[11.5px]">{item.label}</span>
          </div>
        )
      })}
    </div>
  )
}

const levelColor = { info: 'var(--text3)', warn: 'var(--orange)', error: 'var(--red)' } as const

export function LogVisual({ visual }: { visual: VisualOf<'log'> }) {
  return (
    <figure className="mx-auto w-full max-w-[420px] overflow-hidden rounded-lg border-[1.5px] border-border-strong bg-surface text-left">
      <figcaption className="flex items-center justify-between border-b border-border px-3 py-1.5 font-mono text-[11px] font-bold text-text3">
        <span className="truncate">{visual.title}</span>
        <span>LOG</span>
      </figcaption>
      <div className="space-y-1.5 px-3 py-2.5 font-mono text-[12px] leading-snug">
        {visual.lines.map((l, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: log lines are positional
          <div key={i} className="flex gap-2">
            {l.time && <span className="shrink-0 text-text3">{l.time}</span>}
            <span className="w-[38px] shrink-0 font-bold" style={{ color: levelColor[l.level] }}>
              {l.level.toUpperCase()}
            </span>
            <span className="min-w-0 text-text [overflow-wrap:anywhere]">{l.text}</span>
          </div>
        ))}
      </div>
    </figure>
  )
}

export function AlertVisual({ visual }: { visual: VisualOf<'alert'> }) {
  const c = visual.severity === 'sev3' ? 'var(--orange)' : 'var(--red)'
  return (
    <div
      className="mx-auto w-full max-w-[340px] overflow-hidden rounded-lg border-[1.5px] bg-surface text-left"
      style={{ borderColor: c }}
    >
      <div
        className="flex items-center gap-2 px-3 py-2"
        style={{
          background: visual.severity === 'sev3' ? 'var(--orange-light)' : 'var(--red-light)',
          color: c,
        }}
      >
        <Siren size={16} aria-hidden="true" />
        <span className="font-mono text-[12px] font-bold uppercase">
          {visual.severity} · paging on-call
        </span>
        <span className="ml-auto font-mono text-[12px]">{visual.time}</span>
      </div>
      <div className="px-3 py-3">
        <p className="text-[17px] leading-snug font-semibold">{visual.title}</p>
        <p className="mt-1 font-mono text-[12px] text-text2">service: {visual.service}</p>
        {visual.detail && (
          <p className="mt-2 text-[14px] leading-snug text-text2">
            <RichText text={visual.detail} />
          </p>
        )}
      </div>
    </div>
  )
}
