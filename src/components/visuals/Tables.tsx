import { Icon } from '~/components/icons'
import { RichText } from '~/components/RichText'
import type { VisualOf } from '~/content/schema'
import { color, soft } from './tint'

type Table = VisualOf<'tables'>['tables'][number]

function DbTable({ table }: { table: Table }) {
  return (
    <figure className="w-full overflow-hidden rounded-lg border-2 border-ink bg-surface text-left">
      <figcaption className="flex items-center gap-1.5 border-b-[1.5px] border-ink bg-blue-soft px-2.5 py-1 font-mono text-[13px] font-bold text-blue">
        <Icon name="table" size={14} />
        {table.name}
      </figcaption>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse font-mono text-[12px] leading-snug">
          <thead>
            <tr>
              {table.columns.map((c) => (
                <th
                  key={c}
                  scope="col"
                  className="border-b border-border px-2 py-1 text-left font-semibold whitespace-nowrap text-text3 not-first:border-l not-first:border-l-border"
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r, ri) => (
              <tr
                // biome-ignore lint/suspicious/noArrayIndexKey: rows are positional
                key={ri}
                style={{
                  background: r.tint ? soft(r.tint) : undefined,
                  color: r.tint ? color(r.tint) : undefined,
                }}
                className={r.tint ? 'font-semibold' : undefined}
              >
                {r.cells.map((cell, ci) => (
                  <td
                    // biome-ignore lint/suspicious/noArrayIndexKey: table cells are positional
                    key={ci}
                    className="px-2 py-1 whitespace-nowrap not-first:border-l not-first:border-l-border [tr:not(:first-child)>&]:border-t [tr:not(:first-child)>&]:border-t-border"
                  >
                    <RichText text={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}

/** One or two database tables, optionally inside a dashed frame such as "one transaction". */
export function TablesVisual({ visual }: { visual: VisualOf<'tables'> }) {
  const tables = visual.tables.map((t) => <DbTable key={t.name} table={t} />)
  const c = color(visual.frame?.tint)
  return (
    <div className="mx-auto flex w-full max-w-[400px] flex-col items-center">
      {visual.frame ? (
        <div
          className="flex w-full flex-col gap-2.5 rounded-xl border-2 border-dashed px-2.5 pt-1.5 pb-2.5"
          style={{ borderColor: c, background: soft(visual.frame.tint, 'var(--blue-soft)') }}
        >
          <span className="font-hand text-lg leading-tight font-medium" style={{ color: c }}>
            {visual.frame.label}
          </span>
          {tables}
        </div>
      ) : (
        <div className="flex w-full flex-col gap-3">{tables}</div>
      )}
      {visual.note && (
        <p className="mt-2.5 text-center font-hand text-lg leading-snug text-text2">
          <RichText text={visual.note} />
        </p>
      )}
    </div>
  )
}
