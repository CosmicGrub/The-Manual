import { useEffect, useState } from 'react'
import { TRACKS, getTrackName, suggestedNextForTrack, type SuggestedNext } from '@the-manual/core'
import { getProgress } from '../db/repository'
import { getLessonsByTrack } from '../lib/content'
import { SkillTree, type TrackSummary } from '../components/SkillTree'
import { SupplementaryToggle } from '../components/SupplementaryToggle'
import { navigate } from '../router'
import type { Profile } from '../db/repository'

const ONBOARDING_DISMISSED_KEY_PREFIX = 'manual_onboarding_dismissed_'

export function DashboardPage({ profile }: { profile: Profile }) {
  const [tracks, setTracks] = useState<TrackSummary[] | null>(null)
  const [suggestions, setSuggestions] = useState<SuggestedNext[]>([])
  const [hasAnyProgress, setHasAnyProgress] = useState(false)
  const [firstLesson, setFirstLesson] = useState<SuggestedNext | null>(null)
  const [onboardingDismissed, setOnboardingDismissed] = useState(true)

  useEffect(() => {
    let cancelled = false
    getProgress(profile.id).then((progress) => {
      if (cancelled) return

      const summaries: TrackSummary[] = TRACKS.map((track) => {
        const tierStatus: TrackSummary['tierStatus'] = [0, 1, 2, 3, 4, 5].map((tier) => {
          const inTier = progress.filter((p) => p.moduleId.startsWith(`${track.id}/tier-${tier}/`))
          if (inTier.length === 0) return 'locked'
          if (inTier.every((p) => p.status === 'completed')) return 'completed'
          return 'in_progress'
        })
        return { id: track.id, name: track.name, tierStatus }
      })
      setTracks(summaries)
      setHasAnyProgress(progress.length > 0)

      const startedTrackIds = new Set(progress.map((p) => p.moduleId.split('/')[0]))
      const next = TRACKS.filter((t) => startedTrackIds.has(t.id))
        .map((t) => suggestedNextForTrack(t.id, getLessonsByTrack(t.id), progress))
        .filter((s): s is SuggestedNext => s !== null)
      setSuggestions(next)

      if (progress.length === 0) {
        setFirstLesson(suggestedNextForTrack(TRACKS[0].id, getLessonsByTrack(TRACKS[0].id), []))
        try {
          setOnboardingDismissed(localStorage.getItem(ONBOARDING_DISMISSED_KEY_PREFIX + profile.id) === '1')
        } catch {
          setOnboardingDismissed(true)
        }
      }
    })
    return () => {
      cancelled = true
    }
  }, [profile.id])

  if (!tracks) return null

  // First-visit onboarding — mirrors app/'s Dashboard.tsx: shown only while
  // this profile has zero progress and hasn't dismissed it before (see
  // MASTERFILE.md's four-angle audit entry on the gap this fills).
  if (!hasAnyProgress && !onboardingDismissed) {
    function dismissOnboarding() {
      try {
        localStorage.setItem(ONBOARDING_DISMISSED_KEY_PREFIX + profile.id, '1')
      } catch {
        // No-op — worst case the welcome screen reappears next visit.
      }
      setOnboardingDismissed(true)
    }

    return (
      <main className="space-y-8 px-4 pb-10">
        <header className="pt-6 text-center max-w-xl mx-auto">
          <p className="inline-block text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400 mb-2">First time here</p>
          <h1 className="text-2xl font-semibold">Welcome to The Manual, {profile.name}</h1>
          <p className="text-neutral-500 mt-2">
            A self-taught curriculum across 9 tracks, each split into 6 tiers of hands-on lessons. Here's how it fits together before you start.
          </p>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
          <div className="border rounded-lg p-4">
            <h3 className="font-medium mb-1">1. Pick a track</h3>
            <p className="text-sm text-neutral-500">CS Foundations, Languages, AI/ML, Hardware, Security, and more. Start with one — you can run several in parallel later.</p>
          </div>
          <div className="border rounded-lg p-4">
            <h3 className="font-medium mb-1">2. Climb its 6 tiers</h3>
            <p className="text-sm text-neutral-500">Tier 0 is orientation — no experience assumed. Each tier gets harder; lessons build on the one before.</p>
          </div>
          <div className="border rounded-lg p-4">
            <h3 className="font-medium mb-1">3. Prove it at checkpoints</h3>
            <p className="text-sm text-neutral-500">Every tier ends with a real project checkpoint, self-graded against a short rubric — the gate to the next tier.</p>
          </div>
        </section>

        {firstLesson && (
          <section className="max-w-3xl mx-auto bg-neutral-900 dark:bg-neutral-800 text-white rounded-lg p-6 flex items-center justify-between gap-6 flex-wrap">
            <div>
              <p className="text-xs uppercase tracking-wide text-neutral-400 mb-1">Recommended first lesson</p>
              <p className="font-medium">{firstLesson.title}</p>
              <p className="text-sm text-neutral-400">
                {getTrackName(firstLesson.trackId)} · Tier {firstLesson.tier} · ~{firstLesson.estimatedHours}h
              </p>
            </div>
            <button
              onClick={() => navigate(`/tracks/${firstLesson.trackId}/${firstLesson.tier}/${firstLesson.slug}`)}
              className="inline-block px-4 py-2 rounded-md bg-white text-neutral-900 font-medium whitespace-nowrap"
            >
              Start Tier 0 →
            </button>
          </section>
        )}

        <div className="text-center">
          {/* min-h-11 + inline-flex: plain underlined text-sm has only a
              ~20px tap height — under the 44pt/48dp touch-target minimum.
              inline-flex (not flex) keeps it inline so text-center above
              still centers it. Found via Playwright device testing. */}
          <button onClick={dismissOnboarding} className="text-sm underline text-neutral-500 min-h-11 inline-flex items-center">
            Skip the intro — go straight to my dashboard
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="space-y-8 px-4 pb-10">
      <header className="pt-6">
        <h1 className="text-2xl font-semibold">The Manual</h1>
        <p className="text-neutral-500">
          Welcome back, {profile.name}. Here's where you stand across all 9 tracks.
        </p>
      </header>

      {suggestions.length > 0 && (
        <section>
          <h2 className="text-lg font-medium mb-2">Continue learning</h2>
          <ul className="space-y-2">
            {suggestions.map((s) => (
              <li key={s.trackId}>
                <button
                  onClick={() => navigate(`/tracks/${s.trackId}/${s.tier}/${s.slug}`)}
                  className="block w-full text-left border rounded-lg p-3 hover:bg-neutral-50 dark:hover:bg-neutral-900"
                >
                  <p className="font-medium">{s.title}</p>
                  <p className="text-sm text-neutral-500">
                    {getTrackName(s.trackId)} · Tier {s.tier} · ~{s.estimatedHours}h
                    {s.reason === 'revisit-weak' && ' · weak mastery here — worth another pass before moving on'}
                    {s.reason === 'continue' && ' · continue where you left off'}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <SkillTree tracks={tracks} />

      <div className="flex flex-wrap gap-3">
        <button onClick={() => navigate('/review')} className="inline-block px-4 py-2 rounded-md bg-neutral-900 text-white">
          Go to today's spaced-repetition review
        </button>
        <button onClick={() => navigate('/resources')} className="inline-block px-4 py-2 rounded-md border border-neutral-300 dark:border-neutral-700">
          Browse the resource library
        </button>
      </div>

      <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4">
        <SupplementaryToggle />
      </div>
    </main>
  )
}
