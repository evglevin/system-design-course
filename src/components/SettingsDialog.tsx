import { ExternalLink, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { resetProgress } from '~/lib/progress'
import { SITE_REPO_URL } from '~/lib/site'
import { ProgressTransfer } from './ProgressTransfer'

export function SettingsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
    if (!open) setConfirming(false)
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
      className="note-card ui-dialog m-auto w-[min(420px,calc(100vw-32px))] p-0 font-plain text-text backdrop:bg-[#14142b66] backdrop:backdrop-blur-[2px]"
      aria-labelledby="settings-title"
    >
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h2 id="settings-title" className="text-lg font-semibold">
          Settings
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="-mr-2 flex size-10 items-center justify-center rounded-lg text-text3 hover:text-text"
          aria-label="Close settings"
        >
          <X size={20} />
        </button>
      </div>
      <div className="space-y-6 px-5 py-5">
        <section>
          <h3 className="mb-2 text-base font-semibold">Progress</h3>
          <p className="mb-3 text-[15px] text-text2">Your progress is saved on this device only.</p>
          <div className="mb-6">{open && <ProgressTransfer onDone={onClose} />}</div>
          <h3 className="mb-2 text-base font-semibold">Start over</h3>
          <p className="mb-3 text-[15px] text-text2">Resetting marks every lesson as not done.</p>
          {confirming ? (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  resetProgress()
                  onClose()
                }}
                className="h-11 flex-1 rounded-xl border-2 border-ink bg-red-solid font-semibold text-on-accent"
              >
                Yes, reset
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="h-11 flex-1 rounded-xl border-2 border-border-strong font-semibold"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="h-11 w-full rounded-xl border-2 border-red font-semibold text-red hover:bg-red-light"
            >
              Reset progress
            </button>
          )}
        </section>
        <section className="border-t border-border pt-5">
          <h3 className="mb-2 text-base font-semibold">Source code</h3>
          <p className="mb-3 text-[15px] text-text2">
            The course is open source. Report a mistake or suggest a change on GitHub.
          </p>
          <a
            href={SITE_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-border-strong font-semibold hover:bg-bg"
          >
            <GitHubMark />
            View on GitHub
            <ExternalLink size={16} className="text-text3" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </section>
      </div>
    </dialog>
  )
}

function GitHubMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  )
}
