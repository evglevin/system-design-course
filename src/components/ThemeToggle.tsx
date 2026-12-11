import { Moon, Sun } from 'lucide-react'
import { setThemePreference } from '~/lib/theme'

/**
 * Light/dark switch for the header. Both icons are rendered and CSS shows the right one,
 * so the prerendered HTML is correct for either theme and nothing changes on hydration.
 * “System” stays available in Settings.
 */
export function ThemeToggle() {
  const toggle = () => {
    const dark = document.documentElement.classList.contains('dark')
    setThemePreference(dark ? 'light' : 'dark')
  }
  return (
    <button
      type="button"
      onClick={toggle}
      className="flex size-10 items-center justify-center rounded-lg text-text2 transition-colors hover:bg-bg hover:text-text"
      aria-label="Toggle dark theme"
      title="Toggle dark theme"
    >
      <Moon size={20} strokeWidth={1.75} className="dark:hidden" aria-hidden="true" />
      <Sun size={20} strokeWidth={1.75} className="hidden dark:block" aria-hidden="true" />
    </button>
  )
}
