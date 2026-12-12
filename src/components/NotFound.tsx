import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { CourseMenu } from './CourseMenu'
import { LogoMark } from './Logo'

export function NotFound() {
  return (
    <div className="graph-paper grid place-items-center px-6 py-24">
      <CourseMenu />
      <main className="bound-page flex w-full max-w-[500px] flex-col items-center text-center">
        <LogoMark size={76} />
        <p className="marker-label mt-3">404</p>
        <h1 className="ink-title mt-3">This page doesn't exist</h1>
        <p className="mt-3 max-w-xs text-pretty text-text2">
          The lesson may have moved. Every lesson is on the track map.
        </p>
        <Link to="/" className="paper-action mt-6 mb-2">
          <ArrowLeft size={18} aria-hidden="true" /> Go to the track
        </Link>
      </main>
    </div>
  )
}
