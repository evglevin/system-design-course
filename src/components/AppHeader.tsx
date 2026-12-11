import { Link } from '@tanstack/react-router'
import { Settings } from 'lucide-react'
import { useState } from 'react'
import { lessons } from '~/content/track'
import { useProgress } from '~/lib/progress'
import { LogoMark } from './Logo'
import { ProgressRing } from './ProgressRing'
import { SettingsDialog } from './SettingsDialog'
import { ThemeToggle } from './ThemeToggle'

export function AppHeader() {
  const progress = useProgress()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const done = lessons.filter((l) => progress.completed[l.key]).length

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/85">
      <div className="mx-auto flex h-14 max-w-[1180px] items-center gap-3 px-4 sm:h-16 sm:px-6">
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2.5 rounded-lg"
          aria-label="System Design Course, home"
        >
          <LogoMark />
          <span className="truncate text-[16px] font-semibold tracking-[-0.2px] sm:text-[19px]">
            System Design Course
          </span>
        </Link>
        <div className="ml-auto flex items-center gap-1">
          <span
            className="flex h-8 items-center gap-1.5 rounded-lg px-1 font-mono text-[12px] font-semibold sm:border sm:border-border sm:bg-surface sm:px-2.5"
            title={`${done} of ${lessons.length} lessons done`}
          >
            <ProgressRing value={done / lessons.length} />
            {/* On phones only the ring shows, so the brand name fits; the count stays readable to screen readers. */}
            <span className="sr-only sm:not-sr-only">
              {done}
              <span className="text-text3">/{lessons.length}</span>
            </span>
            <span className="sr-only">lessons done</span>
          </span>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="flex size-10 items-center justify-center rounded-lg text-text2 transition-colors hover:bg-bg hover:text-text"
            aria-label="Settings"
          >
            <Settings size={20} strokeWidth={1.75} />
          </button>
        </div>
      </div>
      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </header>
  )
}
