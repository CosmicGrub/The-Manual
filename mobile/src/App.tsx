import { lazy, Suspense, useEffect, useState } from 'react'
import { useHashPath } from './router'
import { getActiveProfileId } from './lib/activeProfile'
import { getProfile, type Profile } from './db/repository'
import { Nav } from './components/Nav'

// Each page is its own chunk, loaded only when actually navigated to —
// quizzes.json/supplementary.json/checkpoints.json/resources.json (and
// lesson bodies, via content.ts's own lazy getLessonBody) are each pulled
// in only by the one or two pages that use them, instead of every page's
// content JSON loading together on first paint. See MASTERFILE.md §3.6.5's
// bundle-size note.
const ProfilesPage = lazy(() => import('./pages/ProfilesPage').then((m) => ({ default: m.ProfilesPage })))
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })))
const TrackPage = lazy(() => import('./pages/TrackPage').then((m) => ({ default: m.TrackPage })))
const LessonPage = lazy(() => import('./pages/LessonPage').then((m) => ({ default: m.LessonPage })))
const ReviewPage = lazy(() => import('./pages/ReviewPage').then((m) => ({ default: m.ReviewPage })))
const CheckpointPage = lazy(() => import('./pages/CheckpointPage').then((m) => ({ default: m.CheckpointPage })))
const ResourcesPage = lazy(() => import('./pages/ResourcesPage').then((m) => ({ default: m.ResourcesPage })))
const FoundationsPage = lazy(() => import('./pages/FoundationsPage').then((m) => ({ default: m.FoundationsPage })))

export function App() {
  const path = useHashPath()
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined) // undefined = not checked yet

  useEffect(() => {
    const id = getActiveProfileId()
    if (!id) {
      setProfile(null)
      return
    }
    getProfile(id).then((p) => setProfile(p ?? null))
  }, [])

  if (profile === undefined) return null // first paint, DB not checked yet

  // Any route but the picker itself requires an active profile — same
  // gating role as app/'s server-side redirect('/profiles'), just resolved
  // client-side since there's no server here to redirect from.
  if (!profile && path[0] !== 'profiles') {
    return (
      <div className="min-h-screen">
        <Nav profile={null} />
        <Suspense fallback={<PageLoading />}>
          <ProfilesPage onSelected={setProfile} />
        </Suspense>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <Nav profile={profile} />
      <Suspense fallback={<PageLoading />}>
        <Route path={path} profile={profile} onProfileSelected={setProfile} />
      </Suspense>
    </div>
  )
}

function Route({ path, profile, onProfileSelected }: { path: string[]; profile: Profile | null; onProfileSelected: (p: Profile) => void }) {
  if (path[0] === 'profiles') {
    return <ProfilesPage onSelected={onProfileSelected} />
  }
  if (!profile) return null // shouldn't happen — App already gates on this above

  if (path[0] === 'review') {
    return <ReviewPage profile={profile} />
  }
  if (path[0] === 'resources') {
    return <ResourcesPage initialTrackId={path[1]} />
  }
  if (path[0] === 'checkpoints' && path[1] && path[2] !== undefined) {
    const checkpointId = `${path[1]}/tier-${path[2]}/checkpoint`
    return <CheckpointPage profile={profile} checkpointId={checkpointId} />
  }
  if (path[0] === 'tracks' && path[1] && path[2] === 'foundations') {
    return <FoundationsPage trackId={path[1]} />
  }
  if (path[0] === 'tracks' && path[1] && path[2] === undefined) {
    return <TrackPage trackId={path[1]} />
  }
  if (path[0] === 'tracks' && path[1] && path[2] !== undefined && path[3] !== undefined) {
    return <LessonPage profile={profile} trackId={path[1]} tier={Number(path[2])} slug={path[3]} />
  }
  return <DashboardPage profile={profile} />
}

function PageLoading() {
  return <p className="px-4 pt-6 text-sm text-neutral-500">Loading…</p>
}
