/**
 * Writes sitemap.xml and robots.txt into the build output.
 * The sitemap lists only indexable pages: the track map and each lesson overview.
 * Lesson players (/play) are `noindex` and stay out of it, but robots.txt does not
 * block them, so crawlers can still see their noindex tag.
 *
 * Run after `vite build`: node scripts/seo-files.ts
 */
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import track from '../content/track.json' with { type: 'json' }

const OUT_DIR = join(import.meta.dirname, '..', 'dist', 'client')
const SITE_URL = (process.env.VITE_SITE_URL ?? 'https://systemdesign.evgenylevin.com').replace(
  /\/$/,
  '',
)

const paths = [
  '/',
  ...track.units.flatMap((unit) => unit.lessons.map((lesson) => `/${unit.slug}/${lesson.slug}`)),
]

const urls = paths.map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`).join('\n')

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`

const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`

writeFileSync(join(OUT_DIR, 'sitemap.xml'), sitemap)
writeFileSync(join(OUT_DIR, 'robots.txt'), robots)
console.log(`seo-files: sitemap.xml (${paths.length} URLs) and robots.txt written`)
