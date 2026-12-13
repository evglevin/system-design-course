import { Link } from '@tanstack/react-router'
import { Check, Clock3, LocateFixed, Play } from 'lucide-react'
import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { CourseMenu } from '~/components/CourseMenu'
import { Icon } from '~/components/icons'
import { LogoMark } from '~/components/Logo'
import { type LessonMeta, lessons, type UnitMeta, units } from '~/content/track'
import { useProgress } from '~/lib/progress'
import { MarginSketch } from './MarginSketch'

// Each step is one row lower. Vary only the horizontal position, even on narrow screens.
const bends = [-1, -2, -1, 1, 2, 1]
function position(index: number) {
  return bends[index % bends.length] ?? -1
}

export function TrackMap() {
  const { completed } = useProgress()
  const current = lessons.find((lesson) => !completed.has(lesson.id))
  const sections = units.map((unit) => ({
    unit,
    count: unit.lessons.filter((lesson) => completed.has(lesson.id)).length,
  }))
  // undefined follows saved progress. null means the learner closed the controls.
  const [picked, setPicked] = useState<string | null>()
  const open = picked === undefined ? current?.key : picked
  const resumed = useRef(false)

  useEffect(() => {
    if (resumed.current || !current || current.number === 1 || location.hash) return
    resumed.current = true
    document.getElementById(`node-${current.key}`)?.scrollIntoView({ block: 'center' })
  }, [current])

  function jump(id: string) {
    const target = document.getElementById(id)
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ block: 'start' })
  }

  return (
    <div className="notebook graph-paper">
      <header className="notebook-header">
        <h1>
          <LogoMark size={52} />
          <span className="course-wordmark">
            System{' '}
            <span>
              Design <span>Course</span>
            </span>
          </span>
        </h1>
      </header>
      <CourseMenu
        renderUnits={(close) => (
          <nav id="unit-menu" aria-label="Jump to unit">
            <div className="unit-menu-heading">
              <strong>Units</strong>
              {current && (
                <button
                  className="resume"
                  type="button"
                  onClick={() => {
                    close()
                    setPicked(undefined)
                    jump(`node-${current.key}`)
                  }}
                >
                  <LocateFixed aria-hidden="true" size={16} />
                  Back to my lesson
                </button>
              )}
            </div>
            {sections.map(({ unit, count }) => {
              const finished = count === unit.lessons.length
              return (
                <button
                  type="button"
                  key={unit.slug}
                  data-done={finished}
                  aria-current={current?.unitSlug === unit.slug ? 'step' : undefined}
                  onClick={() => {
                    close()
                    jump(`unit-${unit.slug}`)
                  }}
                >
                  <b>{unit.number}</b>
                  {unit.title}
                  <span>
                    {finished && <Check aria-hidden="true" size={15} strokeWidth={3} />}
                    {count}/{unit.lessons.length}
                    {finished && <span className="sr-only">, completed</span>}
                  </span>
                </button>
              )
            })}
          </nav>
        )}
      />
      <main>
        {sections.map(({ unit, count }) => (
          <section key={unit.slug} aria-labelledby={`unit-${unit.slug}`}>
            <header className="unit-heading">
              <UnitNote unit={unit} count={count} />
              {unit.number > 1 && <Arrow from={0} to={position(0)} />}
            </header>
            <ol aria-label={`${unit.title} lessons`}>
              {unit.lessons.map((lesson, i) => {
                const last = i === unit.lessons.length - 1
                const x = position(i)
                const next = last ? 0 : position(i + 1)
                return (
                  <Step
                    key={lesson.key}
                    lesson={lesson}
                    current={current === lesson}
                    done={completed.has(lesson.id)}
                    open={open === lesson.key}
                    onToggle={() => setPicked(open === lesson.key ? null : lesson.key)}
                    x={x}
                    next={next}
                  />
                )
              })}
            </ol>
          </section>
        ))}
      </main>
    </div>
  )
}

function UnitNote({ unit, count }: { unit: UnitMeta; count: number }) {
  return (
    <div className="unit-note bound-page">
      <div className="unit-drawing">
        <MarginSketch slug={unit.slug} />
      </div>
      <div className="unit-note-title">
        <span className="marker-label">
          Unit {unit.number} of {units.length}
        </span>
        <h2 tabIndex={-1} id={`unit-${unit.slug}`}>
          {unit.title}
        </h2>
      </div>
      <p>{unit.goal}</p>
      <div className="unit-note-footer">
        {count} of {unit.lessons.length} lessons done
      </div>
    </div>
  )
}

function Step({
  lesson,
  done,
  current,
  open,
  onToggle,
  x,
  next,
}: {
  lesson: LessonMeta
  done: boolean
  current: boolean
  open: boolean
  onToggle: () => void
  x: number
  next: number
}) {
  const params = { unit: lesson.unitSlug, lesson: lesson.slug }
  const status = done ? 'completed' : current ? 'up next' : 'not started'
  const style = { '--x': x } as CSSProperties
  return (
    <li
      style={style}
      className={x > 0 ? 'label-left' : undefined}
      data-done={done}
      data-kind={lesson.kind}
    >
      <button
        id={`node-${lesson.key}`}
        className="sticker"
        type="button"
        aria-expanded={open}
        aria-current={current ? 'step' : undefined}
        aria-label={`Lesson ${lesson.number}, ${lesson.title}, ${status}`}
        onClick={onToggle}
      >
        <Icon
          name={lesson.kind === 'checkpoint' ? 'trophy' : lesson.icon}
          size={40}
          strokeWidth={2}
        />
        {done && (
          <b>
            <Check size={18} strokeWidth={3} aria-hidden="true" />
          </b>
        )}
      </button>
      {current && (
        <span className="here" aria-hidden="true">
          You’re here
        </span>
      )}
      <div className="lesson-note">
        <div className="lesson-meta">
          Lesson {lesson.number}
          {open && (
            <span>
              <Clock3 size={14} aria-hidden="true" />
              {lesson.minutes} min
            </span>
          )}
        </div>
        <h3>
          <Link to="/$unit/$lesson" params={params}>
            {lesson.title}
          </Link>
        </h3>
        {open && (
          <Link className="start-lesson paper-action" to="/$unit/$lesson/play" params={params}>
            <Play size={15} strokeWidth={2.8} fill="currentColor" aria-hidden="true" />
            {done ? 'Replay lesson' : 'Start lesson'}
          </Link>
        )}
      </div>
      {lesson.number < lessons.length && <Arrow from={x} to={next} />}
    </li>
  )
}

const DASH = 7
const GAP = 8

function Arrow({ from, to }: { from: number; to: number }) {
  const path = useRef<SVGPathElement>(null)

  // Stretch the dashes slightly so the curve starts and ends on a whole dash, never a stray dot.
  useEffect(() => {
    const line = path.current
    const svg = line?.ownerSVGElement
    if (!line || !svg) return
    const fit = () => {
      const { width, height } = svg.getBoundingClientRect()
      const total = line.getTotalLength()
      let length = 0
      let last = line.getPointAtLength(0)
      for (let i = 1; i <= 40; i++) {
        const point = line.getPointAtLength((total * i) / 40)
        length += Math.hypot(
          ((point.x - last.x) * width) / 100,
          ((point.y - last.y) * height) / 100,
        )
        last = point
      }
      const dashes = Math.max(1, Math.round((length + GAP) / (DASH + GAP)))
      const scale = (length + GAP) / (dashes * (DASH + GAP))
      svg.style.setProperty('--dash', `${DASH * scale}px ${GAP * scale}px`)
    }
    const observer = new ResizeObserver(fit)
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      className="pencil-line"
      data-reverse={to < from}
      aria-hidden="true"
      style={{ width: `calc(${Math.abs(to - from)} * var(--step))` }}
    >
      {/* Drawn from the arrowhead back to the start, ending in a short straight drop into the head. */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path
          ref={path}
          d="M100 100 L100 78 C100 30 0 62 0 0"
          fill="none"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  )
}
