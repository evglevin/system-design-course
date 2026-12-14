import { z } from 'zod'

/**
 * Lesson content model.
 *
 * Every lesson is a JSON file in `content/lessons/<unit>/<lesson>.json`. Text fields may use
 * `backticks` for inline code. Icons are keys from `src/components/icons.tsx`.
 */

export const tintSchema = z.enum(['right', 'wrong', 'accent', 'warn', 'ink', 'muted'])
export type Tint = z.infer<typeof tintSchema>

const text = z.string().trim().min(1)
const iconKey = z.string().regex(/^[a-z0-9-]+$/, 'icon keys are kebab-case')

// ---------------------------------------------------------------- visuals

const barsVisual = z.object({
  template: z.literal('bars'),
  unit: z.string().optional(),
  values: z
    .array(z.object({ label: text, value: z.number().nonnegative(), tint: tintSchema.optional() }))
    .min(2)
    .max(6),
})

const diagramNode = z.object({
  id: z.string(),
  icon: iconKey,
  label: z.string().optional(),
  caption: z.string().optional(),
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  muted: z.boolean().optional(),
  tint: tintSchema.optional(),
})

const diagramVisual = z.object({
  template: z.literal('diagram'),
  aspect: z.number().min(1).max(5).default(2.2),
  nodes: z.array(diagramNode).min(2).max(8),
  edges: z
    .array(
      z.object({
        from: z.string(),
        to: z.string(),
        tint: tintSchema.optional(),
        style: z.enum(['solid', 'dashed']).optional(),
        label: z.string().optional(),
        both: z.boolean().optional(),
      }),
    )
    .default([]),
})

/** Two small diagrams stacked under handwritten titles, for comparing two designs. */
const diagramsVisual = z.object({
  template: z.literal('diagrams'),
  panels: z
    .array(
      diagramVisual.omit({ template: true }).extend({
        title: text,
        tint: tintSchema.optional(),
        /** A short line under the diagram. */
        note: z.string().optional(),
      }),
    )
    .length(2),
})

const ringVisual = z
  .object({
    template: z.literal('ring'),
    /** Positions run 0 to range - 1 (default 360), clockwise from the top. */
    range: z.number().int().min(2).optional(),
    servers: z
      .array(
        z.object({
          label: text,
          at: z.number().nonnegative(),
          tint: tintSchema.optional(),
          muted: z.boolean().optional(),
        }),
      )
      .min(2)
      .max(10),
    /** Draw the "clockwise" arrow in the middle (default true). */
    direction: z.boolean().optional(),
    /** Keys on the ring; each gets an arrow clockwise to the server that owns it. */
    keys: z
      .array(z.object({ label: text, at: z.number().nonnegative(), tint: tintSchema.optional() }))
      .max(3)
      .optional(),
  })
  .superRefine((v, ctx) => {
    for (const p of [...v.servers, ...(v.keys ?? [])]) {
      if (p.at >= (v.range ?? 360))
        ctx.addIssue({ code: 'custom', message: `${p.label} is off the ring` })
    }
    if (new Set(v.servers.map((s) => s.at)).size !== v.servers.length) {
      ctx.addIssue({ code: 'custom', message: 'two servers share a ring position' })
    }
  })

export const codeLanguages = [
  'text',
  'python',
  'sql',
  'yaml',
  'json',
  'http',
  'diff',
  'protobuf',
  'graphql',
  'redis',
] as const
export type CodeLanguage = (typeof codeLanguages)[number]

/** `[text]` in the default colour, or `[text, kind]` coloured by `--code-token-<kind>`. */
const codeToken = z.union([z.tuple([z.string()]), z.tuple([z.string(), z.string()])])
export type CodeToken = z.infer<typeof codeToken>

const codeVisual = z.object({
  template: z.literal('code'),
  title: text,
  language: z.enum(codeLanguages).default('text'),
  code: text,
  /** Generated at build by `highlightPlugin` (src/content/highlight.ts). Never write by hand. */
  tokens: z.array(z.array(codeToken)).optional(),
})

const splitVisual = z.object({
  template: z.literal('split'),
  panels: z
    .array(
      z.object({
        label: text,
        tint: tintSchema.optional(),
        items: z.array(z.object({ icon: iconKey, label: z.string().optional() })).max(3),
        text: z.string().optional(),
      }),
    )
    .length(2),
})

const tableVisual = z.object({
  template: z.literal('table'),
  columns: z.array(text).min(2).max(4),
  rows: z
    .array(z.object({ cells: z.array(z.string()) }))
    .min(1)
    .max(6),
  highlight: z
    .array(z.object({ row: z.number().int().nonnegative(), tint: tintSchema }))
    .optional(),
})

/** Database tables as they look after a write: one or two small tables, optionally framed together. */
const tablesVisual = z
  .object({
    template: z.literal('tables'),
    /** Draws a dashed frame around every table, labelled like "one transaction". */
    frame: z.object({ label: text, tint: tintSchema.optional() }).optional(),
    tables: z
      .array(
        z.object({
          name: text,
          columns: z.array(text).min(2).max(4),
          rows: z
            .array(z.object({ cells: z.array(z.string()), tint: tintSchema.optional() }))
            .min(1)
            .max(4),
        }),
      )
      .min(1)
      .max(2),
    /** A short handwritten note under the tables. */
    note: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    for (const t of v.tables)
      for (const r of t.rows)
        if (r.cells.length !== t.columns.length)
          ctx.addIssue({ code: 'custom', message: `${t.name}: a row has the wrong cell count` })
  })

const stepsVisual = z.object({
  template: z.literal('steps'),
  title: text,
  in: z.object({ icon: iconKey, label: text }),
  out: z.object({ icon: iconKey, label: text }),
  steps: z.array(text).min(2).max(5),
})

const factVisual = z.object({
  template: z.literal('fact'),
  company: text,
  icon: iconKey,
  text: text,
})

const statesVisual = z.object({
  template: z.literal('states'),
  states: z
    .array(z.object({ id: z.string(), label: text, tint: tintSchema.optional() }))
    .min(2)
    .max(4),
  current: z.string().optional(),
  transitions: z.array(z.object({ from: z.string(), to: z.string(), label: text })),
})

const lineVisual = z.object({
  template: z.literal('line'),
  series: z
    .array(z.object({ label: text, tint: tintSchema.optional(), values: z.array(z.number()) }))
    .min(1)
    .max(3),
  x_labels: z.array(z.string()).min(2),
  caption: z.string().optional(),
})

const gridVisual = z.object({
  template: z.literal('grid'),
  columns: z.number().int().min(2).max(5),
  items: z
    .array(z.object({ icon: iconKey, label: text, tint: tintSchema.optional() }))
    .min(2)
    .max(10),
})

const logVisual = z.object({
  template: z.literal('log'),
  title: text,
  lines: z
    .array(
      z.object({
        time: z.string().optional(),
        level: z.enum(['info', 'warn', 'error']).default('info'),
        text: text,
      }),
    )
    .min(1)
    .max(8),
})

const alertVisual = z.object({
  template: z.literal('alert'),
  severity: z.enum(['sev1', 'sev2', 'sev3']),
  title: text,
  service: text,
  time: text,
  detail: z.string().optional(),
})

export const visualSchema = z.discriminatedUnion('template', [
  barsVisual,
  diagramVisual,
  diagramsVisual,
  ringVisual,
  codeVisual,
  splitVisual,
  tableVisual,
  tablesVisual,
  stepsVisual,
  factVisual,
  statesVisual,
  lineVisual,
  gridVisual,
  logVisual,
  alertVisual,
])
export type Visual = z.infer<typeof visualSchema>
export type VisualOf<T extends Visual['template']> = Extract<Visual, { template: T }>

// ---------------------------------------------------------------- screens

const feedback = z.object({ title: z.string().optional(), body: text })
const check = z.object({ right: feedback, wrong: feedback })

const base = { id: z.string().regex(/^[a-z0-9-]+$/) }

const conceptScreen = z.object({ ...base, type: z.literal('concept'), text, visual: visualSchema })

const choiceScreen = z.object({
  ...base,
  type: z.literal('choice'),
  prompt: text,
  visual: visualSchema.optional(),
  options: z.array(text).min(2).max(4),
  answer: z.number().int().nonnegative(),
  check,
})

const trueFalseScreen = z.object({
  ...base,
  type: z.literal('true_false'),
  statement: text,
  answer: z.boolean(),
  check,
})

const multiScreen = z.object({
  ...base,
  type: z.literal('multi'),
  prompt: text,
  visual: visualSchema.optional(),
  options: z
    .array(z.object({ text, correct: z.boolean() }))
    .min(3)
    .max(5),
  check,
})

const sortScreen = z.object({
  ...base,
  type: z.literal('sort'),
  prompt: text,
  bins: z.array(z.object({ icon: iconKey, label: text })).length(2),
  items: z
    .array(z.object({ text, bin: z.number().int().min(0).max(1) }))
    .min(3)
    .max(6),
  check,
})

const orderScreen = z.object({
  ...base,
  type: z.literal('order'),
  prompt: text,
  /** In the correct order. Shown shuffled. */
  items: z.array(text).min(3).max(5),
  check,
})

const wireScreen = z.object({
  ...base,
  type: z.literal('wire'),
  prompt: text,
  nodes: z
    .array(
      z.object({
        id: z.string(),
        icon: iconKey,
        label: text,
        x: z.number().min(0).max(1),
        y: z.number().min(0).max(1),
      }),
    )
    .min(2)
    .max(5),
  answer: z.array(z.object({ from: z.string(), to: z.string() })).min(1),
  check,
})

const buildScreen = z.object({
  ...base,
  type: z.literal('build'),
  prompt: text,
  slots: z.array(text).min(2).max(4),
  tray: z.array(z.object({ text })).min(3).max(6),
  /** Tray index for each slot. */
  answer: z.array(z.number().int().nonnegative()),
  check,
})

const matchScreen = z.object({
  ...base,
  type: z.literal('match'),
  prompt: text,
  pairs: z
    .array(z.object({ left: text, right: text }))
    .min(3)
    .max(5),
  check,
})

const recapScreen = z.object({
  ...base,
  type: z.literal('recap'),
  title: text,
  points: z.array(text).min(2).max(5),
})

export const screenSchema = z
  .discriminatedUnion('type', [
    conceptScreen,
    choiceScreen,
    trueFalseScreen,
    multiScreen,
    sortScreen,
    orderScreen,
    wireScreen,
    buildScreen,
    matchScreen,
    recapScreen,
  ])
  .superRefine((s, ctx) => {
    const issue = (message: string) => ctx.addIssue({ code: 'custom', message, path: [s.id] })
    switch (s.type) {
      case 'choice':
        if (s.answer >= s.options.length) issue('answer is out of range')
        break
      case 'multi':
        {
          // Vary between two and three right answers so "pick three" isn't a giveaway.
          const right = s.options.filter((o) => o.correct).length
          if (right < 2 || right > 3) issue('multi needs two or three correct options')
          if (right === s.options.length) issue('multi needs at least one wrong option')
        }
        break
      case 'sort':
        if (new Set(s.items.map((i) => i.bin)).size < 2) issue('sort needs items in both bins')
        break
      case 'wire': {
        const ids = new Set(s.nodes.map((n) => n.id))
        for (const e of s.answer) {
          if (!ids.has(e.from) || !ids.has(e.to)) issue(`wire edge ${e.from}->${e.to} is unknown`)
        }
        break
      }
      case 'build':
        if (s.answer.length !== s.slots.length) issue('build answer must fill every slot')
        if (s.answer.some((a) => a >= s.tray.length)) issue('build answer is out of range')
        if (new Set(s.answer).size !== s.answer.length) issue('build answer repeats a tile')
        break
      case 'concept':
        for (const d of s.visual.template === 'diagram'
          ? [s.visual]
          : s.visual.template === 'diagrams'
            ? s.visual.panels
            : []) {
          const ids = new Set(d.nodes.map((n) => n.id))
          for (const e of d.edges) {
            if (!ids.has(e.from) || !ids.has(e.to)) issue(`edge ${e.from}->${e.to} is unknown`)
          }
        }
        break
    }
  })
export type Screen = z.infer<typeof screenSchema>
export type ScreenOf<T extends Screen['type']> = Extract<Screen, { type: T }>
export type QuestionScreen = Exclude<Screen, { type: 'concept' | 'recap' }>

export const QUESTION_TYPES = [
  'choice',
  'true_false',
  'multi',
  'sort',
  'order',
  'wire',
  'build',
  'match',
] as const

export function isQuestion(s: Screen): s is QuestionScreen {
  return (QUESTION_TYPES as readonly string[]).includes(s.type)
}

// ---------------------------------------------------------------- lesson + track

export const lessonKindSchema = z.enum(['lesson', 'incident', 'checkpoint'])
export type LessonKind = z.infer<typeof lessonKindSchema>

export const lessonFileSchema = z.object({
  /** One sentence for search results and link previews, about 120-160 characters. */
  description: z.string().min(70).max(170),
  /** Overview page body: 2-4 paragraphs of unique prose. */
  overview: z.array(text).min(2).max(4),
  screens: z.array(screenSchema).min(10),
})
export type LessonFile = z.infer<typeof lessonFileSchema>

export const trackSchema = z.object({
  title: text,
  subtitle: text,
  company: text,
  /**
   * Bits of deleted lessons. A progress code is a bitmap indexed by each lesson's `bit`, so a
   * retired bit is never handed to another lesson.
   */
  retiredBits: z.array(z.number().int().nonnegative()).default([]),
  units: z
    .array(
      z.object({
        slug: z.string().regex(/^[a-z0-9-]+$/),
        title: text,
        goal: text,
        lessons: z
          .array(
            z.object({
              /** Permanent progress id. Never change or reuse it, even when the lesson moves or is renamed. */
              id: z.uuid(),
              /**
               * Permanent position in a progress code. Never change or reuse it. A new lesson takes the
               * next unused bit; a deleted lesson's bit moves to `retiredBits`.
               */
              bit: z.number().int().nonnegative(),
              slug: z.string().regex(/^[a-z0-9-]+$/),
              title: text,
              kind: lessonKindSchema,
              screens: z.number().int().positive(),
              icon: iconKey,
            }),
          )
          .min(1),
      }),
    )
    .min(1),
})
export type TrackFile = z.infer<typeof trackSchema>
