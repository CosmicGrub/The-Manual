import { useEffect, useState } from 'react'
import type { SupplementaryConcept } from '@the-manual/core'
import { getViewedSupplementaryIds, isSupplementaryModeEnabled, SUPPLEMENTARY_CHANGE_EVENT } from '@the-manual/core'
import { LessonProgressButton } from './LessonProgressButton'

// Ported from app/'s SupplementaryGate.tsx verbatim in behavior — soft gate,
// never blocks the mark-complete button underneath.
export function SupplementaryGate({ profileId, moduleId, concepts }: { profileId: string; moduleId: string; concepts: SupplementaryConcept[] }) {
  const [dismissed, setDismissed] = useState(false)
  const [shouldNudge, setShouldNudge] = useState(false)

  useEffect(() => {
    function recompute() {
      if (concepts.length === 0 || !isSupplementaryModeEnabled()) {
        setShouldNudge(false)
        return
      }
      const viewed = getViewedSupplementaryIds()
      setShouldNudge(!concepts.every((c) => viewed.has(c.id)))
    }
    recompute()
    window.addEventListener(SUPPLEMENTARY_CHANGE_EVENT, recompute)
    return () => window.removeEventListener(SUPPLEMENTARY_CHANGE_EVENT, recompute)
  }, [concepts])

  return (
    <div className="space-y-3">
      {shouldNudge && !dismissed && (
        <div className="rounded-md border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
          <p>
            Supplementary Foundations mode is on — this lesson has {concepts.length} related concept{concepts.length === 1 ? '' : 's'} below (in "Check your understanding") worth a look before moving on.
          </p>
          <button onClick={() => setDismissed(true)} className="mt-2 min-h-11 -mx-2 px-2 py-2 text-xs underline">
            Got it — mark complete without reviewing
          </button>
        </div>
      )}
      <LessonProgressButton profileId={profileId} moduleId={moduleId} />
    </div>
  )
}
