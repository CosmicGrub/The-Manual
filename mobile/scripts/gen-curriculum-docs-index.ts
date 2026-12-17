// Runs after `velite build` (see package.json's `build` script). This
// fork's filesystem analogue of app/src/lib/curriculumDocs.ts — but since
// there's no server here to parse docs/curriculum/*.md at request time,
// this calls the same shared parser (@the-manual/core) once at build time
// and bundles the result as static JSON, same pattern as
// gen-quiz-index.mjs. Written in TS (run via tsx, not plain node) so it can
// import @the-manual/core's workspace TS source directly.
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { parseCurriculumDocs, TRACKS } from '@the-manual/core'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const MOBILE_ROOT = path.join(__dirname, '..')
const DOCS_ROOT = path.join(MOBILE_ROOT, '..', 'docs', 'curriculum')

const { resources, checkpoints } = parseCurriculumDocs(DOCS_ROOT, TRACKS)

writeFileSync(path.join(MOBILE_ROOT, '.velite', 'checkpoints.json'), JSON.stringify(checkpoints, null, 2) + '\n')
writeFileSync(path.join(MOBILE_ROOT, '.velite', 'resources.json'), JSON.stringify(resources, null, 2) + '\n')

console.log(`checkpoints.json: ${checkpoints.length} checkpoint briefs bundled`)
console.log(`resources.json: ${resources.length} curated resources bundled`)
