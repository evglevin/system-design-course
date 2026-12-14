import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { isIconKey } from '../src/components/icons'
import { wireLayout } from '../src/components/player/screens/Wire'
import { boxWidth } from '../src/components/visuals/Diagram'
import { isQuestion, lessonFileSchema, type Screen, trackSchema } from '../src/content/schema'

const root = join(import.meta.dirname, '..', 'content')
const track = trackSchema.parse(JSON.parse(readFileSync(join(root, 'track.json'), 'utf8')))
const allLessons = track.units.flatMap((u) => u.lessons.map((l) => ({ unit: u, lesson: l })))

function icons(screen: Screen): string[] {
  const out: string[] = []
  JSON.stringify(screen, (k, v) => {
    if (k === 'icon' && typeof v === 'string') out.push(v)
    return v
  })
  return out
}

describe('track.json', () => {
  it('has 126 lessons in 16 units', () => {
    expect(track.units).toHaveLength(16)
    expect(allLessons).toHaveLength(126)
  })

  it('ends every unit with an incident and a checkpoint', () => {
    for (const u of track.units) {
      expect(u.lessons.at(-2)?.kind).toBe('incident')
      expect(u.lessons.at(-1)?.kind).toBe('checkpoint')
    }
  })

  it('uses unique lesson slugs within a unit and known icons', () => {
    for (const u of track.units) {
      expect(new Set(u.lessons.map((l) => l.slug)).size).toBe(u.lessons.length)
      for (const l of u.lessons) expect(isIconKey(l.icon), `${l.slug}: ${l.icon}`).toBe(true)
    }
  })

  it('gives every lesson a unique permanent id', () => {
    const ids = allLessons.map(({ lesson }) => lesson.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('gives every lesson a permanent progress-code bit, with no gaps or reuse', () => {
    const bits = allLessons.map(({ lesson }) => lesson.bit)
    const all = [...bits, ...track.retiredBits]
    expect(new Set(all).size, 'a bit is used twice').toBe(all.length)
    expect([...all].sort((a, b) => a - b)).toEqual(all.map((_, i) => i))
  })

  it('has no stray lesson files', () => {
    const known = new Set(allLessons.map(({ unit, lesson }) => `${unit.slug}/${lesson.slug}.json`))
    for (const dir of readdirSync(join(root, 'lessons'))) {
      for (const file of readdirSync(join(root, 'lessons', dir))) {
        expect(known.has(`${dir}/${file}`), `unexpected file ${dir}/${file}`).toBe(true)
      }
    }
  })
})

const strict = process.env.CONTENT_STRICT === '1'

const BACK_REFERENCE =
  /\b(that|those|these|this|the above|the previous)\s+(table|tables|log|logs|timeline|chart|curve|graph|diagram|code|query|index|design|routes|settings|trace|waterfall|layout|race|snippet|config|ring)\b/i

describe('multi questions', () => {
  it('mix two and three right answers within every unit', () => {
    for (const u of track.units) {
      const counts = new Set<number>()
      for (const l of u.lessons) {
        const path = join(root, 'lessons', u.slug, `${l.slug}.json`)
        if (!existsSync(path)) continue
        const file = lessonFileSchema.parse(JSON.parse(readFileSync(path, 'utf8')))
        for (const s of file.screens) {
          if (s.type === 'multi') counts.add(s.options.filter((o) => o.correct).length)
        }
      }
      expect([...counts].sort(), `${u.slug}: vary the number of right answers`).toEqual([2, 3])
    }
  })
})

describe.each(allLessons)('$unit.slug/$lesson.slug', ({ unit, lesson }) => {
  const path = join(root, 'lessons', unit.slug, `${lesson.slug}.json`)
  let raw: unknown
  try {
    raw = JSON.parse(readFileSync(path, 'utf8'))
  } catch {
    raw = undefined
  }

  it.skipIf(!raw && !strict)('is valid', () => {
    expect(raw, `missing ${path}`).toBeDefined()
    const result = lessonFileSchema.safeParse(raw)
    if (!result.success) throw new Error(JSON.stringify(result.error.issues.slice(0, 5), null, 2))
    const file = result.data

    expect(file.screens, 'screen count must match track.json').toHaveLength(lesson.screens)
    expect(new Set(file.screens.map((s) => s.id)).size, 'screen ids must be unique').toBe(
      file.screens.length,
    )
    expect(file.screens.at(-1)?.type, 'last screen is the recap').toBe('recap')
    expect(file.screens.filter((s) => s.type === 'recap')).toHaveLength(1)
    for (const s of file.screens) {
      for (const icon of icons(s))
        expect(isIconKey(icon), `${s.id}: unknown icon ${icon}`).toBe(true)
      if ('visual' in s && s.visual?.template === 'code') {
        // 48 monospace characters fit a 375px-wide phone at the 11px minimum size.
        for (const line of s.visual.code.split('\n'))
          expect(
            line.length,
            `${s.id}: code line too long for phones: ${line}`,
          ).toBeLessThanOrEqual(48)
      }
      if (s.type === 'wire') {
        // A 375px-wide phone leaves a 335px board; boxes must not touch there.
        const { size, pos } = wireLayout(335, s.nodes)
        const boxes = s.nodes.map((n) => ({ ...pos(n), w: boxWidth(size, n.label), n }))
        for (const [i, a] of boxes.entries())
          for (const b of boxes.slice(i + 1)) {
            const apart =
              Math.abs(a.x - b.x) - (a.w + b.w) / 2 >= 8 || Math.abs(a.y - b.y) - size >= 8
            expect(apart, `${s.id}: ${a.n.label} and ${b.n.label} overlap on phones`).toBe(true)
          }
      }
      if (isQuestion(s) && !('visual' in s && s.visual)) {
        // A question must stand on its own: a learner who forgot the previous screen can't
        // answer "Looking at that table…". Show the visual on the question, or restate the facts.
        const text = 'prompt' in s ? s.prompt : s.statement
        expect(text, `${s.id}: points back at an earlier screen; give it a visual`).not.toMatch(
          BACK_REFERENCE,
        )
      }
      if (s.type === 'match') {
        // Grading compares positions, so two identical right-hand tiles can't be told apart.
        const rights = s.pairs.map((p) => p.right)
        expect(new Set(rights).size, `${s.id}: match answers must be unique`).toBe(rights.length)
      }
    }
    const words = file.overview.join(' ').split(/\s+/).length
    expect(words, 'overview should be ~200-300 words').toBeGreaterThanOrEqual(150)
    expect(words).toBeLessThanOrEqual(340)
    if (lesson.kind === 'checkpoint') {
      expect(file.screens.filter((s) => s.type === 'concept').length).toBeLessThanOrEqual(2)
    }
  })
})

describe('social preview images', () => {
  // Images are generated separately; until they are committed this only runs in strict mode.
  const ogDir = join(import.meta.dirname, '..', 'public', 'og')
  const expected = [
    'site.jpg',
    ...track.units.flatMap((u) => u.lessons.map((l) => `${u.slug}/${l.slug}.jpg`)),
  ]
  it.skipIf(!existsSync(join(ogDir, 'site.jpg')) && !strict)(
    'exist for the site and every lesson',
    () => {
      const missing = expected.filter((f) => !existsSync(join(ogDir, f)))
      expect(missing, 'missing OG images').toEqual([])
    },
  )
})
