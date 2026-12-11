import type { LessonFile } from './schema'
import type { LessonMeta } from './track'

/**
 * Lesson bodies are split into one chunk per lesson so the map never ships every lesson.
 * Files are validated against `lessonFileSchema` by `tests/content.test.ts` (run before build).
 */
const modules = import.meta.glob<LessonFile>('../../content/lessons/*/*.json', {
  import: 'default',
})

export async function loadLessonFile(meta: LessonMeta): Promise<LessonFile> {
  const load = modules[`../../content/lessons/${meta.key}.json`]
  if (!load) throw new Error(`Missing lesson file for ${meta.key}`)
  return load()
}

export function hasLessonFile(meta: LessonMeta): boolean {
  return `../../content/lessons/${meta.key}.json` in modules
}
