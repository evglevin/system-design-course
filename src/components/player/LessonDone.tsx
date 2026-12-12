import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'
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
    <div className="graph-paper grid place-items-center px-6 py-12">
      <main className="bound-page animate-sheet-in flex w-full max-w-[500px] flex-col items-center text-center">
        <div className="unit-drawing w-32 sm:w-40">
          <Trophy />
        </div>
        <h1 className="ink-title mt-3">{kindLabel(meta)} done!</h1>
        <p className="marker-label mt-2">{meta.title}</p>
        <dl className="my-7 flex w-full justify-center divide-x-2 divide-border">
          <div className="flex-1 px-2">
            <dt className="font-hand text-lg text-text2">
              {meta.kind === 'checkpoint' ? 'Score' : 'First try'}
            </dt>
            {/* Green is praise; a low score stays in plain ink rather than looking like a win. */}
            <dd className={`ink-subtitle mt-1 ${pct >= 70 ? 'text-green-deep' : ''}`}>{pct}%</dd>
            <dd className="mt-1 text-sm font-medium text-text2">
              {result.firstTryRight} of {result.questions}
            </dd>
          </div>
          <div className="flex-1 px-2">
            <dt className="font-hand text-lg text-text2">Time</dt>
            <dd className="ink-subtitle mt-1">{formatTime(result.seconds)}</dd>
          </div>
        </dl>
        {next ? (
          <>
            <p className="font-hand text-[17px] text-text2">
              Up next · {kindLabel(next)}
              <span className="block text-xl text-text [-webkit-text-stroke:0.35px]">
                {next.title}
              </span>
            </p>
            <Link
              to="/$unit/$lesson"
              params={{ unit: next.unitSlug, lesson: next.slug }}
              className="paper-action mt-4"
            >
              Next lesson <ArrowRight size={19} aria-hidden="true" />
            </Link>
            <Link
              to="/"
              className="mt-3 mb-1 flex min-h-11 items-center gap-1.5 font-hand text-[17px] text-text2 underline-offset-4 hover:text-blue hover:underline"
            >
              <ArrowLeft size={17} aria-hidden="true" /> Back to the track
            </Link>
          </>
        ) : (
          <Link to="/" className="paper-action mb-2">
            <ArrowLeft size={19} aria-hidden="true" /> Back to the track
          </Link>
        )}
      </main>
    </div>
  )
}

function Trophy() {
  return (
    <svg
      viewBox="0 0 170 142"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <ellipse cx="85" cy="134" rx="45" ry="5" stroke="none" fill="#302b4d25" />
      <path d="M22 30 12 23m18-6-4-10m109 76 9 10m-5-21 17 2" stroke="#7050da" strokeWidth="5" />
      <path
        d="M24 80q1 12 12 14-10 2-12 14-2-12-13-14 11-2 13-14ZM143 8q2 11 11 12-10 2-11 12-2-10-11-12 10-1 11-12Z"
        fill="#ffda60"
      />
      <g transform="rotate(-6 85 70)">
        <path d="M52 32H27Q26 69 62 70m54-38h26q0 36-35 38" strokeWidth="10" />
        <path d="M52 32H27Q26 69 62 70m54-38h26q0 36-35 38" strokeWidth="4" stroke="#ffc054" />
        <path fill="#f3ac42" d="M79 78q3 21-12 31h37Q88 98 92 78Z" />
        <path fill="#ffda60" d="M46 20Q44 87 85 87q39 0 39-67Z" />
        <path d="M55 32q0 20 7 28" stroke="#fff9cd" strokeWidth="5" />
        <path d="M85 34 91 45l13 3-10 9 1 13-11-6-12 6 3-14-10-9 13-2Z" fill="#fff5c3" />
        <path d="M46 16q38-2 77 0c6 0 7 10 0 10l-77 1c-7 0-7-11 0-11Z" fill="#ffde76" />
        <path d="M56 108q27-2 57 0l3 18q-32 2-63 0Z" fill="#b9a2ff" />
        <path d="M73 117h24" stroke="white" />
      </g>
    </svg>
  )
}
