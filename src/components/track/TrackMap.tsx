import { Link } from '@tanstack/react-router'
import { Check, Trophy } from 'lucide-react'
import { type CSSProperties, Fragment, useEffect, useRef, useState } from 'react'
import { Icon } from '~/components/icons'
import { ProgressRing } from '~/components/ProgressRing'
import { kindLabel, type LessonMeta, lessons, type UnitMeta, units } from '~/content/track'
import { type ProgressState, useProgress } from '~/lib/progress'

type NodeState = 'done' | 'current' | 'open'

/** Horizontal zigzag, repeated per unit: centre, right, centre, left. */
const OFFSETS = [0, 1, 0, -1] as const
const NODE = 64
const GAP = 64
/** Distance between columns. Shrinks on narrow screens so labels still fit. */
const STEP = 'clamp(64px, 24vw, 146px)'

function x(offset: number) {
  return `calc(50% + ${offset} * ${STEP})`
}

function stateOf(lesson: LessonMeta, progress: ProgressState, current?: LessonMeta): NodeState {
  if (progress.completed[lesson.key]) return 'done'
  if (current && lesson.key === current.key) return 'current'
  return 'open'
}

export function TrackMap() {
  const progress = useProgress()
  const current = lessons.find((l) => !progress.completed[l.key])
  /** `undefined` follows the current lesson; `null` means the user closed the card. */
  const [selected, setSelected] = useState<string | null | undefined>(undefined)
  const selectedKey = selected === undefined ? current?.key : selected
  const scrolled = useRef(false)

  useEffect(() => {
    if (scrolled.current || !current || current.number === 1) return
    scrolled.current = true
    document
      .getElementById(`node-${current.key}`)
      ?.scrollIntoView({ block: 'center', behavior: 'instant' as ScrollBehavior })
  }, [current])

  return (
    <div className="flex flex-col gap-10 pb-10">
      {units.map((unit) => (
        <UnitSection
          key={unit.slug}
          unit={unit}
          progress={progress}
          current={current}
          selectedKey={selectedKey ?? undefined}
          onSelect={(key) => setSelected(key === selectedKey ? null : key)}
        />
      ))}
    </div>
  )
}

type UnitState = 'done' | 'active' | 'upcoming'

const unitStyle: Record<
  UnitState,
  {
    shell: string
    label: string
    mins: string
    ringTrack: string
    ringFill: string
    ringCount: string
    ringTotal: string
  }
> = {
  done: {
    shell: 'border-green-solid shadow-[0_4px_0_var(--green-solid)]',
    label: 'text-green',
    mins: 'text-text3',
    ringTrack: 'var(--green-light)',
    ringFill: 'var(--green)',
    ringCount: 'text-green',
    ringTotal: 'text-text3',
  },
  active: {
    shell: 'border-blue shadow-[0_4px_0_var(--blue)]',
    label: 'text-blue',
    mins: 'text-text3',
    ringTrack: 'var(--blue-light)',
    ringFill: 'var(--blue)',
    ringCount: 'text-text',
    ringTotal: 'text-text3',
  },
  upcoming: {
    shell: 'border-border-strong shadow-[0_4px_0_var(--border-strong)]',
    label: 'text-text3',
    mins: 'text-text3/80',
    ringTrack: 'var(--border)',
    ringFill: 'var(--border-strong)',
    ringCount: 'text-text3',
    ringTotal: 'text-text3/70',
  },
}

function UnitHeader({ unit, state, done }: { unit: UnitMeta; state: UnitState; done: number }) {
  const total = unit.lessons.length
  const mins = unit.lessons.reduce((sum, l) => sum + l.minutes, 0)
  const s = unitStyle[state]

  return (
    <div
      className={`rounded-2xl border-2 bg-surface px-5 py-4.5 text-text sm:px-6 sm:py-5 ${s.shell}`}
    >
      <div className="flex items-center gap-4 sm:gap-5">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] font-semibold tracking-[0.08em] uppercase">
            <span className={s.label}>Unit {String(unit.number).padStart(2, '0')}</span>
            <span className={s.mins}> · ~{mins} min</span>
          </p>
          <h2
            id={`unit-${unit.slug}`}
            className="mt-1 text-[22px] leading-tight font-semibold tracking-[-0.35px] sm:text-[24px]"
          >
            {unit.title}
          </h2>
          <p className="mt-1.5 text-[14px] leading-[1.45] text-text2">{unit.goal}</p>
        </div>

        <div
          role="img"
          className="relative flex size-[54px] shrink-0 items-center justify-center"
          aria-label={`${done} of ${total} lessons done`}
        >
          <ProgressRing
            value={total > 0 ? done / total : 0}
            size={54}
            stroke={4}
            track={s.ringTrack}
            fill={s.ringFill}
          />
          <span className="absolute inset-0 flex items-center justify-center font-mono text-[12px] font-semibold tabular-nums">
            {state === 'done' ? (
              <Check size={20} strokeWidth={3} className="text-green" aria-hidden="true" />
            ) : (
              <>
                <span className={s.ringCount}>{done}</span>
                <span className={s.ringTotal}>/{total}</span>
              </>
            )}
          </span>
        </div>
      </div>
    </div>
  )
}

function UnitSection({
  unit,
  progress,
  current,
  selectedKey,
  onSelect,
}: {
  unit: UnitMeta
  progress: ProgressState
  current?: LessonMeta
  selectedKey?: string
  onSelect: (key: string) => void
}) {
  const done = unit.lessons.filter((l) => progress.completed[l.key]).length
  const unitState: UnitState =
    done === unit.lessons.length
      ? 'done'
      : current?.unitSlug === unit.slug || done > 0
        ? 'active'
        : 'upcoming'

  return (
    <section aria-labelledby={`unit-${unit.slug}`}>
      <UnitHeader unit={unit} state={unitState} done={done} />

      <ol className="relative mt-8" aria-label={`${unit.title} lessons`}>
        {unit.lessons.map((lesson, i) => {
          const next = unit.lessons[i + 1]
          const off = OFFSETS[i % 4] ?? 0
          const nextOff = OFFSETS[(i + 1) % 4] ?? 0
          const state = stateOf(lesson, progress, current)
          const nextState = next ? stateOf(next, progress, current) : undefined
          const line: LineStyle =
            state === 'done' && nextState === 'done'
              ? 'done'
              : state === 'done' && nextState === 'current'
                ? 'active'
                : 'todo'
          const open = selectedKey === lesson.key
          return (
            <Fragment key={lesson.key}>
              <li className="relative" style={{ height: NODE }}>
                <TrackNode
                  lesson={lesson}
                  offset={off}
                  state={state}
                  open={open}
                  onSelect={onSelect}
                />
              </li>
              {open && (
                <li className="relative">
                  <Stub offset={off} height={14} style={line} />
                  <LessonCard lesson={lesson} done={state === 'done'} />
                  {next && <Stub offset={nextOff} height={22} style={line} />}
                </li>
              )}
              {next && !open && (
                <li aria-hidden="true" className="relative" style={{ height: GAP }}>
                  <Elbow from={off} to={nextOff} style={line} />
                </li>
              )}
              {next && open && <li aria-hidden="true" className="h-0" />}
            </Fragment>
          )
        })}
      </ol>
    </section>
  )
}

type LineStyle = 'done' | 'active' | 'todo'
const lineColor: Record<LineStyle, string> = {
  done: 'var(--green)',
  active: 'var(--blue)',
  todo: 'var(--border-strong)',
}

function lineCss(style: LineStyle, side: 'left' | 'top'): CSSProperties {
  return {
    [side === 'left' ? 'borderLeft' : 'borderTop']:
      `3px ${style === 'done' ? 'solid' : 'dashed'} ${lineColor[style]}`,
  }
}

function Elbow({ from, to, style }: { from: number; to: number; style: LineStyle }) {
  const mid = 28
  const lo = Math.min(from, to)
  const span = Math.abs(to - from)
  return (
    <div className="pointer-events-none absolute inset-0">
      <div
        className="absolute top-0"
        style={{ left: x(from), marginLeft: -1.5, height: mid + 1.5, ...lineCss(style, 'left') }}
      />
      {span > 0 && (
        <div
          className="absolute"
          style={{
            top: mid - 1.5,
            left: x(lo),
            marginLeft: -1.5,
            width: `calc(${span} * ${STEP} + 3px)`,
            ...lineCss(style, 'top'),
          }}
        />
      )}
      <div
        className="absolute bottom-0"
        style={{ left: x(to), marginLeft: -1.5, top: mid - 1.5, ...lineCss(style, 'left') }}
      />
    </div>
  )
}

function Stub({ offset, height, style }: { offset: number; height: number; style: LineStyle }) {
  return (
    <div aria-hidden="true" className="relative" style={{ height }}>
      <div
        className="absolute inset-y-0"
        style={{ left: x(offset), marginLeft: -1.5, ...lineCss(style, 'left') }}
      />
    </div>
  )
}

const tile: Record<NodeState, string> = {
  done: 'bg-green-solid border-green-solid text-white shadow-[0_4px_0_var(--green-solid-deep)]',
  current: 'bg-accent border-accent text-white shadow-[0_4px_0_var(--accent-deep)]',
  open: 'bg-surface border-border-strong text-text2 shadow-[0_4px_0_var(--border-strong)] hover:text-blue hover:border-blue',
}

function TrackNode({
  lesson,
  offset,
  state,
  open,
  onSelect,
}: {
  lesson: LessonMeta
  offset: number
  state: NodeState
  open: boolean
  onSelect: (key: string) => void
}) {
  const labelLeft = offset > 0
  const stateText = state === 'done' ? 'done' : state === 'current' ? 'up next' : 'not started'
  return (
    <div className="absolute top-0" style={{ left: x(offset), marginLeft: -NODE / 2, width: NODE }}>
      {state === 'current' && (open || !labelLeft) && (
        <span
          className="absolute top-1/2 right-full mr-3 flex -translate-y-1/2 items-center"
          aria-hidden="true"
        >
          <span className="rounded-md bg-accent px-2.5 py-1.5 font-mono text-[12px] font-bold tracking-[0.04em] text-white">
            START
          </span>
          <span className="size-0 border-y-[6px] border-l-[7px] border-y-transparent border-l-blue" />
        </span>
      )}
      <button
        id={`node-${lesson.key}`}
        type="button"
        onClick={() => onSelect(lesson.key)}
        aria-expanded={open}
        aria-label={`${kindLabel(lesson)}, ${lesson.title}, ${stateText}`}
        className={`relative flex size-16 scroll-mt-24 items-center justify-center rounded-[18px] border-2 transition-[transform,box-shadow,color,border-color] active:translate-y-[3px] active:shadow-none ${tile[state]}`}
      >
        <Icon name={lesson.icon} size={30} strokeWidth={1.6} />
        {state === 'done' && (
          <span className="absolute -top-2 -right-2 flex size-[22px] items-center justify-center rounded-full border-2 border-bg bg-green-solid text-white">
            <Check size={12} strokeWidth={3.5} />
          </span>
        )}
        {lesson.kind === 'checkpoint' && state !== 'done' && (
          <span className="absolute -top-2 -right-2 flex size-[22px] items-center justify-center rounded-full border-2 border-bg bg-orange-solid text-white">
            <Trophy size={11} strokeWidth={2.5} />
          </span>
        )}
      </button>
      <div
        className={`absolute top-1/2 w-[min(210px,calc(50vw-64px))] -translate-y-1/2 ${
          labelLeft ? 'right-full mr-4 text-right' : 'left-full ml-4'
        } ${open ? 'hidden' : ''}`}
      >
        <p
          className={`font-mono text-[11px] font-semibold tracking-[0.08em] uppercase ${
            state === 'done' ? 'text-green' : state === 'current' ? 'text-blue' : 'text-text3'
          }`}
        >
          {kindLabel(lesson)}
        </p>
        <Link
          to="/$unit/$lesson"
          params={{ unit: lesson.unitSlug, lesson: lesson.slug }}
          className="mt-0.5 block text-[14px] leading-snug text-text hover:text-blue hover:underline"
        >
          {lesson.title}
        </Link>
      </div>
    </div>
  )
}

function LessonCard({ lesson, done }: { lesson: LessonMeta; done: boolean }) {
  return (
    <div className="animate-pop-in relative z-10 mx-auto w-[min(354px,100%)] rounded-2xl bg-accent p-5 text-white shadow-[0_6px_0_var(--accent-deep)]">
      <p className="font-mono text-[11px] font-semibold tracking-[0.08em] text-white/95 uppercase">
        {kindLabel(lesson)}
      </p>
      <h3 className="mt-1.5 text-[22px] leading-tight font-semibold tracking-[-0.3px]">
        <Link
          to="/$unit/$lesson"
          params={{ unit: lesson.unitSlug, lesson: lesson.slug }}
          className="hover:underline"
        >
          {lesson.title}
        </Link>
      </h3>
      <p className="mt-1.5 text-[15px] text-white/95">~{lesson.minutes} min</p>
      <Link
        to="/$unit/$lesson/play"
        params={{ unit: lesson.unitSlug, lesson: lesson.slug }}
        className="mt-4 flex h-[52px] items-center justify-center rounded-xl bg-white text-[17px] font-semibold text-[#2563eb] shadow-[0_4px_0_#c7d7fb] transition-transform active:translate-y-[3px] active:shadow-none"
      >
        {done ? 'Replay lesson' : 'Start lesson'}
      </Link>
    </div>
  )
}
