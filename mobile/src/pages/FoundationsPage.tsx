import { getTrackName } from '@the-manual/core'
import { getAllSupplementaryForTrack } from '../lib/supplementary'
import { SupplementaryToggle } from '../components/SupplementaryToggle'
import { navigate } from '../router'

export function FoundationsPage({ trackId }: { trackId: string }) {
  const groups = getAllSupplementaryForTrack(trackId)

  if (groups.length === 0) {
    return (
      <main className="px-4 pb-10 pt-6">
        <p>No supplementary foundations for this track yet.</p>
      </main>
    )
  }

  return (
    <main className="space-y-8 px-4 pb-10">
      <header className="space-y-2 pt-6">
        <button onClick={() => navigate(`/tracks/${trackId}`)} className="inline-block py-2 text-sm text-neutral-500 hover:underline">
          ← {getTrackName(trackId)}
        </button>
        <h1 className="text-2xl font-semibold">Supplementary Foundations</h1>
        <p className="text-neutral-500">
          Optional math, science, and history behind {getTrackName(trackId)} — read it here on its own, or meet the same concepts inline on each lesson's page under "Check your understanding."
        </p>
        <SupplementaryToggle />
      </header>

      {groups.map((group) => (
        <section key={`${group.tier}/${group.slug}`} className="space-y-3">
          <h2 className="text-lg font-medium">
            <button onClick={() => navigate(`/tracks/${trackId}/${group.tier}/${group.slug}`)} className="hover:underline text-left">
              {group.lessonTitle}
            </button>
            <span className="text-sm text-neutral-500 font-normal"> — Tier {group.tier}</span>
          </h2>
          <div className="space-y-4">
            {group.concepts.map((c) => (
              <div key={c.id} className="rounded-lg border border-sky-200 dark:border-sky-900 bg-sky-50/50 dark:bg-sky-950/20 p-4 space-y-2">
                <p className="text-sm">
                  <span className="text-xs uppercase tracking-wide text-sky-700 dark:text-sky-400 mr-2">{c.domain}</span>
                  <span className="font-medium">{c.title}</span>
                </p>
                <p className="text-sm text-neutral-700 dark:text-neutral-300">{c.explainer}</p>
                <ul className="list-disc pl-4 space-y-1 text-sm">
                  {c.resources.map((r) => (
                    <li key={r.url}>
                      <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline">
                        {r.title}
                      </a>
                      <span className="text-neutral-500"> — {r.source}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ))}
    </main>
  )
}
