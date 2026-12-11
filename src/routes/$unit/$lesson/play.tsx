import { ClientOnly, createFileRoute } from '@tanstack/react-router'
import { Player, PlayerSkeleton } from '~/components/player/Player'
import { loadPlayable, requireLesson } from '~/content/route-data'
import { seo } from '~/lib/seo'
import { lessonOgImage } from '~/lib/site'

export const Route = createFileRoute('/$unit/$lesson/play')({
  loader: ({ params }) => loadPlayable(params.unit, params.lesson),
  head: ({ params, loaderData }) => {
    const meta = requireLesson(params.unit, params.lesson)
    return seo({
      title: `${meta.title} (lesson player)`,
      description: loaderData?.description ?? meta.title,
      path: `${meta.path}/play`,
      image: lessonOgImage(meta.unitSlug, meta.slug),
      noindex: true,
    })
  },
  component: PlayPage,
})

function PlayPage() {
  const params = Route.useParams()
  const data = Route.useLoaderData()
  const meta = requireLesson(params.unit, params.lesson)
  return (
    <ClientOnly fallback={<PlayerSkeleton />}>
      <Player key={meta.key} meta={meta} screens={data.screens} />
    </ClientOnly>
  )
}
