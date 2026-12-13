import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import track from './content/track.json' with { type: 'json' }
import { highlightPlugin } from './src/content/highlight.ts'

/** Every page is prerendered to static HTML. Listing them explicitly means none can be missed. */
const pages = [
  { path: '/' },
  { path: '/404' },
  ...track.units.flatMap((unit) =>
    unit.lessons.flatMap((lesson) => [
      { path: `/${unit.slug}/${lesson.slug}` },
      { path: `/${unit.slug}/${lesson.slug}/play` },
    ]),
  ),
]

export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  resolve: { tsconfigPaths: true },
  plugins: [
    highlightPlugin(),
    tailwindcss(),
    tanstackStart({
      pages,
      prerender: {
        enabled: true,
        crawlLinks: true,
        autoSubfolderIndex: false,
        failOnError: true,
      },
    }),
    viteReact(),
  ],
})
