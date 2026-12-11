import { createFileRoute } from '@tanstack/react-router'
import { NotFound } from '~/components/NotFound'
import { SITE_NAME } from '~/lib/site'

/**
 * Prerendered to 404.html, which the host serves (with a 404 status) for any unknown path.
 */
export const Route = createFileRoute('/404')({
  head: () => ({
    meta: [{ title: `Page not found · ${SITE_NAME}` }, { name: 'robots', content: 'noindex' }],
  }),
  component: NotFound,
})
