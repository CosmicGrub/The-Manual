import { ADULT_CONTENT_NOTICE } from '@the-manual/core'

// A content signal, not an access gate — same amber-notice treatment as
// SupplementaryGate's banner, just informational and non-dismissible. See
// @the-manual/core/adultContent.ts for which tier this applies to and why.
export function AdultContentNotice() {
  return (
    <div className="rounded-md border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
      {ADULT_CONTENT_NOTICE}
    </div>
  )
}
