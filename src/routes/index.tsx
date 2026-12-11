import { createFileRoute } from '@tanstack/react-router'
import { CourseMenu } from '~/components/CourseMenu'
import { TrackMap } from '~/components/track/TrackMap'
import { lessons, units } from '~/content/track'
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
        <h1 className="mb-12 text-[34px] leading-[1.1] font-bold tracking-[-0.8px] text-balance sm:text-[44px] sm:mb-16 sm:tracking-[-1.2px]">
          Learn system design in short, hands-on lessons
        </h1>
        <TrackMap />
      </main>
    </div>
  )
}
