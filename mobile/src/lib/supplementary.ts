// Same role as app/src/lib/supplementary.ts, reading this fork's bundled
// supplementary index (scripts/gen-supplementary-index.mjs's output)
// instead of per-lesson sidecar files off disk.
import supplementary from '#content/supplementary.json'
import type { SupplementaryConcept, SupplementaryLessonGroup } from '@the-manual/core'
import { getLessonsByTrack } from './content'

export type { SupplementaryConcept, SupplementaryLessonGroup }

const SUPPLEMENTARY_INDEX = supplementary as Record<string, SupplementaryConcept[]>

export function getSupplementaryConcepts(moduleId: string): SupplementaryConcept[] {
  return SUPPLEMENTARY_INDEX[moduleId] ?? []
}

export function getAllSupplementaryForTrack(trackId: string): SupplementaryLessonGroup[] {
  const groups: SupplementaryLessonGroup[] = []
  for (const lesson of getLessonsByTrack(trackId)) {
    const concepts = getSupplementaryConcepts(lesson.moduleId)
    if (concepts.length > 0) groups.push({ tier: lesson.tier, slug: lesson.slug, lessonTitle: lesson.title, concepts })
  }
  return groups
}
