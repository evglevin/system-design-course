/** Canonical origin. Set SITE_URL in the environment to override (e.g. a preview domain). */
export const SITE_URL = (
  import.meta.env.VITE_SITE_URL ?? 'https://systemdesign.evgenylevin.com'
).replace(/\/$/, '')
export const SITE_NAME = 'System Design Course'
export const SITE_TAGLINE = 'Learn system design one bite-sized lesson at a time'
export const SITE_DESCRIPTION =
  'A free, interactive system design course: 57 short lessons on caching, replication, sharding, queues, storage, APIs, resilience and distributed data.'

export function absoluteUrl(path: string): string {
  if (path === '/' || path === '') return `${SITE_URL}/`
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}
