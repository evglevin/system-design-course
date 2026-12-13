import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { type ReactNode, Suspense, useEffect } from 'react'
import { NotFound } from '~/components/NotFound'
import { migrateProgress } from '~/lib/progress'
import { NOT_FOUND_META } from '~/lib/seo'
import { THEME_COLOR, themeBootScript, watchSystemTheme } from '~/lib/theme'
import appCss from '~/styles/app.css?url'

const base = import.meta.env.BASE_URL

export const Route = createRootRoute({
  head: ({ matches }) => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { name: 'theme-color', content: THEME_COLOR.light },
      { name: 'color-scheme', content: 'light dark' },
      { name: 'format-detection', content: 'telephone=no' },
      ...(matches.some((m) => m._notFound || m.status === 'notFound') ? NOT_FOUND_META : []),
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: `${base}favicon.ico`, sizes: '32x32' },
      { rel: 'icon', href: `${base}favicon.svg`, type: 'image/svg+xml' },
      { rel: 'apple-touch-icon', href: `${base}apple-touch-icon.png` },
      { rel: 'manifest', href: `${base}manifest.webmanifest` },
    ],
    scripts: [{ children: themeBootScript }],
  }),
  component: RootComponent,
  notFoundComponent: RootNotFound,
})

/**
 * 404.html is the /404 route, rendered inside the root Outlet's Suspense boundary. The same boundary here keeps
 * hydration of that file at an unknown URL free of mismatches.
 */
function RootNotFound() {
  return (
    <Suspense>
      <NotFound />
    </Suspense>
  )
}

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  )
}

function RootDocument({ children }: { children: ReactNode }) {
  useEffect(() => watchSystemTheme(), [])
  useEffect(() => migrateProgress(), [])
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <div className="status-bar-backdrop" aria-hidden="true" />
        {children}
        <Analytics />
        <SpeedInsights />
        <Scripts />
      </body>
    </html>
  )
}
