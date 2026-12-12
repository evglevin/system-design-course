import { describe, expect, it } from 'vitest'
import { lessons, retiredBits } from '../src/content/track'
import { type BitRegistry, decodeProgress, encodeProgress } from '../src/lib/progressCode'

const small: BitRegistry = {
  lessons: [
    { id: 'a', bit: 0 },
    { id: 'b', bit: 1 },
    { id: 'c', bit: 2 },
    { id: 'e', bit: 4 },
    { id: 'f', bit: 5 },
  ],
  retiredBits: [3],
}
const real: BitRegistry = { lessons, retiredBits }

function decoded(code: string, registry = small) {
  const result = decodeProgress(code, registry)
  return result.ok ? [...result.ids].sort() : result.reason
}

describe('progress codes', () => {
  it('round-trips any set of lessons', () => {
    for (const ids of [[], ['a'], ['b', 'f'], ['a', 'b', 'c', 'e', 'f']]) {
      expect(decoded(encodeProgress(ids, small))).toEqual(ids)
    }
  })

  it('round-trips the real track', () => {
    const half = lessons.filter((_, i) => i % 2 === 0).map((l) => l.id)
    expect(decoded(encodeProgress(half, real), real)).toEqual([...half].sort())
    const all = lessons.map((l) => l.id)
    expect(decoded(encodeProgress(all, real), real)).toEqual([...all].sort())
  })

  it('is short and grouped in fours', () => {
    const code = encodeProgress(
      lessons.map((l) => l.id),
      real,
    )
    expect(code).toMatch(/^1[0-9A-Z]{3}(-[0-9A-Z*~$=]{1,4})+$/)
    // version + one symbol per 5 lessons + check symbol, plus dashes
    const symbols = 2 + Math.ceil(lessons.length / 5)
    expect(code.replace(/-/g, '')).toHaveLength(symbols)
  })

  it('ignores lessons it does not know', () => {
    expect(decoded(encodeProgress(['a', 'gone'], small))).toEqual(['a'])
  })

  it('accepts any case, spaces, missing dashes, and O/I/L look-alikes', () => {
    const code = encodeProgress(['a', 'c', 'f'], small)
    expect(decoded(code.toLowerCase())).toEqual(['a', 'c', 'f'])
    expect(decoded(` ${code.replace(/-/g, ' ')} `)).toEqual(['a', 'c', 'f'])
    expect(decoded(code.replace(/-/g, ''))).toEqual(['a', 'c', 'f'])
    // Version symbol `1` typed as `l` or `I`.
    expect(decoded(code.replace(/^1/, 'l'))).toEqual(['a', 'c', 'f'])
    expect(decoded(code.replace(/^1/, 'I'))).toEqual(['a', 'c', 'f'])
  })

  it('rejects a typo, a cut-off code and junk', () => {
    const code = encodeProgress(['a', 'c'], small).replace(/-/g, '')
    const typo = code[1] === 'Z' ? `${code[0]}Y${code.slice(2)}` : `${code[0]}Z${code.slice(2)}`
    expect(decoded(typo)).toBe('invalid')
    expect(decoded(code.slice(0, -1))).toBe('invalid')
    expect(decoded('')).toBe('invalid')
    expect(decoded('hello world')).toBe('invalid')
    expect(decoded('1U2*')).toBe('invalid')
  })

  it('rejects an unknown older version as invalid and a newer version as newer', () => {
    const body = encodeProgress(['a'], small).replace(/-/g, '').slice(1, -1)
    const withVersion = (v: string) => sign(v + body)
    expect(decoded(withVersion('0'))).toBe('invalid')
    expect(decoded(withVersion('2'))).toBe('newer')
  })

  it('rejects a code from a newer course with lessons this build does not know', () => {
    const newer: BitRegistry = { ...small, lessons: [...small.lessons, { id: 'z', bit: 20 }] }
    expect(decoded(encodeProgress(['z'], newer))).toBe('newer')
    // The same newer course without the new lesson done is fine.
    expect(decoded(encodeProgress(['a'], newer))).toEqual(['a'])
  })

  it('drops retired bits quietly', () => {
    const before: BitRegistry = {
      lessons: [...small.lessons, { id: 'd', bit: 3 }],
      retiredBits: [],
    }
    expect(decoded(encodeProgress(['a', 'd'], before))).toEqual(['a'])
  })
})

/** Appends the Crockford mod-37 check symbol to a payload, to build codes by hand. */
function sign(payload: string): string {
  const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
  let r = 0
  for (const ch of payload) r = (r * 32 + alphabet.indexOf(ch)) % 37
  return payload + `${alphabet}*~$=U`[r]
}
