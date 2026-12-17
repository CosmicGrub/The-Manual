import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { getActiveProfile } from '@/lib/profile'
import { TRACKS } from '@/lib/tracks'
import { type TrackSummary } from '@/components/SkillTree'
import { Dashboard } from '@/components/Dashboard'
import { suggestedNextForTrack } from '@/lib/suggestedNext'

// Dynamic by nature (per-user progress, read live) — must not be statically
// prerendered. Without this, `next build` tries to prerender it at build
// time (before a DB exists, e.g. in the Docker build stage — see
// docker-entrypoint.sh) and fails outright. See MASTERFILE.md §3.8.
export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const profile = await getActiveProfile()
  if (!profile) redirect('/profiles')
  const progress = await db.progress.findMany({ where: { userId: profile.id } })

  const tracks: TrackSummary[] = TRACKS.map((track) => {
    const tierStatus: TrackSummary['tierStatus'] = [0, 1, 2, 3, 4, 5].map((tier) => {
      const inTier = progress.filter((p) => p.moduleId.startsWith(`${track.id}/tier-${tier}/`))
      if (inTier.length === 0) return 'locked'
      if (inTier.every((p) => p.status === 'completed')) return 'completed'
      return 'in_progress'
    })
    return { id: track.id, name: track.name, tierStatus }
  })

  // Deterministic "what's next" per track (see lib/suggestedNext.ts) — only
  // for tracks the learner has actually touched, so a brand-new account
  // doesn't get 9 nudges toward tracks they haven't chosen to start yet.
  const startedTrackIds = new Set(progress.map((p) => p.moduleId.split('/')[0]))
  const suggestions = TRACKS.filter((t) => startedTrackIds.has(t.id))
    .map((t) => suggestedNextForTrack(t.id, progress))
    .filter((s): s is NonNullable<typeof s> => s !== null)

  // No progress anywhere yet — recommend the very first lesson of the
  // first track (cs-foundations) as this brand-new profile's starting
  // point, same "suggestedNextForTrack with empty progress" trick the
  // real algorithm already handles (every tier is non-solid, so it
  // returns tier 0's first lesson).
  const firstLesson = progress.length === 0 ? suggestedNextForTrack(TRACKS[0].id, []) : null

  return (
    <Dashboard
      profileId={profile.id}
      profileName={profile.name}
      tracks={tracks}
      suggestions={suggestions}
      hasAnyProgress={progress.length > 0}
      firstLesson={firstLesson}
    />
  )
}
