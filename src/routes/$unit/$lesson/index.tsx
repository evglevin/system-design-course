import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Check, ChevronRight, Clock, Layers, ListChecks } from 'lucide-react'
import { AppHeader } from '~/components/AppHeader'
import { Icon } from '~/components/icons'
import { plainText, RichText } from '~/components/RichText'
import { SiteFooter } from '~/components/SiteFooter'
import { loadOverview, requireLesson } from '~/content/route-data'
import { findUnit, kindLabel, type LessonMeta, neighbours } from '~/content/track'
import { useProgress } from '~/lib/progress'
import { seo } from '~/lib/seo'
import { absoluteUrl, SITE_NAME } from '~/lib/site'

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
      image: `/og/${meta.unitSlug}/${meta.slug}.png`,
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
    <div className="bg-dots min-h-dvh">
      <AppHeader />
      <main className="mx-auto w-full max-w-[680px] px-4 pt-6 pb-14 sm:pt-9">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1 text-[14px] text-text2">
            <li>
              <Link to="/" className="hover:text-blue hover:underline">
                Track
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={14} />
            </li>
            <li>
              Unit {meta.unitNumber}: {meta.unitTitle}
            </li>
          </ol>
        </nav>

        <article>
          <header className="flex items-start gap-4">
            <span
              className={`flex size-16 shrink-0 items-center justify-center rounded-[18px] border-2 text-white ${
                done
                  ? 'border-green-solid bg-green-solid shadow-[0_4px_0_var(--green-solid-deep)]'
                  : 'border-accent bg-accent shadow-[0_4px_0_var(--accent-deep)]'
              }`}
              aria-hidden="true"
            >
              <Icon name={meta.icon} size={30} strokeWidth={1.6} />
            </span>
            <div className="min-w-0">
              <p className="font-mono text-[12px] font-semibold tracking-[0.06em] text-blue uppercase">
                Unit {meta.unitNumber} · {kindLabel(meta)}
              </p>
              <h1 className="mt-1 text-[28px] leading-tight font-semibold tracking-[-0.5px] sm:text-[34px]">
                {meta.title}
              </h1>
            </div>
          </header>

          <ul className="mt-5 flex flex-wrap gap-2 text-[14px] text-text2">
            <li className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1">
              <Clock size={15} aria-hidden="true" /> ~{meta.minutes} min
            </li>
            <li className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1">
              <Layers size={15} aria-hidden="true" /> {meta.screens} screens
            </li>
            <li className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1">
              <ListChecks size={15} aria-hidden="true" /> {data.questions} questions
            </li>
            {done && (
              <li className="flex items-center gap-1.5 rounded-lg border border-green bg-green-light px-2.5 py-1 font-medium text-green">
                <Check size={15} strokeWidth={3} aria-hidden="true" /> Done
              </li>
            )}
          </ul>

          <Link
            to="/$unit/$lesson/play"
            params={{ unit: meta.unitSlug, lesson: meta.slug }}
            className="mt-6 flex h-[52px] w-full items-center justify-center rounded-xl bg-accent text-[17px] font-semibold text-on-accent shadow-[0_4px_0_var(--accent-deep)] transition-transform active:translate-y-[3px] active:shadow-none sm:w-auto sm:px-10"
          >
            {done
              ? 'Replay lesson'
              : meta.kind === 'checkpoint'
                ? 'Start checkpoint'
                : 'Start lesson'}
          </Link>

          <div className="mt-9 space-y-4 text-[17px] leading-[1.65] text-text">
            {data.overview.map((p) => (
              <p key={p.slice(0, 32)}>
                <RichText text={p} />
              </p>
            ))}
          </div>

          {data.learn.length > 0 && (
            <section className="mt-9 rounded-2xl border border-border bg-surface p-5 shadow-[var(--shadow-card)] sm:p-6">
              <h2 className="mono-label text-blue">What you'll learn</h2>
              <ol className="mt-3 divide-y divide-border">
                {data.learn.map((point, i) => (
                  <li key={point} className="flex gap-3 py-3 text-[16px] leading-snug">
                    <span className="font-mono text-[13px] font-semibold text-blue">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span>
                      <RichText text={point} />
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </article>

        <nav aria-label="More lessons" className="mt-10 grid gap-3 sm:grid-cols-2">
          {prev ? <NeighbourLink lesson={prev} dir="prev" /> : <span />}
          {next && <NeighbourLink lesson={next} dir="next" />}
        </nav>

        {unit && (
          <section className="mt-10" aria-labelledby="unit-lessons">
            <h2 id="unit-lessons" className="text-[20px] font-semibold tracking-[-0.2px]">
              In unit {unit.number}: {unit.title}
            </h2>
            <p className="mt-1 text-[15px] text-text2">{unit.goal}</p>
            <ol className="mt-4 overflow-hidden rounded-2xl border border-border bg-surface">
              {unit.lessons.map((l) => (
                <li key={l.key} className="border-b border-border last:border-b-0">
                  <Link
                    to="/$unit/$lesson"
                    params={{ unit: l.unitSlug, lesson: l.slug }}
                    className={`flex items-center gap-3 px-4 py-3 text-[15px] hover:bg-surface-hover ${
                      l.key === meta.key ? 'bg-blue-soft font-medium text-blue' : ''
                    }`}
                    aria-current={l.key === meta.key ? 'page' : undefined}
                  >
                    <span className="w-24 shrink-0 font-mono text-[11px] font-semibold tracking-[0.06em] text-text3 uppercase">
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
      <SiteFooter />
    </div>
  )
}

function NeighbourLink({ lesson, dir }: { lesson: LessonMeta; dir: 'prev' | 'next' }) {
  return (
    <Link
      to="/$unit/$lesson"
      params={{ unit: lesson.unitSlug, lesson: lesson.slug }}
      className={`group flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 hover:border-blue ${
        dir === 'next' ? 'sm:col-start-2 sm:flex-row-reverse sm:text-right' : ''
      }`}
    >
      {dir === 'prev' ? (
        <ArrowLeft
          size={18}
          className="shrink-0 text-text3 group-hover:text-blue"
          aria-hidden="true"
        />
      ) : (
        <ArrowRight
          size={18}
          className="shrink-0 text-text3 group-hover:text-blue"
          aria-hidden="true"
        />
      )}
      <span className="min-w-0">
        <span className="block font-mono text-[11px] font-semibold tracking-[0.06em] text-text3 uppercase">
          {dir === 'prev' ? 'Previous' : 'Next'} · {kindLabel(lesson)}
        </span>
        <span className="mt-0.5 block text-[15px] font-medium group-hover:text-blue">
          {lesson.title}
        </span>
      </span>
    </Link>
  )
}
