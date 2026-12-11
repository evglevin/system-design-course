import type { Tint } from '~/content/schema'

export const tintColor: Record<Tint, string> = {
  right: 'var(--green)',
  wrong: 'var(--red)',
  accent: 'var(--blue)',
  warn: 'var(--orange)',
  ink: 'var(--text)',
  muted: 'var(--text3)',
}

export const tintSoft: Record<Tint, string> = {
  right: 'var(--green-light)',
  wrong: 'var(--red-light)',
  accent: 'var(--blue-soft)',
  warn: 'var(--orange-light)',
  ink: 'var(--surface)',
  muted: 'var(--bg)',
}

export function color(t: Tint | undefined, fallback = 'var(--blue)') {
  return t ? tintColor[t] : fallback
}

export function soft(t: Tint | undefined, fallback = 'var(--surface)') {
  return t ? tintSoft[t] : fallback
}
