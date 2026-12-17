// Same role as app/src/lib/curriculumDocs.ts, reading this fork's bundled
// checkpoints.json/resources.json (scripts/gen-curriculum-docs-index.ts's
// output) instead of parsing docs/curriculum/*.md off disk at request
// time — there's no server/fs access here.
import checkpoints from '#content/checkpoints.json'
import resources from '#content/resources.json'
import type { CheckpointBrief, Resource } from '@the-manual/core'

const ALL_CHECKPOINTS = checkpoints as CheckpointBrief[]
const ALL_RESOURCES = resources as Resource[]

export function getAllResources(): Resource[] {
  return ALL_RESOURCES
}

export function getAllCheckpointBriefs(): CheckpointBrief[] {
  return ALL_CHECKPOINTS
}

export function getCheckpointBrief(id: string): CheckpointBrief | undefined {
  return ALL_CHECKPOINTS.find((c) => c.id === id)
}
