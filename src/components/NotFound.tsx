import { Link } from '@tanstack/react-router'
import { CourseMenu } from './CourseMenu'

export function NotFound() {
  return (
    <div className="bg-dots min-h-dvh">
      <CourseMenu />
      <main className="mx-auto max-w-[560px] px-5 py-24 text-center">
        <p className="mono-label text-blue">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.4px]">This page doesn't exist</h1>
        <p className="mt-3 text-text2">
          The lesson may have moved. Every lesson is on the track map.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex h-12 items-center rounded-xl bg-accent px-6 font-semibold text-on-accent"
        >
          Go to the track
        </Link>
      </main>
    </div>
  )
}
