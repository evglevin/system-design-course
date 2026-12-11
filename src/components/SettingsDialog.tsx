import { Monitor, Moon, Sun, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { resetProgress } from '~/lib/progress'
import { setThemePreference, type ThemePreference, useThemePreference } from '~/lib/theme'

const themes: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
]

export function SettingsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const theme = useThemePreference()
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
      className="m-auto w-[min(420px,calc(100vw-32px))] rounded-2xl border border-border bg-surface p-0 text-text shadow-[var(--shadow-pop)] backdrop:bg-[#14142b66] backdrop:backdrop-blur-[2px]"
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
        <fieldset>
          <legend className="mono-label mb-2.5 text-blue">Theme</legend>
          <div className="grid grid-cols-3 gap-2">
            {themes.map((t) => {
              const selected = theme === t.value
              return (
                <button
                  key={t.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setThemePreference(t.value)}
                  className={`flex h-16 flex-col items-center justify-center gap-1.5 rounded-xl border text-sm font-medium transition-colors ${
                    selected
                      ? 'border-blue bg-blue-soft text-blue'
                      : 'border-border text-text2 hover:border-border-strong hover:text-text'
                  }`}
                >
                  <t.icon size={18} strokeWidth={1.75} aria-hidden="true" />
                  {t.label}
                </button>
              )
            })}
          </div>
        </fieldset>
        <section>
          <h3 className="mono-label mb-2.5 text-blue">Progress</h3>
          <p className="mb-3 text-[15px] text-text2">
            Your progress is saved in this browser only. Resetting marks every lesson as not done.
          </p>
          {confirming ? (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  resetProgress()
                  onClose()
                }}
                className="h-11 flex-1 rounded-xl bg-red-solid font-semibold text-on-accent"
              >
                Yes, reset
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="h-11 flex-1 rounded-xl border border-border-strong font-semibold"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="h-11 w-full rounded-xl border border-border-strong font-semibold text-red hover:bg-red-light"
            >
              Reset progress
            </button>
          )}
        </section>
      </div>
    </dialog>
  )
}
