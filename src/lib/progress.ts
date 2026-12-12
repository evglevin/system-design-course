import { useSyncExternalStore } from 'react'

/**
 * Completed-lesson progress, kept in localStorage.
 *
 * Stored as `{ version: 2, completed: string[] }`: the permanent lesson ids (UUIDs in track.json)
 * of finished lessons. Version 1 stored `{ [id]: ISO time }`; it is read and upgraded on the fly.
 */
export const PROGRESS_KEY = 'sdc:progress'

export interface ProgressState {
  /** Permanent lesson ids of completed lessons. */
  completed: ReadonlySet<string>
}

const EMPTY: ProgressState = Object.freeze({ completed: new Set<string>() })

export function parseProgress(raw: string | null): ProgressState {
  if (!raw) return EMPTY
  try {
    const data: unknown = JSON.parse(raw)
    if (typeof data !== 'object' || data === null) return EMPTY
    const { version, completed } = data as { version?: unknown; completed?: unknown }
    if (version === 2 && Array.isArray(completed)) {
      return { completed: new Set(completed.filter((id) => typeof id === 'string')) }
    }
    if (version === 1 && typeof completed === 'object' && completed !== null) {
      return {
        completed: new Set(
          Object.entries(completed)
            .filter(([, at]) => typeof at === 'string')
            .map(([id]) => id),
        ),
      }
    }
  } catch {
    // Corrupt value: start fresh rather than crash.
  }
  return EMPTY
}

export function serialiseProgress(completed: Iterable<string>): string {
  return JSON.stringify({ version: 2, completed: [...new Set(completed)] })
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

function write(completed: Iterable<string>) {
  const s = storage()
  if (!s) return
  try {
    s.setItem(PROGRESS_KEY, serialiseProgress(completed))
  } catch {
    // Storage full or blocked (private mode). Progress just won't persist.
  }
  for (const l of listeners) l()
}

/** Rewrites a version 1 value as version 2 so old data does not linger. Safe to call repeatedly. */
export function migrateProgress() {
  const raw = storage()?.getItem(PROGRESS_KEY) ?? null
  if (!raw) return
  try {
    if ((JSON.parse(raw) as { version?: unknown }).version === 2) return
  } catch {
    return
  }
  const state = parseProgress(raw)
  if (state.completed.size > 0) write(state.completed)
}

export function markCompleted(id: string) {
  const current = readProgress()
  if (current.completed.has(id)) return
  write([...current.completed, id])
}

/** Replaces this device's progress, e.g. with the lessons from a progress code. */
export function replaceProgress(ids: Iterable<string>) {
  write(ids)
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
