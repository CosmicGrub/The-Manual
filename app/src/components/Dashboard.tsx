'use client'

import { useEffect, useState } from 'react'
import { SkillTree, type TrackSummary } from '@/components/SkillTree'
import { SupplementaryToggle } from '@/components/SupplementaryToggle'
import { getTrackName } from '@/lib/tracks'
import type { SuggestedNext } from '@/lib/suggestedNext'

const DISMISSED_KEY_PREFIX = 'manual_onboarding_dismissed_'

/**
 * Decides, client-side, between the first-visit onboarding orientation and
 * the normal returning-learner dashboard — see MASTERFILE.md's four-angle
 * audit entry ("a brand-new dashboard is 9 rows of blank gray cells with no
 * explanation"). "First visit" = this profile has zero progress rows
 * AND hasn't dismissed onboarding before (localStorage, same per-profile-id
 * pattern as supplementaryMode.ts) — no schema change needed, and a learner
 * who starts a lesson never sees it again regardless of the flag. Renders
 * nothing until mounted so the client-only localStorage check never causes
 * a hydration mismatch (same guard SupplementaryToggle uses).
 */
export function Dashboard({
  profileId,
  profileName,
  tracks,
  suggestions,
  hasAnyProgress,
  firstLesson,
}: {
  profileId: string
  profileName: string
  tracks: TrackSummary[]
  suggestions: SuggestedNext[]
  hasAnyProgress: boolean
  firstLesson: SuggestedNext | null
}) {
  const [mounted, setMounted] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    try {
      setDismissed(localStorage.getItem(DISMISSED_KEY_PREFIX + profileId) === '1')
    } catch {
      // Private window / cleared site data — fall back to always showing
      // the real dashboard rather than trapping the learner in onboarding.
      setDismissed(true)
    }
    setMounted(true)
  }, [profileId])

  function dismissOnboarding() {
    try {
      localStorage.setItem(DISMISSED_KEY_PREFIX + profileId, '1')
    } catch {
      // No-op — worst case the welcome screen reappears next visit.
    }
    setDismissed(true)
  }

  if (!mounted) return null

  if (!hasAnyProgress && !dismissed) {
    return (
      <main className="space-y-8">
        <header className="text-center max-w-xl mx-auto">
          <p className="inline-block text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400 mb-2">First time here</p>
          <h1 className="text-2xl font-semibold">Welcome to The Manual, {profileName}</h1>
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
            <a
              href={`/tracks/${firstLesson.trackId}/${firstLesson.tier}/${firstLesson.slug}`}
              className="inline-block px-4 py-2 rounded-md bg-white text-neutral-900 font-medium whitespace-nowrap"
            >
              Start Tier 0 →
            </a>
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
    <main className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold">The Manual</h1>
        <p className="text-neutral-500">Welcome back, {profileName}. Here's where you stand across all 9 tracks.</p>
      </header>

      {suggestions.length > 0 && (
        <section>
          <h2 className="text-lg font-medium mb-2">Continue learning</h2>
          <ul className="space-y-2">
            {suggestions.map((s) => (
              <li key={s.trackId}>
                <a
                  href={`/tracks/${s.trackId}/${s.tier}/${s.slug}`}
                  className="block border rounded-lg p-3 hover:bg-neutral-50 dark:hover:bg-neutral-900"
                >
                  <p className="font-medium">{s.title}</p>
                  <p className="text-sm text-neutral-500">
                    {getTrackName(s.trackId)} · Tier {s.tier} · ~{s.estimatedHours}h
                    {s.reason === 'revisit-weak' && ' · weak mastery here — worth another pass before moving on'}
                    {s.reason === 'continue' && ' · continue where you left off'}
                  </p>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <SkillTree tracks={tracks} />

      <div className="flex flex-wrap gap-3">
        <a href="/review" className="inline-block px-4 py-2 rounded-md bg-neutral-900 text-white">
          Go to today's spaced-repetition review
        </a>
        <a href="/resources" className="inline-block px-4 py-2 rounded-md border border-neutral-300 dark:border-neutral-700">
          Browse the resource library
        </a>
      </div>

      <div className="border-t border-neutral-200 dark:border-neutral-800 pt-4">
        <SupplementaryToggle />
      </div>
    </main>
  )
}
