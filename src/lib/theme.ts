/**
 * Two-state theme toggle over three underlying states: follow the system, or an explicit
 * override. Only an override that differs from the system theme is ever stored, so toggling
 * back to match the system returns to "follow the system" instead of pinning that theme.
 * See https://lea.verou.me/blog/2026/dark-mode-toggles/
 */

export type Theme = 'light' | 'dark'
export const THEME_KEY = 'sdc:theme'
/** Browser UI colour per theme; matches --bg in app.css. */
export const THEME_COLOR = { light: '#f6f6f8', dark: '#0e0f1a' } as const

const DARK_QUERY = '(prefers-color-scheme: dark)'

/**
 * Runs inline in <head> before first paint so the page never flashes the wrong theme.
 * Same rules as below: a stored value equal to the system theme is stale and is dropped.
 * Keep it tiny and dependency-free.
 */
export const themeBootScript = `(function(){try{var k='${THEME_KEY}',s=matchMedia('${DARK_QUERY}').matches?'dark':'light',p=localStorage.getItem(k);if(p!=='light'&&p!=='dark'||p===s){localStorage.removeItem(k);p=s}var d=p==='dark',r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';var m=document.querySelector('meta[name="theme-color"]:not([media])');if(m)m.setAttribute('content',d?'${THEME_COLOR.dark}':'${THEME_COLOR.light}')}catch(e){}})()`

function systemTheme(): Theme {
  return matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
}

function readOverride(): Theme | null {
  try {
    const v = localStorage.getItem(THEME_KEY)
    return v === 'light' || v === 'dark' ? v : null
  } catch {
    return null
  }
}

function writeOverride(theme: Theme | null) {
  try {
    if (theme) localStorage.setItem(THEME_KEY, theme)
    else localStorage.removeItem(THEME_KEY)
  } catch {
    // Storage unavailable (private mode, blocked): the choice lasts for this page only.
  }
}

function apply(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
  document
    .querySelector('meta[name="theme-color"]:not([media])')
    ?.setAttribute('content', THEME_COLOR[theme])
}

function currentTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

/** Flip to the other theme. Landing on the system theme clears the override. */
export function toggleTheme() {
  const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark'
  writeOverride(next === systemTheme() ? null : next)
  apply(next)
}

/**
 * Follow system theme changes. An override that now equals the system theme is dropped,
 * so the page keeps following the system from then on. Returns an unsubscribe function.
 */
export function watchSystemTheme(): () => void {
  const mq = matchMedia(DARK_QUERY)
  const onChange = () => {
    const system = systemTheme()
    const override = readOverride()
    if (override === system) writeOverride(null)
    apply(override && override !== system ? override : system)
  }
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}
