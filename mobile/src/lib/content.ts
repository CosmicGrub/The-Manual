// Same API shape as app/src/lib/content.ts, reading from this fork's own
// bundled copy of the Velite-compiled lesson index (see velite.config.ts +
// vite.config.ts's alias) instead of app/'s .next pipeline.
//
// Unlike app/ (which reads lessons server-side and never ships their body
// text to the client), this is a client-only SPA — the whole index goes
// into the JS bundle. `body` (full compiled MDX per lesson) is the large
// majority of that data, and the dashboard/track/review list views never
// need it, only a single lesson page does. So the metadata lives in its own
// small file, imported eagerly here, while `body` lives in a separate file
// fetched lazily (one dynamic import, its own chunk) only by getLessonBody —
// see scripts/gen-lesson-indexes.mjs for how the two are produced.
import lessonsMeta from '#content/lessons-meta.json'
import type { Lesson } from '@the-manual/core'

const ALL_LESSONS = lessonsMeta as Lesson[]

export function getAllLessons(): Lesson[] {
  return ALL_LESSONS
}

export function getLessonsByTrack(trackId: string): Lesson[] {
  return ALL_LESSONS.filter((l) => l.trackId === trackId).sort((a, b) => a.tier - b.tier || a.order - b.order)
}

export function getLessonsByTrackAndTier(trackId: string, tier: number): Lesson[] {
  return ALL_LESSONS.filter((l) => l.trackId === trackId && l.tier === tier).sort((a, b) => a.order - b.order)
}

export function getLesson(trackId: string, tier: number, slug: string): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.trackId === trackId && l.tier === tier && l.slug === slug)
}

export function getAllTrackIds(): string[] {
  return Array.from(new Set(ALL_LESSONS.map((l) => l.trackId)))
}

export async function getLessonBody(moduleId: string): Promise<string> {
  const trackId = moduleId.split('/')[0]
  const { default: bodies } = await import(`#content/lesson-bodies/${trackId}.json`)
  return (bodies as Record<string, string>)[moduleId] ?? ''
}
