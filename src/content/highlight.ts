/**
 * Build-time syntax highlighting for `code` visuals.
 *
 * `highlightPlugin` runs before Vite's JSON loader and adds `tokens` to every code visual in a
 * lesson file, so pages ship coloured spans and no highlighter. Colours are CSS variables
 * (`--code-<kind>` in app.css), so light and dark themes need no second pass.
 */
import {
  type BundledLanguage,
  createCssVariablesTheme,
  createHighlighter,
  type LanguageRegistration,
} from 'shiki'
import type { Plugin } from 'vite'
import type { CodeLanguage, CodeToken } from './schema'

const theme = createCssVariablesTheme({ name: 'course', variablePrefix: '--code-' })

/** Shiki ships no Redis grammar; this covers the commands the lessons use. */
const redis: LanguageRegistration = {
  name: 'redis',
  scopeName: 'source.redis',
  patterns: [
    { match: '^\\s*#.*$', name: 'comment.line.number-sign.redis' },
    // Replies the lessons annotate with an arrow, e.g. `→ OK  (already held)`.
    { match: '(→|->).*$', name: 'comment.line.reply.redis' },
    { match: '^(OK|nil|\\(nil\\))\\b', name: 'constant.language.reply.redis' },
    {
      match: '^(>\\s*)?([A-Z][A-Z0-9]*)\\b',
      captures: { 2: { name: 'keyword.other.command.redis' } },
    },
    { match: '"(?:[^"\\\\]|\\\\.)*"', name: 'string.quoted.double.redis' },
    {
      match: '\\b(NX|XX|EX|PX|EXAT|PXAT|KEEPTTL|GET|WITHSCORES|LIMIT|REV|BYSCORE|BYLEX)\\b',
      name: 'keyword.other.option.redis',
    },
    { match: '(?<![\\w:])-?\\d+(\\.\\d+)?(?![\\w:])', name: 'constant.numeric.redis' },
  ],
  repository: {},
}

/** Languages with a grammar. Others (`text`) render as plain monospace. */
const GRAMMARS = ['python', 'sql', 'yaml', 'json', 'http', 'diff', 'protobuf', 'graphql'] as const

let highlighter: ReturnType<typeof createHighlighter> | undefined

function getHighlighter() {
  highlighter ??= createHighlighter({ themes: [theme], langs: [...GRAMMARS, redis] })
  return highlighter
}

/** `var(--code-token-keyword)` → `keyword`; the default foreground → undefined. */
function kindOf(color: string | undefined): string | undefined {
  const m = color?.match(/^var\(--code-token-([\w-]+)\)$/)
  return m?.[1]
}

/** Splits code into lines of `[text, kind?]` tokens, merging neighbours of the same kind. */
export async function highlight(code: string, language: CodeLanguage): Promise<CodeToken[][]> {
  if (language === 'text') return code.split('\n').map((line) => (line ? [[line]] : []))
  const h = await getHighlighter()
  // `redis` is registered above but is not a bundled name, so the types need telling.
  const lines = h.codeToTokensBase(code, { lang: language as BundledLanguage, theme })
  return lines.map((line) => {
    const out: CodeToken[] = []
    for (const t of line) {
      const kind = kindOf(t.color)
      const last = out.at(-1)
      if (last && last[1] === kind) last[0] += t.content
      else out.push(kind ? [t.content, kind] : [t.content])
    }
    return out
  })
}

type Json = null | boolean | number | string | Json[] | { [key: string]: Json }

/** Adds `tokens` to every code visual found anywhere in a parsed lesson file. */
export async function highlightLesson(node: Json): Promise<void> {
  if (Array.isArray(node)) {
    for (const child of node) await highlightLesson(child)
  } else if (node && typeof node === 'object') {
    if (node.template === 'code' && typeof node.code === 'string') {
      const language = (typeof node.language === 'string' ? node.language : 'text') as CodeLanguage
      node.tokens = await highlight(node.code, language)
    }
    for (const child of Object.values(node)) await highlightLesson(child)
  }
}

export function highlightPlugin(): Plugin {
  return {
    name: 'course:highlight-code',
    enforce: 'pre',
    async transform(source, id) {
      if (!/\/content\/lessons\/[^/]+\/[^/]+\.json$/.test(id)) return null
      const lesson = JSON.parse(source) as Json
      await highlightLesson(lesson)
      return { code: JSON.stringify(lesson), map: null }
    },
  }
}
