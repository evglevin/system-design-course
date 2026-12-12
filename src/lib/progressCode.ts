/**
 * Progress codes: a short text that carries "which lessons are done" from one device to another.
 *
 * Links can't do this job: an installed iPhone web app has its own storage and every link opens
 * in Safari, so the code is pasted by hand inside the app instead.
 *
 * Layout, in Crockford base32 (case-insensitive, no I/L/O/U in the body):
 *
 *   [version][bitmap ...][check]   grouped in fours with dashes, e.g. 1Z0F-C000-...-0Q
 *
 * - version: one symbol, currently `1`.
 * - bitmap: bit `b` is set when the lesson whose permanent `bit` (track.json) is `b` is done.
 *   Symbol `i` holds bits 5i..5i+4, highest bit first.
 * - check: Crockford's mod-37 check symbol over version + bitmap, so a typo or a cut-off code is
 *   rejected instead of importing the wrong lessons.
 */

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const CHECK_ALPHABET = `${ALPHABET}*~$=U`
const VERSION = 1

export interface BitRegistry {
  lessons: readonly { id: string; bit: number }[]
  retiredBits: readonly number[]
}

export type DecodeResult =
  | { ok: true; ids: string[] }
  /** `invalid`: not a code, a typo, or cut off. `newer`: made by a newer version of the course. */
  | { ok: false; reason: 'invalid' | 'newer' }

function bitCount(registry: BitRegistry): number {
  let max = -1
  for (const l of registry.lessons) max = Math.max(max, l.bit)
  for (const b of registry.retiredBits) max = Math.max(max, b)
  return max + 1
}

function checkSymbol(payload: string): string {
  let r = 0
  for (const ch of payload) r = (r * 32 + ALPHABET.indexOf(ch)) % 37
  return CHECK_ALPHABET.charAt(r)
}

function group(code: string): string {
  return code.match(/.{1,4}/g)?.join('-') ?? code
}

export function encodeProgress(completed: Iterable<string>, registry: BitRegistry): string {
  const bitById = new Map(registry.lessons.map((l) => [l.id, l.bit]))
  const symbols = new Array<number>(Math.ceil(bitCount(registry) / 5)).fill(0)
  for (const id of completed) {
    const bit = bitById.get(id)
    if (bit === undefined) continue
    const i = Math.floor(bit / 5)
    symbols[i] = (symbols[i] ?? 0) | (1 << (4 - (bit % 5)))
  }
  const payload = ALPHABET[VERSION] + symbols.map((v) => ALPHABET[v]).join('')
  return group(payload + checkSymbol(payload))
}

/** Uppercases and strips dashes and spaces; reads O as 0 and I or L as 1, as Crockford intends. */
export function normaliseCode(input: string): string {
  return input.toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1')
}

export function decodeProgress(input: string, registry: BitRegistry): DecodeResult {
  const code = normaliseCode(input)
  if (code.length < 3) return { ok: false, reason: 'invalid' }
  const payload = code.slice(0, -1)
  const check = code.slice(-1)
  for (const ch of payload) if (!ALPHABET.includes(ch)) return { ok: false, reason: 'invalid' }
  if (checkSymbol(payload) !== check) return { ok: false, reason: 'invalid' }

  const version = ALPHABET.indexOf(payload.charAt(0))
  if (version > VERSION) return { ok: false, reason: 'newer' }
  if (version !== VERSION) return { ok: false, reason: 'invalid' }

  const idByBit = new Map(registry.lessons.map((l) => [l.bit, l.id]))
  const known = bitCount(registry)
  const ids: string[] = []
  const body = payload.slice(1)
  for (let i = 0; i < body.length; i++) {
    const value = ALPHABET.indexOf(body.charAt(i))
    for (let k = 0; k < 5; k++) {
      if (!(value & (1 << (4 - k)))) continue
      const bit = i * 5 + k
      if (bit >= known) return { ok: false, reason: 'newer' }
      const id = idByBit.get(bit)
      if (id) ids.push(id) // A retired bit belongs to a deleted lesson: drop it quietly.
    }
  }
  return { ok: true, ids }
}
