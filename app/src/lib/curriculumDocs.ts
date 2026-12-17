// Thin app-specific wrapper over the shared core parser (packages/core) —
// supplies this fork's docsRoot (process.cwd()-relative, server-only) and a
// per-process cache, so every existing call site keeps its exact original
// signature. The actual parsing lives in
// @the-manual/core/curriculumDocs.ts, shared with mobile/'s build-time
// bundling script.
import path from 'node:path'
import { parseCurriculumDocs, TRACKS, type Resource, type CheckpointBrief } from '@the-manual/core'

export type { Resource, CheckpointBrief }

const DOCS_ROOT = path.join(process.cwd(), '..', 'docs', 'curriculum')

let cache: { resources: Resource[]; checkpoints: CheckpointBrief[] } | undefined

function loadAll() {
  if (!cache) cache = parseCurriculumDocs(DOCS_ROOT, TRACKS)
  return cache
}

export function getAllResources(): Resource[] {
  return loadAll().resources
}

export function getAllCheckpointBriefs(): CheckpointBrief[] {
  return loadAll().checkpoints
}

export function getCheckpointBrief(id: string): CheckpointBrief | undefined {
  return loadAll().checkpoints.find((c) => c.id === id)
}
