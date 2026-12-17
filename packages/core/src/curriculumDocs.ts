// Pure parser for docs/curriculum/<trackId>.md — the syllabus prose written
// before any lesson MDX existed (see content/README.md). Each file carries,
// per tier, a **Curated resources** list and a **Checkpoint project** brief
// in a uniform format across all 9 tracks. Framework-agnostic on purpose:
// app/'s lib/curriculumDocs.ts wraps this with a cached, process.cwd()-based
// docsRoot for its server-side reads; mobile/ has no filesystem access at
// runtime at all, so a build-time script calls this directly and bundles
// the result into static JSON instead.
import fs from 'node:fs'
import path from 'node:path'
import type { TrackId } from './tracks'

export type Resource = {
  trackId: string
  tier: number
  title: string
  url?: string
  description: string
}

export type CheckpointBrief = {
  id: string // "<trackId>/tier-<tier>/checkpoint" — matches Checkpoint.id's format in schema.prisma
  trackId: string
  tier: number
  title: string
  brief: string
}

const TIER_HEADER_RE = /^## Tier (\d+):/gm

function splitTiers(text: string): Map<number, string> {
  const matches = [...text.matchAll(TIER_HEADER_RE)]
  const blocks = new Map<number, string>()
  matches.forEach((m, i) => {
    const tier = Number(m[1])
    const start = m.index! + m[0].length
    const end = i + 1 < matches.length ? matches[i + 1]!.index! : text.length
    blocks.set(tier, text.slice(start, end))
  })
  return blocks
}

// Captures a "**Label:** ..." field's body up to the next "**OtherLabel:**"
// or the tier-block-ending "---", whichever comes first.
function extractField(block: string, label: string): string | undefined {
  const re = new RegExp(`\\*\\*${label}:\\*\\*\\s*([\\s\\S]*?)(?=\\n\\*\\*[A-Za-z /]+:\\*\\*|\\n---|$)`)
  const m = block.match(re)
  const value = m?.[1]?.trim()
  return value || undefined
}

const RESOURCE_LINKED_RE = /^- \[(.+?)\]\((https?:\/\/[^)]+)\)\s*(?:—|-)\s*(.+)$/

// A handful of curated-resource lines have no markdown link (just "Title —
// Description"), and a couple of those titles themselves contain an em dash
// (e.g. "3Blue1Brown — Essence of Linear Algebra (video series)"). The
// description is always the final " — "-delimited segment; everything
// before it is the title, dashes and all.
function parsePlainResourceLine(content: string): { title: string; description: string } {
  const parts = content.split(/\s+—\s+/)
  if (parts.length < 2) return { title: content, description: '' }
  const description = parts.pop()!
  return { title: parts.join(' — '), description }
}

function parseResourceLine(line: string): Omit<Resource, 'trackId' | 'tier'> | undefined {
  const linked = line.match(RESOURCE_LINKED_RE)
  if (linked) return { title: linked[1]!, url: linked[2]!, description: linked[3]! }
  if (!line.startsWith('- ')) return undefined
  return parsePlainResourceLine(line.slice(2).trim())
}

/**
 * Parses every `<docsRoot>/<trackId>.md` for the given tracks, returning
 * every checkpoint brief and curated resource found. No caching here — the
 * caller decides (app/'s wrapper caches per-process; mobile/'s build script
 * runs this once and writes the result to disk).
 */
export function parseCurriculumDocs(
  docsRoot: string,
  tracks: readonly { id: TrackId | string; name: string }[]
): { resources: Resource[]; checkpoints: CheckpointBrief[] } {
  const resources: Resource[] = []
  const checkpoints: CheckpointBrief[] = []

  for (const track of tracks) {
    const docPath = path.join(docsRoot, `${track.id}.md`)
    if (!fs.existsSync(docPath)) continue
    const text = fs.readFileSync(docPath, 'utf-8')

    for (const [tier, block] of splitTiers(text)) {
      const brief = extractField(block, 'Checkpoint project')
      if (brief) {
        checkpoints.push({
          id: `${track.id}/tier-${tier}/checkpoint`,
          trackId: track.id,
          tier,
          title: `${track.name} — Tier ${tier} Checkpoint`,
          brief,
        })
      }

      const resourceBlock = extractField(block, 'Curated resources')
      if (resourceBlock) {
        for (const rawLine of resourceBlock.split('\n')) {
          const line = rawLine.trim()
          if (!line.startsWith('- ')) continue // skips the occasional italic context note
          const parsed = parseResourceLine(line)
          if (parsed) resources.push({ trackId: track.id, tier, ...parsed })
        }
      }
    }
  }

  return { resources, checkpoints }
}
