import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { highlight, highlightLesson } from '../src/content/highlight'
import { type CodeToken, lessonFileSchema, type VisualOf } from '../src/content/schema'

const lessonsDir = join(import.meta.dirname, '..', 'content', 'lessons')

function codeVisuals(): { key: string; visual: VisualOf<'code'> }[] {
  const out: { key: string; visual: VisualOf<'code'> }[] = []
  for (const unit of readdirSync(lessonsDir)) {
    for (const file of readdirSync(join(lessonsDir, unit))) {
      const raw = JSON.parse(readFileSync(join(lessonsDir, unit, file), 'utf8'))
      JSON.stringify(lessonFileSchema.parse(raw), (_k, v) => {
        if (v?.template === 'code') out.push({ key: `${unit}/${file}`, visual: v })
        return v
      })
    }
  }
  return out
}

const joined = (lines: CodeToken[][]) => lines.map((l) => l.map((t) => t[0]).join('')).join('\n')
const kinds = (lines: CodeToken[][]) => new Set(lines.flat().map((t) => t[1]))

describe('code highlighting', () => {
  const visuals = codeVisuals()

  it('finds the code visuals', () => {
    expect(visuals.length).toBeGreaterThan(70)
  })

  it('leaves no hand-written tokens in lesson files', () => {
    for (const { key, visual } of visuals) expect(visual.tokens, key).toBeUndefined()
  })

  it('reproduces every snippet exactly, and colours every non-text one', async () => {
    for (const { key, visual } of visuals) {
      const tokens = await highlight(visual.code, visual.language)
      expect(joined(tokens), key).toBe(visual.code)
      if (visual.language !== 'text') {
        expect([...kinds(tokens)].some(Boolean), `${key}: ${visual.title}`).toBe(true)
      }
    }
  })

  it('colours Redis commands, options, numbers and replies', async () => {
    const [cmd, reply] = await highlight('SET lock:payout worker-A NX PX 30000\n→ OK', 'redis')
    expect(cmd).toEqual([
      ['SET', 'keyword'],
      [' lock:payout worker-A '],
      ['NX', 'keyword'],
      [' '],
      ['PX', 'keyword'],
      [' '],
      ['30000', 'constant'],
    ])
    expect(reply).toEqual([['→ OK', 'comment']])
  })

  it('adds tokens to code visuals nested anywhere in a lesson', async () => {
    const lesson = {
      screens: [{ visual: { template: 'code', language: 'sql', code: 'SELECT 1' } }],
    }
    await highlightLesson(lesson)
    expect(lesson.screens[0]?.visual).toHaveProperty('tokens', [
      [['SELECT', 'keyword'], [' '], ['1', 'constant']],
    ])
  })
})
