import { Link } from '@tanstack/react-router'
import { ArrowRight, Moon, Settings, Sun } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { lessons } from '~/content/track'
import { useProgress } from '~/lib/progress'
import { toggleTheme } from '~/lib/theme'
import { LogoMark } from './Logo'
import { ProgressRing } from './ProgressRing'
import { SettingsDialog } from './SettingsDialog'

const flatIcon =
  'flex size-10 shrink-0 items-center justify-center rounded-lg text-text2 transition-colors hover:bg-bg hover:text-text'

/**
 * The site's only chrome: a progress chip pinned to the top-right corner that opens a small card
 * with the brand (link home), theme and settings, and the lesson to do next. Replaces the header.
 * Renders a spacer so page content starts clear of the chip on phones.
 */
export function CourseMenu() {
  const progress = useProgress()
  const [open, setOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const cardId = useId()

  const total = lessons.length
  const done = lessons.filter((l) => progress.completed[l.key]).length
  const nextUp = lessons.find((l) => !progress.completed[l.key])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      triggerRef.current?.focus()
    }
    // Tabbing out of the menu closes it, as a click outside does.
    const onFocusOut = (e: FocusEvent) => {
      if (!rootRef.current?.contains(e.relatedTarget as Node | null)) setOpen(false)
    }
    const root = rootRef.current
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    root?.addEventListener('focusout', onFocusOut)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
      root?.removeEventListener('focusout', onFocusOut)
    }
  }, [open])

  const close = () => setOpen(false)
  const count = (
    <>
      {done}
      <span className="text-text3">/{total}</span>
    </>
  )

  return (
    <>
      <div
        ref={rootRef}
        className="fixed top-[max(12px,env(safe-area-inset-top))] right-[max(12px,calc((100vw-1180px)/2+24px))] z-30"
      >
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={cardId}
          aria-label={`Menu, ${done} of ${total} lessons done`}
          className={`flex h-11 items-center gap-2 rounded-xl border-2 bg-surface pr-3 pl-2.5 font-mono text-[13px] font-semibold transition-[transform,box-shadow,border-color,color] active:translate-y-[3px] active:shadow-none ${
            open
              ? 'border-blue text-blue shadow-[0_3px_0_var(--blue)]'
              : 'border-border-strong shadow-[0_3px_0_var(--border-strong)] hover:border-blue hover:text-blue'
          }`}
        >
          <ProgressRing value={done / total} size={20} />
          <span aria-hidden="true">{count}</span>
        </button>

        {open && (
          <div
            id={cardId}
            // Focusable, so a click on plain text inside moves focus here instead of to the body,
            // which the focusout handler above would read as leaving the menu.
            tabIndex={-1}
            className="animate-pop-in absolute top-[calc(100%+10px)] right-0 w-[min(340px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-border bg-surface text-text shadow-[var(--shadow-pop)] focus:outline-none"
          >
            <div className="flex items-center gap-1 border-b border-border py-2 pr-2 pl-4">
              <Link to="/" onClick={close} className="flex min-w-0 flex-1 items-center gap-2.5">
                <LogoMark size={28} />
                <span className="truncate text-[15px] font-semibold tracking-[-0.2px]">
                  System Design Course
                </span>
              </Link>
              <button
                type="button"
                onClick={toggleTheme}
                className={flatIcon}
                aria-label="Toggle dark theme"
                title="Toggle dark theme"
              >
                {/* Both icons render and CSS picks one, so prerendered HTML is right for either theme. */}
                <Moon size={20} strokeWidth={1.75} className="dark:hidden" aria-hidden="true" />
                <Sun
                  size={20}
                  strokeWidth={1.75}
                  className="hidden dark:block"
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                onClick={() => {
                  close()
                  setSettingsOpen(true)
                }}
                className={flatIcon}
                aria-label="Settings"
                title="Settings"
              >
                <Settings size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <div className="px-4 py-4">
              <p className="mono-label text-blue">Your progress</p>
              <div className="mt-2.5 flex items-baseline justify-between">
                <p className="font-mono text-[22px] leading-none font-semibold">{count}</p>
                <p className="text-[14px] text-text2">lessons done</p>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-blue"
                  style={{ width: `${(done / total) * 100}%` }}
                />
              </div>
              {nextUp && (
                <Link
                  to="/$unit/$lesson"
                  params={{ unit: nextUp.unitSlug, lesson: nextUp.slug }}
                  onClick={close}
                  className="mt-4 flex items-center gap-3 rounded-xl bg-accent px-4 py-2.5 text-on-accent shadow-[0_4px_0_var(--accent-deep)] transition-transform active:translate-y-[3px] active:shadow-none"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-[10px] font-semibold tracking-[0.06em] uppercase opacity-80">
                      {done === 0 ? 'Start here' : 'Up next'}
                    </span>
                    <span className="block truncate text-[15px] font-semibold">{nextUp.title}</span>
                  </span>
                  <ArrowRight size={18} className="shrink-0" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="h-12 sm:h-4" aria-hidden="true" />
      <SettingsDialog
        open={settingsOpen}
        onClose={() => {
          setSettingsOpen(false)
          // The settings button lived in the card, which is gone now; hand focus back to the chip.
          triggerRef.current?.focus()
        }}
      />
    </>
  )
}
