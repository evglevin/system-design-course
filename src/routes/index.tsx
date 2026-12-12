import { createFileRoute } from '@tanstack/react-router'
import { TrackMap } from '~/components/track/TrackMap'
import { lessons, units } from '~/content/track'
import { seo } from '~/lib/seo'
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from '~/lib/site'
import trackCss from '~/styles/track.css?url'

export const Route = createFileRoute('/')({
  head: () => {
    const metadata = seo({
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
    })
    return { ...metadata, links: [...metadata.links, { rel: 'stylesheet', href: trackCss }] }
  },
  component: TrackMap,
})
