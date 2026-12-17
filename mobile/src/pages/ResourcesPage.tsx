import { TRACKS } from '@the-manual/core'
import { getAllResources } from '../lib/curriculumDocs'
import { ResourceLibrary } from '../components/ResourceLibrary'
import { navigate } from '../router'

export function ResourcesPage({ initialTrackId }: { initialTrackId?: string }) {
  const resources = getAllResources()

  return (
    <main className="space-y-8 px-4 pb-10">
      <header className="pt-6">
        <button onClick={() => navigate('/')} className="inline-block py-2 text-sm text-neutral-500 hover:underline">
          ← Dashboard
        </button>
        <h1 className="text-2xl font-semibold mt-1">Resource Library</h1>
        <p className="text-neutral-500">{resources.length} curated resources — free courses, books, and docs — pulled from every track's syllabus.</p>
      </header>

      <ResourceLibrary resources={resources} tracks={TRACKS.map((t) => ({ id: t.id, name: t.name }))} initialTrackId={initialTrackId} />
    </main>
  )
}
