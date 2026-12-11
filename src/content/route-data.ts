import { notFound } from '@tanstack/react-router'
import { loadLessonFile } from './lessons'
import { findLesson, type LessonMeta } from './track'

export function requireLesson(unit: string, lesson: string): LessonMeta {
  const meta = findLesson(unit, lesson)
  if (!meta) throw notFound()
  return meta
}

/** Only what the overview page needs, so its HTML stays small. */
export async function loadOverview(unit: string, lesson: string) {
  const meta = requireLesson(unit, lesson)
  const file = await loadLessonFile(meta)
  const recap = file.screens.find((s) => s.type === 'recap')
  return {
    key: meta.key,
    description: file.description,
    overview: file.overview,
    learn: recap?.type === 'recap' ? recap.points : [],
    questions: file.screens.filter((s) => s.type !== 'concept' && s.type !== 'recap').length,
  }
}

export async function loadPlayable(unit: string, lesson: string) {
  const meta = requireLesson(unit, lesson)
  const file = await loadLessonFile(meta)
  return { key: meta.key, description: file.description, screens: file.screens }
}
