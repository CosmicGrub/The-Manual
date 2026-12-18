// Runs after `velite build` (see package.json's `build` script). Velite's
// own `lessons.json` bundles every lesson's full compiled MDX `body` inline
// — that's fine for app/, which reads it server-side and never ships it to
// the client, but this fork has no server: the whole file goes straight
// into the client JS bundle. `body` is the overwhelming majority of that
// file's size (full lesson text vs. a handful of short metadata fields),
// and most of the app (dashboard, track browsing, review) only ever needs
// the metadata to build lists — never the body. Splitting it here lets
// `content.ts` import the small metadata file eagerly; bodies are further
// split one file per track (not one global 5MB file, and not one file per
// lesson — 9 track-sized chunks is the natural existing partition and a
// lesson page only ever needs its own track's chunk) so getLessonBody's
// dynamic `import()` only pulls in the ~0.5-0.7MB a single track's lessons
// need, not the whole curriculum. See MASTERFILE.md §3.6.5's bundle note.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const MOBILE_ROOT = path.join(__dirname, '..')

const lessons = JSON.parse(readFileSync(path.join(MOBILE_ROOT, '.velite', 'lessons.json'), 'utf-8'))

const meta = []
const bodiesByTrack = {}
for (const { body, ...rest } of lessons) {
  meta.push(rest)
  ;(bodiesByTrack[rest.trackId] ??= {})[rest.moduleId] = body
}

writeFileSync(path.join(MOBILE_ROOT, '.velite', 'lessons-meta.json'), JSON.stringify(meta, null, 2) + '\n')

const bodiesDir = path.join(MOBILE_ROOT, '.velite', 'lesson-bodies')
mkdirSync(bodiesDir, { recursive: true })
for (const [trackId, bodies] of Object.entries(bodiesByTrack)) {
  writeFileSync(path.join(bodiesDir, `${trackId}.json`), JSON.stringify(bodies, null, 2) + '\n')
}

console.log(
  `lessons-meta.json: ${meta.length} lessons (metadata only); lesson-bodies/: ${Object.keys(bodiesByTrack).length} per-track body files`,
)
