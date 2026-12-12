import { useSyncExternalStore } from 'react'

/**
 * Completed-lesson progress, kept in localStorage.
 *
 * Shape is versioned so it can be migrated later without losing anyone's progress.
 */
export const PROGRESS_KEY = 'sdc:progress'

export interface ProgressState {
  version: 1
  /** Lesson id (the UUID in track.json) -> ISO time it was first completed. */
  completed: Record<string, string>
}

const EMPTY: ProgressState = Object.freeze({
  version: 1,
  completed: Object.freeze({}),
}) as ProgressState

export function parseProgress(raw: string | null): ProgressState {
  if (!raw) return EMPTY
  try {
    const data: unknown = JSON.parse(raw)
    if (
      typeof data === 'object' &&
      data !== null &&
      (data as { version?: unknown }).version === 1 &&
      typeof (data as { completed?: unknown }).completed === 'object' &&
      (data as { completed?: unknown }).completed !== null
    ) {
      const completed: Record<string, string> = {}
      for (const [k, v] of Object.entries((data as ProgressState).completed)) {
        if (typeof v === 'string') completed[k] = v
      }
      return { version: 1, completed }
    }
  } catch {
    // Corrupt value: start fresh rather than crash.
  }
  return EMPTY
}

type Listener = () => void
const listeners = new Set<Listener>()
let cache: { raw: string | null; state: ProgressState } | undefined

function storage(): Storage | undefined {
  try {
    return typeof window === 'undefined' ? undefined : window.localStorage
  } catch {
    return undefined
  }
}

export function readProgress(): ProgressState {
  const raw = storage()?.getItem(PROGRESS_KEY) ?? null
  if (cache && cache.raw === raw) return cache.state
  cache = { raw, state: parseProgress(raw) }
  return cache.state
}

function write(state: ProgressState) {
  const s = storage()
  if (!s) return
  try {
    s.setItem(PROGRESS_KEY, JSON.stringify(state))
  } catch {
    // Storage full or blocked (private mode). Progress just won't persist.
  }
  for (const l of listeners) l()
}

export function markCompleted(id: string, at: Date = new Date()) {
  const current = readProgress()
  if (current.completed[id]) return
  write({ version: 1, completed: { ...current.completed, [id]: at.toISOString() } })
}

export function resetProgress() {
  storage()?.removeItem(PROGRESS_KEY)
  for (const l of listeners) l()
}

function subscribe(listener: Listener) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === PROGRESS_KEY || e.key === null) listener()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

/** Server render (and the first client render) sees no progress, so hydration always matches. */
export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, readProgress, () => EMPTY)
}
