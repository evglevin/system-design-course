import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Check, ChevronRight, Clock, Play, RotateCcw } from 'lucide-react'
import { CourseMenu } from '~/components/CourseMenu'
import { LogoMark } from '~/components/Logo'
import { plainText, RichText } from '~/components/RichText'
import { StudyPoints } from '~/components/StudyPoints'
import { MarginSketch } from '~/components/track/MarginSketch'
import { loadOverview, requireLesson } from '~/content/route-data'
import { findUnit, kindLabel, type LessonMeta, neighbours } from '~/content/track'
import { useProgress } from '~/lib/progress'
import { seo } from '~/lib/seo'
import { absoluteUrl, lessonOgImage, SITE_NAME } from '~/lib/site'

export const Route = createFileRoute('/$unit/$lesson/')({
  loader: ({ params }) => loadOverview(params.unit, params.lesson),
  head: ({ params, loaderData }) => {
    const meta = requireLesson(params.unit, params.lesson)
    if (!loaderData) return {}
    const title = `${meta.title} – ${meta.unitTitle}`
    return seo({
      title,
      description: loaderData.description,
      path: meta.path,
      type: 'article',
      image: lessonOgImage(meta.unitSlug, meta.slug),
      imageAlt: `${meta.title}, a lesson in the ${meta.unitTitle} unit`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'LearningResource',
          name: meta.title,
          description: loaderData.description,
          url: absoluteUrl(meta.path),
          inLanguage: 'en',
          isAccessibleForFree: true,
          learningResourceType: meta.kind === 'checkpoint' ? 'Quiz' : 'Interactive lesson',
          educationalLevel: 'Intermediate',
          timeRequired: `PT${meta.minutes}M`,
          teaches: loaderData.learn.map(plainText),
          isPartOf: { '@type': 'Course', name: SITE_NAME, url: absoluteUrl('/') },
          provider: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: SITE_NAME, item: absoluteUrl('/') },
            // No unit level: units have no page of their own, and every crumb but the last needs a URL.
            { '@type': 'ListItem', position: 2, name: meta.title, item: absoluteUrl(meta.path) },
          ],
        },
      ],
    })
  },
  component: LessonOverview,
})

function LessonOverview() {
  const params = Route.useParams()
  const data = Route.useLoaderData()
  const meta = requireLesson(params.unit, params.lesson)
  const unit = findUnit(meta.unitSlug)
  const { prev, next } = neighbours(meta)
  const progress = useProgress()
  const done = Boolean(progress.completed[meta.key])

  return (
    <div className="graph-paper">
      <CourseMenu />
      <nav aria-label="Breadcrumb" className="mx-auto max-w-[1164px] pt-[var(--top)] pr-36 pl-4">
        <ol className="flex min-h-11 items-center gap-2 text-sm font-medium text-text2 sm:text-base">
          <li>
            <Link
              to="/"
              className="flex items-center gap-2 font-semibold text-text hover:text-blue"
            >
              <LogoMark size={34} /> Track
            </Link>
          </li>
          <li aria-hidden="true">
            <ChevronRight size={16} />
          </li>
          <li>
            Unit {meta.unitNumber}
            <span className="hidden sm:inline"> · {meta.unitTitle}</span>
          </li>
        </ol>
      </nav>
      <main className="mx-auto w-full max-w-[684px] px-5 pt-10 pb-16 sm:px-6 sm:pt-14">
        <article>
          <header className="bound-page lesson-cover">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-hand text-base text-text2">
              <span className="marker-label">{kindLabel(meta)}</span>
              <span className="flex items-center gap-1">
                <Clock size={15} aria-hidden="true" />
                {meta.minutes} min
              </span>
              {done && (
                <span className="flex items-center gap-1 text-green-deep">
                  <Check size={17} strokeWidth={3} aria-hidden="true" /> Done
                </span>
              )}
            </div>
            <h1 className="ink-title">{meta.title}</h1>
            <div className="unit-drawing">
              <MarginSketch slug={meta.unitSlug} />
            </div>
            <Link
              to="/$unit/$lesson/play"
              params={{ unit: meta.unitSlug, lesson: meta.slug }}
              className="paper-action"
            >
              {done ? (
                <RotateCcw size={17} aria-hidden="true" />
              ) : (
                <Play fill="currentColor" size={16} aria-hidden="true" />
              )}
              {done
                ? 'Replay lesson'
                : meta.kind === 'checkpoint'
                  ? 'Start checkpoint'
                  : 'Start lesson'}
            </Link>
          </header>

          <div className="mt-14 space-y-4 text-[17px] leading-[1.65] text-pretty">
            {data.overview.map((p) => (
              <p key={p.slice(0, 32)}>
                <RichText text={p} />
              </p>
            ))}
          </div>

          {data.learn.length > 0 && (
            <section className="mt-9">
              <h2 className="ink-subtitle mb-4">What you'll learn</h2>
              <StudyPoints points={data.learn} />
            </section>
          )}
        </article>

        <nav aria-label="More lessons" className="mt-7 grid gap-3 sm:grid-cols-2">
          {prev ? <NeighbourLink lesson={prev} dir="prev" /> : null}
          {next && <NeighbourLink lesson={next} dir="next" />}
        </nav>

        {unit && (
          <section className="mt-10" aria-labelledby="unit-lessons">
            <h2 id="unit-lessons" className="ink-subtitle">
              Unit {unit.number} · {unit.title}
            </h2>
            <p className="mt-2 font-hand text-[17px] leading-relaxed text-text2">{unit.goal}</p>
            <ol className="note-card mt-5 overflow-hidden">
              {unit.lessons.map((l) => (
                <li key={l.key} className="border-b border-border last:border-b-0">
                  <Link
                    to="/$unit/$lesson"
                    params={{ unit: l.unitSlug, lesson: l.slug }}
                    className={`flex items-center gap-3 px-4 py-3 text-[15px] hover:bg-surface-hover ${
                      l.key === meta.key ? 'bg-blue-soft font-semibold text-blue' : ''
                    }`}
                    aria-current={l.key === meta.key ? 'page' : undefined}
                  >
                    <span className="w-22 shrink-0 font-hand text-base text-text2">
                      {kindLabel(l)}
                    </span>
                    <span className="min-w-0 flex-1">{l.title}</span>
                    {progress.completed[l.key] && (
                      <Check size={16} strokeWidth={3} className="text-green" aria-label="done" />
                    )}
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}
      </main>
    </div>
  )
}

function NeighbourLink({ lesson, dir }: { lesson: LessonMeta; dir: 'prev' | 'next' }) {
  return (
    <Link
      to="/$unit/$lesson"
      params={{ unit: lesson.unitSlug, lesson: lesson.slug }}
      className={`group flex items-center gap-3 rounded-xl border-2 border-border-strong bg-surface p-4 hover:border-blue ${
        dir === 'next' ? 'sm:col-start-2' : ''
      }`}
    >
      {dir === 'prev' && (
        <ArrowLeft
          size={18}
          className="shrink-0 text-text3 group-hover:text-blue"
          aria-hidden="true"
        />
      )}
      <span className={`min-w-0 flex-1 ${dir === 'prev' ? 'text-right' : ''}`}>
        <span className="block font-hand text-base text-blue">
          {dir === 'prev' ? 'Previous' : 'Next'} · {kindLabel(lesson)}
        </span>
        <span className="mt-0.5 block text-[15px] font-medium group-hover:text-blue">
          {lesson.title}
        </span>
      </span>
      {dir === 'next' && (
        <ArrowRight
          size={18}
          className="shrink-0 text-text3 group-hover:text-blue"
          aria-hidden="true"
        />
      )}
    </Link>
  )
}
