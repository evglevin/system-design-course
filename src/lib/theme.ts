import { useSyncExternalStore } from 'react'

export type ThemePreference = 'system' | 'light' | 'dark'
export const THEME_KEY = 'sdc:theme'
/** Browser UI colour per theme; matches --bg in app.css. */
export const THEME_COLOR = { light: '#f6f6f8', dark: '#0e0f1a' } as const

/**
 * Runs inline in <head> before first paint so the page never flashes the wrong theme.
 * Keep it tiny and dependency-free.
 */
export const themeBootScript = `(function(){try{var p=localStorage.getItem('${THEME_KEY}');var d=p==='dark'||((!p||p==='system')&&matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';var m=document.querySelector('meta[name="theme-color"]:not([media])');if(m)m.setAttribute('content',d?'${THEME_COLOR.dark}':'${THEME_COLOR.light}')}catch(e){}})()`

function readPreference(): ThemePreference {
  try {
    const v = localStorage.getItem(THEME_KEY)
    return v === 'light' || v === 'dark' ? v : 'system'
  } catch {
    return 'system'
  }
}

function apply(pref: ThemePreference) {
  const dark =
    pref === 'dark' || (pref === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  const root = document.documentElement
  root.classList.toggle('dark', dark)
  root.style.colorScheme = dark ? 'dark' : 'light'
  document
    .querySelector('meta[name="theme-color"]:not([media])')
    ?.setAttribute('content', dark ? THEME_COLOR.dark : THEME_COLOR.light)
}

const listeners = new Set<() => void>()

export function setThemePreference(pref: ThemePreference) {
  try {
    if (pref === 'system') localStorage.removeItem(THEME_KEY)
    else localStorage.setItem(THEME_KEY, pref)
  } catch {
    // ignore
  }
  apply(pref)
  for (const l of listeners) l()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const mq = matchMedia('(prefers-color-scheme: dark)')
  const onChange = () => {
    if (readPreference() === 'system') apply('system')
    listener()
  }
  mq.addEventListener('change', onChange)
  return () => {
    listeners.delete(listener)
    mq.removeEventListener('change', onChange)
  }
}

export function useThemePreference(): ThemePreference {
  return useSyncExternalStore(subscribe, readPreference, () => 'system')
}
