import { useState } from 'react'
import { upsertProgress } from '../db/repository'

// Ported from app/'s LessonProgressButton.tsx — writes straight to
// on-device SQLite instead of POSTing to an API route; no offline-queued
// state (there's no network to queue against here).
export function LessonProgressButton({ profileId, moduleId }: { profileId: string; moduleId: string }) {
  const [status, setStatus] = useState<'idle' | 'saving' | 'done' | 'error'>('idle')

  async function markComplete() {
    setStatus('saving')
    try {
      await upsertProgress(profileId, moduleId, 'completed')
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'done') return <p className="text-sm text-emerald-600">Marked complete.</p>
  if (status === 'error') return <p className="text-sm text-red-600">Failed to save — try again.</p>

  return (
    <button onClick={markComplete} disabled={status === 'saving'} className="px-4 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 text-sm">
      {status === 'saving' ? 'Saving…' : 'Mark this lesson complete'}
    </button>
  )
}
