import trackJson from '../../content/track.json'
import type { LessonKind, TrackFile } from './schema'

const track = trackJson as TrackFile

export interface LessonMeta {
  /** 1-based position in the whole track, as shown on the map ("Lesson 12"). */
  number: number
  slug: string
  title: string
  kind: LessonKind
  screens: number
  icon: string
  minutes: number
  unitSlug: string
  unitTitle: string
  unitNumber: number
  /** Permanent UUID from track.json. Progress is stored under it, so it survives moves and renames. */
  id: string
  /** Permanent position in a progress code (see `src/lib/progressCode.ts`). */
  bit: number
  /** Content path, e.g. `caching/cache-aside`. Changes when the lesson moves or is renamed. */
  key: string
  path: string
}

export interface UnitMeta {
  number: number
  slug: string
  title: string
  goal: string
  lessons: LessonMeta[]
}

let counter = 0
export const units: UnitMeta[] = track.units.map((u, ui) => ({
  number: ui + 1,
  slug: u.slug,
  title: u.title,
  goal: u.goal,
  lessons: u.lessons.map((l) => {
    counter += 1
    return {
      id: l.id,
      bit: l.bit,
      number: counter,
      slug: l.slug,
      title: l.title,
      kind: l.kind,
      screens: l.screens,
      icon: l.icon,
      minutes: Math.max(2, Math.round(l.screens / 5)),
      unitSlug: u.slug,
      unitTitle: u.title,
      unitNumber: ui + 1,
      key: `${u.slug}/${l.slug}`,
      path: `/${u.slug}/${l.slug}`,
    }
  }),
}))

export const lessons: LessonMeta[] = units.flatMap((u) => u.lessons)
/** Bits that once belonged to deleted lessons. */
export const retiredBits: readonly number[] = track.retiredBits ?? []
export const trackInfo = { title: track.title, subtitle: track.subtitle, company: track.company }

const byKey = new Map(lessons.map((l) => [l.key, l]))

export function findLesson(unitSlug: string, lessonSlug: string): LessonMeta | undefined {
  return byKey.get(`${unitSlug}/${lessonSlug}`)
}

export function findUnit(unitSlug: string): UnitMeta | undefined {
  return units.find((u) => u.slug === unitSlug)
}

export function neighbours(lesson: LessonMeta): { prev?: LessonMeta; next?: LessonMeta } {
  const i = lessons.indexOf(lesson)
  return { prev: lessons[i - 1], next: lessons[i + 1] }
}

export function kindLabel(lesson: Pick<LessonMeta, 'kind' | 'number'>): string {
  if (lesson.kind === 'checkpoint') return 'Checkpoint'
  return `Lesson ${lesson.number}`
}
