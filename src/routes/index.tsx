import { createFileRoute } from '@tanstack/react-router'
import { CourseMenu } from '~/components/CourseMenu'
import { TrackMap } from '~/components/track/TrackMap'
import { lessons, trackInfo, units } from '~/content/track'
import { seo } from '~/lib/seo'
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from '~/lib/site'

export const Route = createFileRoute('/')({
  head: () =>
    seo({
      title: SITE_NAME,
      description: SITE_DESCRIPTION,
      path: '/',
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE_NAME,
          url: absoluteUrl('/'),
        },
        {
          '@context': 'https://schema.org',
          '@type': 'Course',
          name: SITE_NAME,
          description: SITE_DESCRIPTION,
          url: absoluteUrl('/'),
          inLanguage: 'en',
          isAccessibleForFree: true,
          educationalLevel: 'Intermediate',
          teaches: units.map((u) => u.title),
          provider: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
          hasCourseInstance: {
            '@type': 'CourseInstance',
            courseMode: 'online',
            courseWorkload: `PT${lessons.reduce((m, l) => m + l.minutes, 0)}M`,
          },
          offers: { '@type': 'Offer', category: 'Free', price: 0, priceCurrency: 'USD' },
          syllabusSections: units.map((u) => ({
            '@type': 'Syllabus',
            name: u.title,
            description: u.goal,
          })),
        },
      ],
    }),
  component: TrackPage,
})

function TrackPage() {
  return (
    <div className="bg-dots min-h-dvh">
      <CourseMenu />
      <main className="mx-auto w-full max-w-[592px] px-4 pt-6 pb-16 sm:pt-9">
        <div className="mb-7 flex flex-col items-start gap-4">
          <div>
            <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.5px] sm:text-[32px]">
              Learn system design, one short lesson at a time
            </h1>
            <p className="mt-2 text-[16px] leading-relaxed text-text2">
              {lessons.length} short, interactive lessons across {units.length} units. Follow{' '}
              {trackInfo.company}, a growing food delivery app, from its first cache to its first
              cross-region outage.
            </p>
          </div>
        </div>
        <TrackMap />
      </main>
    </div>
  )
}
