import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isAdultContentTier } from '@the-manual/core'
import { getAllTrackIds, getLessonsByTrackAndTier } from '@/lib/content'
import { getAllSupplementaryForTrack } from '@/lib/supplementary'
import { TRACKS, TIER_LABELS, getTrackName } from '@/lib/tracks'
import { AdultContentNotice } from '@/components/AdultContentNotice'

// Statically generated at build time for every track — this page has zero
// server dependency once built, which is what makes it work fully offline
// after the service worker precaches it. See MASTERFILE.md §3.8.
export function generateStaticParams() {
  return TRACKS.map((t) => ({ trackId: t.id }))
}

export default async function TrackPage(props: { params: Promise<{ trackId: string }> }) {
  const params = await props.params;
  const { trackId } = params
  if (!getAllTrackIds().includes(trackId)) notFound()

  // Pilot-scoped: only tracks that actually have supplementary content get
  // a Foundations link (currently CS Foundations only — see
  // MASTERFILE.md §3.9). Keeps the other 8 tracks free of a dead link
  // promising a page that doesn't exist yet.
  const hasFoundations = getAllSupplementaryForTrack(trackId).length > 0

  return (
    <main className="space-y-8">
      <header>
        <Link href="/" className="inline-block py-2 text-sm text-neutral-500 hover:underline">
          ← Dashboard
        </Link>
        <h1 className="text-2xl font-semibold mt-1">{getTrackName(trackId)}</h1>
        {hasFoundations && (
          <Link href={`/tracks/${trackId}/foundations`} className="inline-block mt-1 text-sm underline text-sky-700 dark:text-sky-400">
            Supplementary Foundations — optional math/science/history background for this track
          </Link>
        )}
      </header>

      {[0, 1, 2, 3, 4, 5].map((tier) => {
        const lessons = getLessonsByTrackAndTier(trackId, tier)
        return (
          <section key={tier}>
            <div className="flex items-baseline justify-between gap-3 flex-wrap">
              <h2 className="text-lg font-medium">
                Tier {tier}: {TIER_LABELS[tier]}
              </h2>
              {/* min-h-11: plain underlined text-sm has only a ~20px tap
                  height — under the 44pt/48dp touch-target minimum, and
                  these two sit close together inline, easy to mis-tap on a
                  phone. Found via Playwright device testing. */}
              <div className="flex gap-3 text-sm">
                <Link href={`/checkpoints/${trackId}/tier-${tier}/checkpoint`} className="underline text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 min-h-11 flex items-center">
                  Checkpoint
                </Link>
                <Link href={`/resources?track=${trackId}&tier=${tier}`} className="underline text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 min-h-11 flex items-center">
                  Resources
                </Link>
              </div>
            </div>
            {isAdultContentTier(trackId, tier) && (
              <div className="mt-2">
                <AdultContentNotice />
              </div>
            )}
            {lessons.length === 0 ? (
              <p className="text-sm text-neutral-500 mt-1">No lessons written yet — see docs/curriculum/{trackId}.md for the syllabus.</p>
            ) : (
              <ul className="mt-2">
                {lessons.map((lesson) => (
                  <li key={lesson.slug}>
                    <Link
                      href={`/tracks/${trackId}/${tier}/${lesson.slug}`}
                      className="block py-2 -mx-2 px-2 rounded text-neutral-900 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:underline"
                    >
                      {lesson.title}
                      <span className="text-sm text-neutral-500 font-normal"> — ~{lesson.estimatedHours}h</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )
      })}
    </main>
  )
}
