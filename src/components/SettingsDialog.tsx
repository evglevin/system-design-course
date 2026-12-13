import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { resetProgress } from '~/lib/progress'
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
          <p className="mb-3 text-[15px] text-text2">
            Your progress is saved on this device only. To continue on another device, copy your
            progress code here and enter it there.
          </p>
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
      </div>
    </dialog>
  )
}
