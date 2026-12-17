// Runs after `velite build` (see package.json's `build` script). Mirrors
// app/src/lib/supplementary.ts's role, but since there's no server here to
// read <slug>.supplementary.json sidecars off disk at request time, every
// lesson's sidecar (where one exists — pilot-scoped to CS Foundations, see
// MASTERFILE.md §3.9) gets bundled into one index keyed by moduleId, same
// pattern as gen-quiz-index.mjs.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const MOBILE_ROOT = path.join(__dirname, '..')
const CONTENT_ROOT = path.join(MOBILE_ROOT, '..', 'content')

const lessons = JSON.parse(readFileSync(path.join(MOBILE_ROOT, '.velite', 'lessons.json'), 'utf-8'))

const supplementary = {}
for (const lesson of lessons) {
  const filePath = path.join(CONTENT_ROOT, lesson.trackId, `tier-${lesson.tier}`, `${lesson.slug}.supplementary.json`)
  if (!existsSync(filePath)) continue
  supplementary[lesson.moduleId] = JSON.parse(readFileSync(filePath, 'utf-8'))
}

writeFileSync(path.join(MOBILE_ROOT, '.velite', 'supplementary.json'), JSON.stringify(supplementary, null, 2) + '\n')
console.log(`supplementary.json: ${Object.keys(supplementary).length} modules with supplementary concepts bundled`)
