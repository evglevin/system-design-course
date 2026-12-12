import { beforeEach, describe, expect, it } from 'vitest'
import {
  markCompleted,
  migrateProgress,
  PROGRESS_KEY,
  parseProgress,
  readProgress,
  replaceProgress,
  resetProgress,
} from '../src/lib/progress'

class MemoryStorage {
  private data = new Map<string, string>()
  getItem(k: string) {
    return this.data.get(k) ?? null
  }
  setItem(k: string, v: string) {
    this.data.set(k, v)
  }
  removeItem(k: string) {
    this.data.delete(k)
  }
}

beforeEach(() => {
  Object.assign(globalThis, { window: { localStorage: new MemoryStorage() } })
})

const storageOf = () =>
  (globalThis as unknown as { window: { localStorage: MemoryStorage } }).window.localStorage

describe('progress', () => {
  it('ignores corrupt or unknown data', () => {
    expect(parseProgress('{oops').completed.size).toBe(0)
    expect(parseProgress(JSON.stringify({ version: 9, completed: ['a'] })).completed.size).toBe(0)
    expect([
      ...parseProgress(JSON.stringify({ version: 2, completed: ['a', 3] })).completed,
    ]).toEqual(['a'])
  })

  it('reads version 1 data, keeping only lessons with a completion time', () => {
    const v1 = JSON.stringify({ version: 1, completed: { a: 1, b: '2026-01-01T00:00:00.000Z' } })
    expect([...parseProgress(v1).completed]).toEqual(['b'])
  })

  it('migrates stored version 1 data to version 2', () => {
    storageOf().setItem(
      PROGRESS_KEY,
      JSON.stringify({ version: 1, completed: { a: '2026-01-01T00:00:00.000Z' } }),
    )
    migrateProgress()
    expect(JSON.parse(storageOf().getItem(PROGRESS_KEY) ?? '{}')).toEqual({
      version: 2,
      completed: ['a'],
    })
  })

  it('marks a lesson once and stores no times', () => {
    markCompleted('dacead64-84f7-49b9-ba28-d9fc558934fc')
    markCompleted('dacead64-84f7-49b9-ba28-d9fc558934fc')
    expect([...readProgress().completed]).toEqual(['dacead64-84f7-49b9-ba28-d9fc558934fc'])
    expect(JSON.parse(storageOf().getItem(PROGRESS_KEY) ?? '{}')).toEqual({
      version: 2,
      completed: ['dacead64-84f7-49b9-ba28-d9fc558934fc'],
    })
  })

  it('replaces progress', () => {
    markCompleted('a')
    replaceProgress(['b', 'c'])
    expect([...readProgress().completed]).toEqual(['b', 'c'])
  })

  it('resets', () => {
    markCompleted('a/b')
    resetProgress()
    expect(readProgress().completed.size).toBe(0)
  })
})
