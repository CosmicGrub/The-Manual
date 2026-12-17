import { TIER_LABELS, getTrackName, DEFAULT_RUBRIC_ITEMS } from '@the-manual/core'
import { getCheckpointBrief } from '../lib/curriculumDocs'
import { CheckpointSubmissionForm } from '../components/CheckpointSubmissionForm'
import { navigate } from '../router'
import type { Profile } from '../db/repository'

export function CheckpointPage({ profile, checkpointId }: { profile: Profile; checkpointId: string }) {
  const checkpoint = getCheckpointBrief(checkpointId)

  if (!checkpoint) {
    return (
      <main className="px-4 pb-10 pt-6">
        <p>Checkpoint not found.</p>
      </main>
    )
  }

  return (
    <main className="space-y-8 px-4 pb-10">
      <header className="pt-6">
        <button onClick={() => navigate(`/tracks/${checkpoint.trackId}`)} className="inline-block py-2 text-sm text-neutral-500 hover:underline">
          ← {getTrackName(checkpoint.trackId)}
        </button>
        <h1 className="text-2xl font-semibold mt-1">{checkpoint.title}</h1>
        <p className="text-sm text-neutral-500">
          Tier {checkpoint.tier} · {TIER_LABELS[checkpoint.tier]} · gate to the next tier
        </p>
      </header>

      <article className="prose prose-neutral dark:prose-invert max-w-none">
        <p>{checkpoint.brief}</p>
      </article>

      <section className="space-y-4 border-t border-neutral-200 dark:border-neutral-800 pt-6">
        <h2 className="text-lg font-medium">Submit your checkpoint</h2>
        <CheckpointSubmissionForm profileId={profile.id} checkpointId={checkpoint.id} rubricItems={DEFAULT_RUBRIC_ITEMS} />
      </section>
    </main>
  )
}
