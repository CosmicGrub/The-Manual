import { useEffect, useState } from 'react'
import { recordCheckpointSubmission, getCheckpointSubmissions, type CheckpointSubmissionRow } from '../db/repository'

const STATUS_LABEL: Record<string, string> = {
  passed: 'Passed (self-graded)',
  needs_revision: 'Needs revision',
}

// Ported from app/'s CheckpointSubmissionForm.tsx — writes straight to
// on-device SQLite instead of POSTing to an API route. No offline-outbox
// state here (there's no network to queue against in this fork at all).
export function CheckpointSubmissionForm({
  profileId,
  checkpointId,
  rubricItems,
}: {
  profileId: string
  checkpointId: string
  rubricItems: readonly string[]
}) {
  const [history, setHistory] = useState<CheckpointSubmissionRow[] | null>(null)
  const [artifactUrl, setArtifactUrl] = useState('')
  const [checked, setChecked] = useState<boolean[]>(rubricItems.map(() => false))
  const [state, setState] = useState<'idle' | 'saving' | 'done' | 'error'>('idle')
  const [lastStatus, setLastStatus] = useState<string | null>(null)

  useEffect(() => {
    getCheckpointSubmissions(profileId, checkpointId)
      .then(setHistory)
      .catch(() => setHistory([]))
  }, [profileId, checkpointId])

  async function handleSubmit() {
    if (!artifactUrl.trim()) return
    setState('saving')
    try {
      const submission = await recordCheckpointSubmission(profileId, checkpointId, artifactUrl.trim(), checked)
      setLastStatus(submission.status)
      setState('done')
    } catch {
      setState('idle')
    }
  }

  return (
    <div className="space-y-6">
      {history !== null && history.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-neutral-500">Your past submissions</h3>
          <ul className="space-y-1">
            {history.map((s) => (
              <li key={s.id} className="text-sm border rounded-lg p-3 flex items-center justify-between gap-3">
                <a href={s.artifactUrl} target="_blank" rel="noopener noreferrer" className="underline truncate">
                  {s.artifactUrl}
                </a>
                <span className={s.status === 'passed' ? 'text-emerald-600 whitespace-nowrap' : 'text-amber-600 whitespace-nowrap'}>
                  {STATUS_LABEL[s.status] ?? s.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {state === 'done' ? (
        <div className="space-y-1">
          <p className={lastStatus === 'passed' ? 'text-emerald-600 font-medium' : 'text-amber-600 font-medium'}>
            {lastStatus === 'passed' ? 'Submitted — self-graded as passed.' : 'Submitted — marked needs revision (not every rubric item was checked).'}
          </p>
          <button
            onClick={() => {
              setState('idle')
              setArtifactUrl('')
              setChecked(rubricItems.map(() => false))
            }}
            className="text-sm underline"
          >
            Submit another attempt
          </button>
        </div>
      ) : (
        <div className="space-y-4 border rounded-lg p-4">
          <div>
            <label htmlFor="artifact-url" className="block text-sm font-medium mb-1">
              Link to your artifact (repo, deployed app, write-up — whatever this checkpoint calls for)
            </label>
            <input
              id="artifact-url"
              type="url"
              required
              placeholder="https://github.com/you/your-project"
              className="border rounded px-2 py-1 w-full"
              value={artifactUrl}
              onChange={(e) => setArtifactUrl(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Self-rubric — be honest, this is for you</p>
            {rubricItems.map((item, i) => (
              <label key={i} className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={checked[i] ?? false}
                  onChange={(e) => setChecked((c) => c.map((v, idx) => (idx === i ? e.target.checked : v)))}
                />
                {item}
              </label>
            ))}
          </div>

          <button
            onClick={handleSubmit}
            disabled={state === 'saving' || !artifactUrl.trim()}
            className="px-4 py-2 rounded-md bg-neutral-900 text-white disabled:opacity-50"
          >
            {state === 'saving' ? 'Saving…' : 'Submit checkpoint'}
          </button>
        </div>
      )}
    </div>
  )
}
