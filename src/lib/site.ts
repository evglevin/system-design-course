/** Canonical origin. Set SITE_URL in the environment to override (e.g. a preview domain). */
export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ?? 'https://systemdesign.evgenylevin.com'
).replace(/\/$/, '')
export const SITE_NAME = 'System Design Course'
export const SITE_REPO_URL = 'https://github.com/evglevin/system-design-course'
export const SITE_DESCRIPTION =
  'A free, interactive system design course: 126 short lessons on caching, sharding, queues, storage, APIs, resilience, consistency, databases, consensus, streams, location, real-time features and media.'

export function absoluteUrl(path: string): string {
  if (path === '/' || path === '') return `${SITE_URL}/`
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

/** Social preview images (1200×630 JPEG) live in public/og/. */
export const SITE_OG_IMAGE = '/og/site.jpg'
export function lessonOgImage(unitSlug: string, lessonSlug: string): string {
  return `/og/${unitSlug}/${lessonSlug}.jpg`
}
