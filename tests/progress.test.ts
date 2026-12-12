import { beforeEach, describe, expect, it } from 'vitest'
import {
  markCompleted,
  PROGRESS_KEY,
  parseProgress,
  readProgress,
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

describe('progress', () => {
  it('ignores corrupt or unknown data', () => {
    expect(parseProgress('{oops').completed).toEqual({})
    expect(parseProgress(JSON.stringify({ version: 9, completed: { a: 'x' } })).completed).toEqual(
      {},
    )
    expect(
      parseProgress(JSON.stringify({ version: 1, completed: { a: 1, b: 'when' } })).completed,
    ).toEqual({
      b: 'when',
    })
  })

  it('marks a lesson once and keeps the first completion time', () => {
    markCompleted('dacead64-84f7-49b9-ba28-d9fc558934fc', new Date('2026-01-01T00:00:00Z'))
    markCompleted('dacead64-84f7-49b9-ba28-d9fc558934fc', new Date('2026-02-01T00:00:00Z'))
    expect(readProgress().completed).toEqual({
      'dacead64-84f7-49b9-ba28-d9fc558934fc': '2026-01-01T00:00:00.000Z',
    })
    const raw = (
      globalThis as unknown as { window: { localStorage: MemoryStorage } }
    ).window.localStorage.getItem(PROGRESS_KEY)
    expect(JSON.parse(raw ?? '{}').version).toBe(1)
  })

  it('resets', () => {
    markCompleted('a/b')
    resetProgress()
    expect(readProgress().completed).toEqual({})
  })
})
