import { createFileRoute } from '@tanstack/react-router'
import { NotFound } from '~/components/NotFound'
import { NOT_FOUND_META } from '~/lib/seo'

/**
 * Prerendered to 404.html, which the host serves (with a 404 status) for any unknown path. The client hydrates it
 * there as the root not-found view, which renders the same tree and head (see RootNotFound and NOT_FOUND_META).
 */
export const Route = createFileRoute('/404')({
  head: () => ({ meta: NOT_FOUND_META }),
  component: NotFound,
})
