import { Link } from '@tanstack/react-router'
import { Check } from 'lucide-react'
import { kindLabel, type LessonMeta } from '~/content/track'
import type { LessonResult } from './Player'

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function LessonDone({
  meta,
  result,
  next,
}: {
  meta: LessonMeta
  result: LessonResult
  next?: LessonMeta
}) {
  const pct = result.questions ? Math.round((result.firstTryRight / result.questions) * 100) : 100
  return (
    <div className="bg-dots flex min-h-dvh flex-col">
      <main className="animate-sheet-in mx-auto flex w-full max-w-[400px] flex-1 flex-col items-center justify-center px-4 py-10">
        <span className="flex size-16 items-center justify-center rounded-full border-[3px] border-green text-green">
          <Check size={30} strokeWidth={3} aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-[30px] font-semibold tracking-[-0.5px]">
          {meta.kind === 'checkpoint' ? 'Checkpoint done' : `${kindLabel(meta)} done`}
        </h1>
        <p className="mt-1 text-center font-mono text-[14px] text-blue">{meta.title}</p>
        <dl className="mt-7 w-full overflow-hidden rounded-lg border-[1.5px] border-blue-light bg-surface">
          <Row label={meta.kind === 'checkpoint' ? 'Score' : 'First try'}>
            {pct}% · {result.firstTryRight} of {result.questions}
          </Row>
          <Row label="Time">{formatTime(result.seconds)}</Row>
          {next && (
            <Row label="Next">
              <Link
                to="/$unit/$lesson"
                params={{ unit: next.unitSlug, lesson: next.slug }}
                className="block truncate text-text2 hover:text-blue hover:underline"
              >
                {kindLabel(next)} · {next.title}
              </Link>
            </Row>
          )}
        </dl>
      </main>
      <div className="mx-auto w-full max-w-[400px] px-4 pb-[max(16px,env(safe-area-inset-bottom))]">
        <Link
          to="/"
          className="flex h-[52px] w-full items-center justify-center rounded-xl bg-accent text-[17px] font-semibold text-on-accent hover:bg-accent-deep"
        >
          Continue
        </Link>
      </div>
    </div>
  )
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 border-b border-blue-light px-4 py-3 last:border-b-0">
      <dt className="w-20 shrink-0 font-mono text-[11px] font-semibold tracking-[0.06em] text-text3 uppercase">
        {label}
      </dt>
      <dd className="min-w-0 flex-1 text-[16px] font-medium">{children}</dd>
    </div>
  )
}
