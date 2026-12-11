import { describe, expect, it } from 'vitest'
import { emptyAnswer, grade, isReady, shuffleIndices } from '../src/components/player/grading'
import type { QuestionScreen } from '../src/content/schema'

const check = { right: { body: 'yes' }, wrong: { body: 'no' } }

describe('grade', () => {
  it('grades a choice by the original option index', () => {
    const s: QuestionScreen = {
      id: 'a',
      type: 'choice',
      prompt: 'p',
      options: ['x', 'y', 'z'],
      answer: 1,
      check,
    }
    expect(grade(s, { type: 'choice', option: 1 })).toBe(true)
    expect(grade(s, { type: 'choice', option: 0 })).toBe(false)
  })

  it('needs exactly the correct set for multi', () => {
    const s: QuestionScreen = {
      id: 'b',
      type: 'multi',
      prompt: 'p',
      options: [
        { text: 'a', correct: true },
        { text: 'b', correct: true },
        { text: 'c', correct: false },
      ],
      check,
    }
    expect(grade(s, { type: 'multi', options: [1, 0] })).toBe(true)
    expect(grade(s, { type: 'multi', options: [0] })).toBe(false)
    expect(grade(s, { type: 'multi', options: [0, 1, 2] })).toBe(false)
  })

  it('treats wire edges as directed and order-free', () => {
    const s: QuestionScreen = {
      id: 'c',
      type: 'wire',
      prompt: 'p',
      nodes: [
        { id: 'a', icon: 'server', label: 'a', x: 0, y: 0 },
        { id: 'b', icon: 'server', label: 'b', x: 1, y: 0 },
        { id: 'c', icon: 'server', label: 'c', x: 1, y: 1 },
      ],
      answer: [
        { from: 'a', to: 'b' },
        { from: 'a', to: 'c' },
      ],
      check,
    }
    const right = {
      type: 'wire' as const,
      edges: [
        { from: 'a', to: 'c' },
        { from: 'a', to: 'b' },
      ],
    }
    expect(grade(s, right)).toBe(true)
    expect(
      grade(s, {
        type: 'wire',
        edges: [
          { from: 'b', to: 'a' },
          { from: 'a', to: 'c' },
        ],
      }),
    ).toBe(false)
    expect(grade(s, { type: 'wire', edges: [...right.edges, { from: 'b', to: 'c' }] })).toBe(false)
  })

  it('checks order, sort, build and match', () => {
    const order: QuestionScreen = {
      id: 'd',
      type: 'order',
      prompt: 'p',
      items: ['1', '2', '3'],
      check,
    }
    expect(grade(order, { type: 'order', sequence: [0, 1, 2] })).toBe(true)
    expect(grade(order, { type: 'order', sequence: [1, 0, 2] })).toBe(false)

    const sort: QuestionScreen = {
      id: 'e',
      type: 'sort',
      prompt: 'p',
      bins: [
        { icon: 'hit', label: 'hit' },
        { icon: 'miss', label: 'miss' },
      ],
      items: [
        { text: 'a', bin: 0 },
        { text: 'b', bin: 1 },
        { text: 'c', bin: 0 },
      ],
      check,
    }
    expect(isReady(sort, emptyAnswer(sort))).toBe(false)
    expect(grade(sort, { type: 'sort', bins: [0, 1, 0] })).toBe(true)
    expect(grade(sort, { type: 'sort', bins: [0, 0, 0] })).toBe(false)

    const build: QuestionScreen = {
      id: 'f',
      type: 'build',
      prompt: 'p',
      slots: ['first', 'then'],
      tray: [{ text: 'x' }, { text: 'y' }, { text: 'z' }],
      answer: [2, 0],
      check,
    }
    expect(grade(build, { type: 'build', slots: [2, 0] })).toBe(true)
    expect(grade(build, { type: 'build', slots: [0, 2] })).toBe(false)

    const match: QuestionScreen = {
      id: 'g',
      type: 'match',
      prompt: 'p',
      pairs: [
        { left: 'a', right: '1' },
        { left: 'b', right: '2' },
        { left: 'c', right: '3' },
      ],
      check,
    }
    expect(isReady(match, { type: 'match', pairs: { 0: 0, 1: 1 } })).toBe(false)
    expect(grade(match, { type: 'match', pairs: { 0: 0, 1: 1, 2: 2 } })).toBe(true)
    expect(grade(match, { type: 'match', pairs: { 0: 1, 1: 0, 2: 2 } })).toBe(false)
  })
})

describe('shuffleIndices', () => {
  it('never returns the original order', () => {
    for (let i = 0; i < 200; i++) {
      const s = shuffleIndices(3)
      expect([...s].sort()).toEqual([0, 1, 2])
      expect(s).not.toEqual([0, 1, 2])
    }
  })
})
