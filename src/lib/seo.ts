import { absoluteUrl, SITE_NAME, SITE_OG_IMAGE } from './site'

/**
 * Head tags of the not-found page. The /404 route (prerendered to 404.html) and the root route, whenever a match is
 * not found, both emit them last, so the static 404.html head matches what the client renders at any unknown URL.
 */
export const NOT_FOUND_META = [
  { title: `Page not found · ${SITE_NAME}` },
  { name: 'robots', content: 'noindex' },
]

interface SeoInput {
  title: string
  description: string
  path: string
  /** Path of the 1200x630 preview image, relative to the site root. */
  image?: string
  imageAlt?: string
  type?: 'website' | 'article'
  /** `noindex, follow` for pages that should not appear in search (e.g. the player). */
  noindex?: boolean
  jsonLd?: Record<string, unknown>[]
}

/**
 * Builds the <head> for a route: title, description, canonical, Open Graph, Twitter, JSON-LD.
 * Pages that are noindex get no canonical, so the two signals never conflict.
 */
export function seo(input: SeoInput) {
  const url = absoluteUrl(input.path)
  const image = absoluteUrl(input.image ?? SITE_OG_IMAGE)
  const fullTitle = input.title === SITE_NAME ? SITE_NAME : `${input.title} · ${SITE_NAME}`

  const meta = [
    { title: fullTitle },
    { name: 'description', content: input.description },
    input.noindex ? { name: 'robots', content: 'noindex, follow' } : undefined,
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:type', content: input.type ?? 'website' },
    { property: 'og:title', content: input.title },
    { property: 'og:description', content: input.description },
    { property: 'og:url', content: url },
    { property: 'og:image', content: image },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: input.imageAlt ?? input.title },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: input.title },
    { name: 'twitter:description', content: input.description },
    { name: 'twitter:image', content: image },
  ].filter((m) => m !== undefined)

  const links = input.noindex ? [] : [{ rel: 'canonical', href: url }]

  const scripts = (input.jsonLd ?? []).map((data) => ({
    type: 'application/ld+json',
    children: JSON.stringify(data).replace(/</g, '\\u003c'),
  }))

  return { meta, links, scripts }
}
