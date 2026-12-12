import { createFileRoute, Link } from '@tanstack/react-router'
import { Check, ChevronRight, Clock, Play, RotateCcw, Trophy } from 'lucide-react'
import { CourseMenu } from '~/components/CourseMenu'
import { LogoMark } from '~/components/Logo'
import { plainText, RichText } from '~/components/RichText'
import { StudyPoints } from '~/components/StudyPoints'
import { TrailMarker } from '~/components/TrailMarker'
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
        <ol className="flex min-h-11 items-center gap-2 font-hand text-[17px] text-text2 sm:text-[19px]">
          <li>
            <Link
              to="/"
              className="flex items-center gap-2 text-text [-webkit-text-stroke:0.35px] hover:text-blue"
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
      <main className="mx-auto w-full max-w-[684px] px-5 pt-5 pb-16 sm:px-6 sm:pt-8">
        <nav aria-label="More lessons" className="lesson-pager">
          {prev ? <NeighbourLink lesson={prev} dir="prev" /> : null}
          {next && <NeighbourLink lesson={next} dir="next" />}
        </nav>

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
            <section id="learn" className="mt-9 scroll-mt-24">
              <h2 className="section-heading mb-4">What you'll learn</h2>
              <StudyPoints points={data.learn} />
            </section>
          )}
        </article>

        {unit && (
          <section className="mt-10" aria-labelledby="unit-lessons">
            <h2 id="unit-lessons" className="section-heading">
              Unit {unit.number} · {unit.title}
            </h2>
            <p className="mt-2 text-[17px] leading-[1.65] text-pretty text-text2">{unit.goal}</p>
            <ol className="pencil-trail lesson-trail mt-5">
              {unit.lessons.map((lesson) => {
                const complete = Boolean(progress.completed[lesson.key])
                return (
                  <li key={lesson.key} data-done={complete}>
                    <Link
                      to="/$unit/$lesson"
                      params={{ unit: lesson.unitSlug, lesson: lesson.slug }}
                      aria-current={lesson.key === meta.key ? 'page' : undefined}
                    >
                      <TrailMarker>
                        {lesson.kind === 'checkpoint' ? (
                          <Trophy size={18} strokeWidth={2.25} />
                        ) : (
                          <span className={lesson.number >= 10 ? 'text-[17px]' : undefined}>
                            {lesson.number}
                          </span>
                        )}
                        {complete && <Check className="trail-check" size={19} strokeWidth={3.5} />}
                      </TrailMarker>
                      <span>
                        {lesson.kind !== 'checkpoint' && (
                          <span className="sr-only">{kindLabel(lesson)}, </span>
                        )}
                        <span className="trail-title">{lesson.title}</span>
                        {complete && <span className="sr-only">, completed</span>}
                      </span>
                      <ChevronRight className="trail-chevron" size={18} aria-hidden="true" />
                    </Link>
                  </li>
                )
              })}
            </ol>
          </section>
        )}
      </main>
    </div>
  )
}

function NeighbourLink({ lesson, dir }: { lesson: LessonMeta; dir: 'prev' | 'next' }) {
  return (
    <Link to="/$unit/$lesson" params={{ unit: lesson.unitSlug, lesson: lesson.slug }} rel={dir}>
      <svg
        className="pager-arrow"
        viewBox="0 0 58 48"
        fill="none"
        stroke="#262244"
        strokeWidth="2.7"
        strokeLinejoin="round"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path
          fill="#262244"
          d="M5 19 29 18 29 8Q29 5 32 7L54 25Q56 27 53 29L31 45Q28 46 28 43L28 34 6 35Q3 35 3 32L3 22Z"
        />
        <path
          fill="currentColor"
          d="M6 15Q17 14 29 15L29 5Q29 2 32 4L54 21Q56 23 53 25L31 41Q28 42 28 39L28 31 6 32Q3 32 3 29L3 18Q3 15 6 15Z"
        />
        <path d="M9 20 33 19 33 12" stroke="white" opacity=".8" />
      </svg>
      <span>
        <span className="pager-label">
          {dir === 'prev' ? 'Previous' : 'Next'}
          {lesson.kind !== 'checkpoint' && ` · ${kindLabel(lesson)}`}
        </span>
        <span className="pager-title">{lesson.title}</span>
      </span>
    </Link>
  )
}
