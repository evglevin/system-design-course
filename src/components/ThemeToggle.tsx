import { Moon, Sun } from 'lucide-react'
import { toggleTheme } from '~/lib/theme'

/**
 * Light/dark switch for the header. Toggling back to the system theme resumes following the
 * system (see lib/theme). Both icons are rendered and CSS shows the right one, so the
 * prerendered HTML is correct for either theme and nothing changes on hydration.
 */
export function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex size-10 items-center justify-center rounded-lg text-text2 transition-colors hover:bg-bg hover:text-text"
      aria-label="Toggle dark theme"
      title="Toggle dark theme"
    >
      <Moon size={20} strokeWidth={1.75} className="dark:hidden" aria-hidden="true" />
      <Sun size={20} strokeWidth={1.75} className="hidden dark:block" aria-hidden="true" />
    </button>
  )
}
