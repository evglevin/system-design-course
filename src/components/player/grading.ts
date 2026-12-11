import type { QuestionScreen, ScreenOf } from '~/content/schema'

/**
 * What the learner has entered for each question type. Indices always refer to the
 * original (unshuffled) order in the lesson file.
 */
export type Answer =
  | { type: 'choice'; option?: number }
  | { type: 'true_false'; value?: boolean }
  | { type: 'multi'; options: number[] }
  | { type: 'sort'; bins: (number | undefined)[] }
  | { type: 'order'; sequence: number[] }
  | { type: 'wire'; edges: { from: string; to: string }[] }
  | { type: 'build'; slots: (number | undefined)[] }
  | { type: 'match'; pairs: Record<number, number> }

export type AnswerOf<T extends Answer['type']> = Extract<Answer, { type: T }>

export function emptyAnswer(screen: QuestionScreen): Answer {
  switch (screen.type) {
    case 'choice':
      return { type: 'choice' }
    case 'true_false':
      return { type: 'true_false' }
    case 'multi':
      return { type: 'multi', options: [] }
    case 'sort':
      return { type: 'sort', bins: screen.items.map(() => undefined) }
    case 'order':
      return { type: 'order', sequence: [] }
    case 'wire':
      return { type: 'wire', edges: [] }
    case 'build':
      return { type: 'build', slots: screen.slots.map(() => undefined) }
    case 'match':
      return { type: 'match', pairs: {} }
  }
}

/** True once the learner has given enough input to press Check. */
export function isReady(screen: QuestionScreen, answer: Answer): boolean {
  switch (answer.type) {
    case 'choice':
      return answer.option !== undefined
    case 'true_false':
      return answer.value !== undefined
    case 'multi':
      return answer.options.length > 0
    case 'sort':
      return answer.bins.every((b) => b !== undefined)
    case 'order':
      return screen.type === 'order' && answer.sequence.length === screen.items.length
    case 'wire':
      return answer.edges.length > 0
    case 'build':
      return answer.slots.every((s) => s !== undefined)
    case 'match':
      return screen.type === 'match' && Object.keys(answer.pairs).length === screen.pairs.length
  }
}

const edgeKey = (e: { from: string; to: string }) => `${e.from}->${e.to}`

export function grade(screen: QuestionScreen, answer: Answer): boolean {
  if (screen.type !== answer.type) return false
  switch (screen.type) {
    case 'choice':
      return (answer as AnswerOf<'choice'>).option === screen.answer
    case 'true_false':
      return (answer as AnswerOf<'true_false'>).value === screen.answer
    case 'multi': {
      const picked = new Set((answer as AnswerOf<'multi'>).options)
      return screen.options.every((o, i) => o.correct === picked.has(i))
    }
    case 'sort': {
      const bins = (answer as AnswerOf<'sort'>).bins
      return screen.items.every((item, i) => bins[i] === item.bin)
    }
    case 'order': {
      const seq = (answer as AnswerOf<'order'>).sequence
      return seq.length === screen.items.length && seq.every((v, i) => v === i)
    }
    case 'wire': {
      const given = new Set((answer as AnswerOf<'wire'>).edges.map(edgeKey))
      const wanted = new Set(screen.answer.map(edgeKey))
      return given.size === wanted.size && [...wanted].every((k) => given.has(k))
    }
    case 'build': {
      const slots = (answer as AnswerOf<'build'>).slots
      return screen.answer.every((a, i) => slots[i] === a)
    }
    case 'match': {
      const pairs = (answer as AnswerOf<'match'>).pairs
      return screen.pairs.every((_, i) => pairs[i] === i)
    }
  }
}

/** Per-part correctness, used to colour individual items after Check. */
export function sortItemCorrect(screen: ScreenOf<'sort'>, answer: AnswerOf<'sort'>, i: number) {
  return answer.bins[i] === screen.items[i]?.bin
}

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const a = out[i] as T
    out[i] = out[j] as T
    out[j] = a
  }
  return out
}

/** Shuffle that never returns the original order (when that's possible), so the answer isn't given away. */
export function shuffleIndices(n: number, random: () => number = Math.random): number[] {
  const base = Array.from({ length: n }, (_, i) => i)
  if (n < 2) return base
  for (let attempt = 0; attempt < 8; attempt++) {
    const s = shuffle(base, random)
    if (s.some((v, i) => v !== i)) return s
  }
  return [...base.slice(1), 0]
}
